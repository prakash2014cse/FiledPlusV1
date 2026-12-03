import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  SCREEN_CATALOG,
  INITIAL_ROLES,
  TENANTS,
  USERS,
  CUSTOMERS,
  SITES,
  TECHNICIANS,
  INITIAL_WORK_ORDERS,
  INITIAL_ASSIGNMENTS,
  INITIAL_AUDIT_LOGS
} from './src/data/mockData.ts';
import {
  Tenant,
  RoleDefinition,
  User,
  Customer,
  Site,
  Technician,
  WorkOrder,
  Assignment,
  AuditLog
} from './src/types/fsm.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Deep clone helper for resettable state
function clone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val));
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json({ limit: '15mb' }));

  // Stateful in-memory enterprise store initialized from canonical seed data
  let tenants: Tenant[] = clone(TENANTS);
  let roles: RoleDefinition[] = clone(INITIAL_ROLES);
  let users: User[] = clone(USERS);
  let customers: Customer[] = clone(CUSTOMERS);
  let sites: Site[] = clone(SITES);
  let technicians: Technician[] = clone(TECHNICIANS);
  let workOrders: WorkOrder[] = clone(INITIAL_WORK_ORDERS);
  let assignments: Assignment[] = clone(INITIAL_ASSIGNMENTS);
  let auditLogs: AuditLog[] = clone(INITIAL_AUDIT_LOGS);

  const appendAudit = (
    tenantId: number,
    actor: string,
    action: string,
    entityType: string,
    entityId: number,
    detail: string
  ) => {
    const entry: AuditLog = {
      id: auditLogs.length + 1,
      tenantId,
      timestamp: new Date().toISOString(),
      actor,
      action,
      entityType,
      entityId,
      detail
    };
    auditLogs.unshift(entry);
    return entry;
  };

  // Context extraction middleware
  app.use('/api', (req, _res, next) => {
    const tenantHeader = req.headers['x-tenant-id'];
    const actorHeader = req.headers['x-actor-name'];
    (req as any).tenantId = tenantHeader ? parseInt(tenantHeader as string, 10) : 1001;
    (req as any).actor = (actorHeader as string) || 'system@fieldplus.io';
    next();
  });

  // --------------------------------------------------------------------------
  // 1. Bootstrap & Reset Endpoints
  // --------------------------------------------------------------------------
  app.get('/api/v1/bootstrap', (_req: Request, res: Response) => {
    res.json({
      screenCatalog: SCREEN_CATALOG,
      tenants,
      roles,
      users,
      customers,
      sites,
      technicians,
      workOrders,
      assignments,
      auditLogs
    });
  });

  app.post('/api/v1/reset-demo', (_req: Request, res: Response) => {
    tenants = clone(TENANTS);
    roles = clone(INITIAL_ROLES);
    users = clone(USERS);
    customers = clone(CUSTOMERS);
    sites = clone(SITES);
    technicians = clone(TECHNICIANS);
    workOrders = clone(INITIAL_WORK_ORDERS);
    assignments = clone(INITIAL_ASSIGNMENTS);
    auditLogs = clone(INITIAL_AUDIT_LOGS);

    res.json({
      status: 'RESET_COMPLETE',
      tenants,
      roles,
      users,
      customers,
      sites,
      technicians,
      workOrders,
      assignments,
      auditLogs
    });
  });

  // --------------------------------------------------------------------------
  // 2. Roles & Privileges Matrix Endpoints (View, Add, Edit, Update, Delete)
  // --------------------------------------------------------------------------
  app.get('/api/v1/roles', (_req: Request, res: Response) => {
    res.json(roles);
  });

  app.post('/api/v1/roles', (req: Request, res: Response) => {
    const { code, name, description, isSuperAdmin, permissions } = req.body;
    const tenantId = (req as any).tenantId;
    const actor = (req as any).actor;

    const cleanCode = (code || name || 'CUSTOM_ROLE')
      .toUpperCase()
      .replace(/[^A-Z0-9_]/g, '_');
    const newRole: RoleDefinition = {
      id: `ROLE_${cleanCode}_${Date.now().toString().slice(-4)}`,
      code: cleanCode,
      name: name || 'Custom Role',
      description: description || 'Custom role with granular screen privileges',
      isSystem: false,
      isSuperAdmin: Boolean(isSuperAdmin),
      permissions,
      createdAt: new Date().toISOString()
    };

    roles.push(newRole);
    appendAudit(
      tenantId,
      actor,
      'CREATE_ROLE',
      'Role',
      roles.length,
      `Created role "${newRole.name}" (${newRole.code}) with granular screen access matrix`
    );

    res.status(201).json(newRole);
  });

  app.put('/api/v1/roles/:id', (req: Request, res: Response): void => {
    const { id } = req.params;
    const { name, description, permissions, isSuperAdmin } = req.body;
    const tenantId = (req as any).tenantId;
    const actor = (req as any).actor;

    const idx = roles.findIndex(r => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Role not found' });
      return;
    }

    roles[idx] = {
      ...roles[idx],
      name: name ?? roles[idx].name,
      description: description ?? roles[idx].description,
      isSuperAdmin: isSuperAdmin ?? roles[idx].isSuperAdmin,
      permissions: permissions ?? roles[idx].permissions
    };

    // Sync roleName on users assigned to this role
    users = users.map(u => (u.roleId === id ? { ...u, roleName: roles[idx].name } : u));

    appendAudit(
      tenantId,
      actor,
      'UPDATE_ROLE_PRIVILEGES',
      'Role',
      idx + 1,
      `Updated screen privilege matrix (View/Add/Edit/Update/Delete) for role "${roles[idx].name}"`
    );

    res.json(roles[idx]);
  });

  app.delete('/api/v1/roles/:id', (req: Request, res: Response): void => {
    const { id } = req.params;
    const tenantId = (req as any).tenantId;
    const actor = (req as any).actor;

    const target = roles.find(r => r.id === id);
    if (!target) {
      res.status(404).json({ error: 'Role not found' });
      return;
    }
    if (target.isSystem) {
      res.status(400).json({ error: 'System roles cannot be deleted. Modify their privileges instead.' });
      return;
    }

    roles = roles.filter(r => r.id !== id);
    appendAudit(tenantId, actor, 'DELETE_ROLE', 'Role', 0, `Deleted custom role "${target.name}"`);
    res.json({ deleted: id });
  });

  // --------------------------------------------------------------------------
  // 3. Tenants / Companies Endpoints (Super Admin Provisioning)
  // --------------------------------------------------------------------------
  app.get('/api/v1/tenants', (_req: Request, res: Response) => {
    res.json(tenants);
  });

  app.post('/api/v1/tenants', (req: Request, res: Response) => {
    const {
      code,
      name,
      industry,
      plan,
      maxTechnicians,
      primaryColor,
      contactEmail,
      city,
      adminName,
      adminEmail
    } = req.body;
    const actor = (req as any).actor;

    const newId = Math.max(...tenants.map(t => t.id), 1000) + 1;
    const newTenant: Tenant = {
      id: newId,
      code: (code || name.slice(0, 8)).toUpperCase().replace(/[^A-Z0-9-]/g, '-'),
      name,
      industry: industry || 'Field Service & Maintenance',
      plan: plan || 'ENTERPRISE',
      maxTechnicians: Number(maxTechnicians) || 50,
      primaryColor: primaryColor || '#1e3a8a',
      contactEmail: contactEmail || `ops@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      city: city || 'San Francisco, CA',
      status: 'ACTIVE',
      createdAt: new Date().toISOString()
    };

    tenants.push(newTenant);

    // Seed a default Customer & Site for this new tenant so work orders can be created right away
    const newCustId = Math.max(...customers.map(c => c.id), 0) + 1;
    const defaultCustomer: Customer = {
      id: newCustId,
      tenantId: newId,
      code: `CUST-${newTenant.code}-01`,
      companyName: `${newTenant.name} Primary Client`,
      contactName: 'Operations Manager',
      phone: '+1-800-555-0199',
      email: newTenant.contactEmail
    };
    customers.push(defaultCustomer);

    const newSiteId = Math.max(...sites.map(s => s.id), 0) + 1;
    const defaultSite: Site = {
      id: newSiteId,
      tenantId: newId,
      customerId: newCustId,
      code: `SITE-${newTenant.code}-HQ`,
      siteName: `${newTenant.name} Service Campus`,
      address: '500 Enterprise Plaza',
      city: newTenant.city,
      latitude: 37.7749,
      longitude: -122.4194,
      accessNotes: 'Check in at main security desk.'
    };
    sites.push(defaultSite);

    // Optionally provision a Store Admin for the new tenant
    let createdAdmin: User | null = null;
    if (adminName && adminEmail) {
      const newUserId = Math.max(...users.map(u => u.id), 2000) + 1;
      createdAdmin = {
        id: newUserId,
        tenantId: newId,
        name: adminName,
        email: adminEmail,
        phone: '+1-800-555-0100',
        roleId: 'ROLE_STORE_ADMIN',
        roleName: 'Store / Company Admin',
        status: 'ACTIVE'
      };
      users.push(createdAdmin);
    }

    appendAudit(
      newId,
      actor,
      'PROVISION_TENANT',
      'Tenant',
      newId,
      `Provisioned tenant "${newTenant.name}" (ID: ${newId}) with SQL Server RLS scope`
    );

    res.status(201).json({ tenant: newTenant, createdAdmin, defaultCustomer, defaultSite });
  });

  app.put('/api/v1/tenants/:id', (req: Request, res: Response): void => {
    const id = parseInt(req.params.id, 10);
    const actor = (req as any).actor;
    const idx = tenants.findIndex(t => t.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Tenant not found' });
      return;
    }

    tenants[idx] = { ...tenants[idx], ...req.body, id };
    appendAudit(id, actor, 'UPDATE_TENANT', 'Tenant', id, `Updated tenant "${tenants[idx].name}" settings`);
    res.json(tenants[idx]);
  });

  app.delete('/api/v1/tenants/:id', (req: Request, res: Response): void => {
    const id = parseInt(req.params.id, 10);
    const actor = (req as any).actor;
    if (tenants.length <= 1) {
      res.status(400).json({ error: 'Cannot delete the last remaining tenant.' });
      return;
    }
    const target = tenants.find(t => t.id === id);
    tenants = tenants.filter(t => t.id !== id);
    appendAudit(1001, actor, 'DELETE_TENANT', 'Tenant', id, `Removed tenant "${target?.name}"`);
    res.json({ deleted: id });
  });

  // --------------------------------------------------------------------------
  // 4. Users, Store Admins & Technicians Endpoints
  // --------------------------------------------------------------------------
  app.get('/api/v1/users', (_req: Request, res: Response) => {
    res.json(users);
  });

  app.post('/api/v1/users', (req: Request, res: Response) => {
    const {
      tenantId,
      name,
      email,
      phone,
      roleId,
      territory,
      skills,
      hourlyRate,
      vehicleInfo
    } = req.body;
    const actor = (req as any).actor;

    const targetRole = roles.find(r => r.id === roleId) || roles[1];
    const resolvedTenantId = Number(tenantId) || (req as any).tenantId || 1001;
    const newUserId = Math.max(...users.map(u => u.id), 2000) + 1;

    let linkedTechId: number | undefined;
    let createdTechnician: Technician | undefined;

    // If assigned a Technician role (or role code contains TECH), also create a Technician record
    if (targetRole.code.includes('TECH') || req.body.createTechnicianProfile) {
      const newTechId = Math.max(...technicians.map(t => t.id), 0) + 1;
      linkedTechId = newTechId;
      createdTechnician = {
        id: newTechId,
        tenantId: resolvedTenantId,
        userId: newUserId,
        code: `TECH-${resolvedTenantId}-${String(newTechId).padStart(2, '0')}`,
        displayName: name,
        email,
        phone: phone || '+1-415-555-0199',
        territory: territory || 'Primary Metro Zone',
        status: 'AVAILABLE',
        skills: Array.isArray(skills) && skills.length > 0
          ? skills
          : (typeof skills === 'string' && skills.trim() ? skills.split(',').map((s: string) => s.trim()) : ['Commercial Chiller', 'Electrical Diagnostics']),
        lastKnownLat: 37.3861,
        lastKnownLng: -121.9641,
        lastLocationTime: 'Just now',
        ratingAverage: 5.0,
        completedJobsCount: 1,
        currentWorkloadHours: 0,
        maxDailyHours: 8,
        hourlyRate: Number(hourlyRate) || 130,
        vehicleInfo: vehicleInfo || 'FieldPlus Service Van #10'
      };
      technicians.push(createdTechnician);
    }

    const newUser: User = {
      id: newUserId,
      tenantId: resolvedTenantId,
      name,
      email,
      phone: phone || '+1-415-555-0199',
      roleId: targetRole.id,
      roleName: targetRole.name,
      technicianId: linkedTechId,
      status: 'ACTIVE'
    };

    users.push(newUser);
    appendAudit(
      resolvedTenantId,
      actor,
      'CREATE_USER_ACCOUNT',
      'User',
      newUserId,
      `Created user "${newUser.name}" (${newUser.email}) with role "${targetRole.name}"`
    );

    res.status(201).json({ user: newUser, technician: createdTechnician });
  });

  app.put('/api/v1/users/:id', (req: Request, res: Response): void => {
    const id = parseInt(req.params.id, 10);
    const actor = (req as any).actor;
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const updatedRole = req.body.roleId ? roles.find(r => r.id === req.body.roleId) : undefined;
    const targetTenantId = req.body.tenantId ? Number(req.body.tenantId) : users[idx].tenantId;

    // If user is promoted/changed to Technician and doesn't have a Technician profile yet, create one!
    let techId = users[idx].technicianId;
    let newTech: Technician | undefined;
    if (updatedRole && updatedRole.code.includes('TECH') && !techId) {
      techId = Math.max(...technicians.map(t => t.id), 0) + 1;
      newTech = {
        id: techId,
        tenantId: targetTenantId,
        userId: id,
        code: `TECH-${targetTenantId}-${String(techId).padStart(2, '0')}`,
        displayName: req.body.name || users[idx].name,
        email: req.body.email || users[idx].email,
        phone: req.body.phone || users[idx].phone,
        territory: 'Primary Service Zone',
        status: 'AVAILABLE',
        skills: ['Commercial Chiller', 'General Maintenance'],
        lastKnownLat: 37.3861,
        lastKnownLng: -121.9641,
        lastLocationTime: 'Just now',
        ratingAverage: 4.9,
        completedJobsCount: 10,
        currentWorkloadHours: 0,
        maxDailyHours: 8,
        hourlyRate: 125,
        vehicleInfo: 'Service Van #12'
      };
      technicians.push(newTech);
    }

    users[idx] = {
      ...users[idx],
      ...req.body,
      id,
      tenantId: targetTenantId,
      roleName: updatedRole ? updatedRole.name : users[idx].roleName,
      technicianId: techId
    };

    appendAudit(
      targetTenantId,
      actor,
      'UPDATE_USER_ROLE',
      'User',
      id,
      `Updated user "${users[idx].name}" role to "${users[idx].roleName}"`
    );

    res.json({ user: users[idx], technician: newTech });
  });

  app.delete('/api/v1/users/:id', (req: Request, res: Response): void => {
    const id = parseInt(req.params.id, 10);
    const actor = (req as any).actor;
    const target = users.find(u => u.id === id);
    if (!target) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    users = users.filter(u => u.id !== id);
    if (target.technicianId) {
      technicians = technicians.filter(t => t.id !== target.technicianId);
    }
    appendAudit(target.tenantId, actor, 'DELETE_USER', 'User', id, `Removed user "${target.name}"`);
    res.json({ deleted: id });
  });

  app.put('/api/v1/technicians/:id', (req: Request, res: Response): void => {
    const id = parseInt(req.params.id, 10);
    const actor = (req as any).actor;
    const idx = technicians.findIndex(t => t.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Technician not found' });
      return;
    }

    technicians[idx] = { ...technicians[idx], ...req.body, id };
    appendAudit(
      technicians[idx].tenantId,
      actor,
      'UPDATE_TECHNICIAN',
      'Technician',
      id,
      `Updated technician "${technicians[idx].displayName}" (${technicians[idx].status})`
    );
    res.json(technicians[idx]);
  });

  // --------------------------------------------------------------------------
  // 5. Customers & Sites Endpoints
  // --------------------------------------------------------------------------
  app.post('/api/v1/customers', (req: Request, res: Response) => {
    const {
      tenantId,
      companyName,
      contactName,
      phone,
      email,
      siteName,
      address,
      city,
      accessNotes
    } = req.body;
    const resolvedTenantId = Number(tenantId) || (req as any).tenantId || 1001;
    const actor = (req as any).actor;

    const newCustId = Math.max(...customers.map(c => c.id), 0) + 1;
    const newCustomer: Customer = {
      id: newCustId,
      tenantId: resolvedTenantId,
      code: `CUST-${resolvedTenantId}-${String(newCustId).padStart(2, '0')}`,
      companyName,
      contactName: contactName || 'Facility Manager',
      phone: phone || '+1-415-555-0144',
      email: email || 'facilities@client.com'
    };
    customers.push(newCustomer);

    const newSiteId = Math.max(...sites.map(s => s.id), 0) + 1;
    const newSite: Site = {
      id: newSiteId,
      tenantId: resolvedTenantId,
      customerId: newCustId,
      code: `SITE-${resolvedTenantId}-${String(newSiteId).padStart(2, '0')}`,
      siteName: siteName || `${companyName} Main Facility`,
      address: address || '100 Corporate Way',
      city: city || 'Santa Clara, CA',
      latitude: 37.3861 + (Math.random() - 0.5) * 0.05,
      longitude: -121.9641 + (Math.random() - 0.5) * 0.05,
      accessNotes: accessNotes || 'Standard security check-in.'
    };
    sites.push(newSite);

    appendAudit(
      resolvedTenantId,
      actor,
      'CREATE_CUSTOMER_SITE',
      'Customer',
      newCustId,
      `Created customer "${companyName}" and site "${newSite.siteName}"`
    );

    res.status(201).json({ customer: newCustomer, site: newSite });
  });

  // --------------------------------------------------------------------------
  // 6. Work Orders & Zuper + Urban Company Lifecycle Endpoints
  // --------------------------------------------------------------------------
  app.get('/api/v1/work-orders', (req: Request, res: Response) => {
    const tenantId = req.query.tenantId ? Number(req.query.tenantId) : undefined;
    const list = tenantId ? workOrders.filter(w => w.tenantId === tenantId) : workOrders;
    res.json(list);
  });

  app.post('/api/v1/work-orders', (req: Request, res: Response) => {
    const {
      tenantId,
      title,
      description,
      category,
      customerId,
      siteId,
      priority,
      requiredSkill,
      estimatedDurationMinutes,
      baseLaborPrice,
      assignedTechnicianId,
      startHour
    } = req.body;
    const resolvedTenantId = Number(tenantId) || (req as any).tenantId || 1001;
    const actor = (req as any).actor;

    const tenantOrderCount = workOrders.filter(w => w.tenantId === resolvedTenantId).length + 1;
    const newId = Math.max(...workOrders.map(w => w.id), 0) + 1;
    const generatedPin = String(Math.floor(1000 + Math.random() * 9000));
    const techId = assignedTechnicianId ? Number(assignedTechnicianId) : undefined;

    const newWo: WorkOrder = {
      id: newId,
      tenantId: resolvedTenantId,
      orderNumber: `WO-2026-${String(resolvedTenantId).slice(-1)}${String(tenantOrderCount).padStart(2, '0')}`,
      title,
      description: description || 'Standard field diagnostic and preventive service procedure.',
      category: category || 'Corrective Repair',
      customerId: Number(customerId),
      siteId: Number(siteId),
      requiredSkill: requiredSkill || 'Commercial Chiller',
      status: techId ? 'SCHEDULED' : 'NEW',
      priority: priority || 'HIGH',
      slaResponseHours: priority === 'CRITICAL' ? 1 : priority === 'HIGH' ? 4 : 8,
      slaResolutionHours: priority === 'CRITICAL' ? 4 : priority === 'HIGH' ? 24 : 48,
      estimatedDurationMinutes: Number(estimatedDurationMinutes) || 120,
      baseLaborPrice: Number(baseLaborPrice) || 250,
      arrivalSecurityPin: generatedPin,
      travelEstimateMins: Math.floor(Math.random() * 18) + 10,
      travelDistanceMiles: Number((Math.random() * 7 + 2.5).toFixed(1)),
      skillMatchScore: 100,
      createdAt: new Date().toISOString(),
      assignedTechnicianId: techId
    };

    workOrders.unshift(newWo);

    let newAssignment: Assignment | undefined;
    if (techId) {
      const durHours = Math.max(1, Math.round(newWo.estimatedDurationMinutes / 60));
      newAssignment = {
        id: Math.max(...assignments.map(a => a.id), 0) + 1,
        tenantId: resolvedTenantId,
        workOrderId: newWo.id,
        technicianId: techId,
        startHour: Number(startHour) || 14,
        durationHours: durHours,
        status: 'SCHEDULED',
        travelDurationMins: newWo.travelEstimateMins,
        travelDistanceMiles: newWo.travelDistanceMiles
      };
      assignments.push(newAssignment);
    }

    appendAudit(
      resolvedTenantId,
      actor,
      'CREATE_WORK_ORDER',
      'WorkOrder',
      newWo.id,
      `Created ${newWo.orderNumber} ("${newWo.title}") · Security PIN: ${generatedPin}`
    );

    res.status(201).json({ workOrder: newWo, assignment: newAssignment });
  });

  app.put('/api/v1/work-orders/:id', (req: Request, res: Response): void => {
    const id = parseInt(req.params.id, 10);
    const actor = (req as any).actor;
    const idx = workOrders.findIndex(w => w.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Work order not found' });
      return;
    }

    const prev = workOrders[idx];
    const updated: WorkOrder = {
      ...prev,
      ...req.body,
      id,
      updatedAt: new Date().toISOString()
    };

    // If technician assignment changed via edit modal, sync assignment
    if (
      req.body.assignedTechnicianId !== undefined &&
      req.body.assignedTechnicianId !== prev.assignedTechnicianId
    ) {
      const newTechId = req.body.assignedTechnicianId ? Number(req.body.assignedTechnicianId) : undefined;
      updated.assignedTechnicianId = newTechId;
      if (newTechId && updated.status === 'NEW') {
        updated.status = 'SCHEDULED';
      }
      // Update or create assignment
      const existingAssignIdx = assignments.findIndex(
        a => a.workOrderId === id && a.status !== 'CANCELLED'
      );
      if (newTechId) {
        if (existingAssignIdx !== -1) {
          assignments[existingAssignIdx].technicianId = newTechId;
        } else {
          assignments.push({
            id: Math.max(...assignments.map(a => a.id), 0) + 1,
            tenantId: updated.tenantId,
            workOrderId: id,
            technicianId: newTechId,
            startHour: 13,
            durationHours: Math.max(1, Math.round(updated.estimatedDurationMinutes / 60)),
            status: 'SCHEDULED',
            travelDurationMins: updated.travelEstimateMins,
            travelDistanceMiles: updated.travelDistanceMiles
          });
        }
      } else if (existingAssignIdx !== -1) {
        assignments[existingAssignIdx].status = 'CANCELLED';
      }
    }

    workOrders[idx] = updated;
    appendAudit(
      updated.tenantId,
      actor,
      'UPDATE_WORK_ORDER',
      'WorkOrder',
      id,
      `Updated work order ${updated.orderNumber} details (Status: ${updated.status}, Priority: ${updated.priority})`
    );

    res.json({ workOrder: updated, assignments });
  });

  app.patch('/api/v1/work-orders/:id/status', (req: Request, res: Response): void => {
    const id = parseInt(req.params.id, 10);
    const { status, reason, technicianId } = req.body;
    const actor = (req as any).actor;

    const idx = workOrders.findIndex(w => w.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Work order not found' });
      return;
    }

    const prevStatus = workOrders[idx].status;
    workOrders[idx].status = status;
    workOrders[idx].updatedAt = new Date().toISOString();

    if (status === 'CANCELLED') {
      workOrders[idx].cancelledReason = reason || 'Cancelled by operator';
      // Free up technician schedule slot
      assignments = assignments.map(a =>
        a.workOrderId === id ? { ...a, status: 'CANCELLED' } : a
      );
    } else if (status === 'ON_HOLD') {
      workOrders[idx].holdReason = reason || 'Waiting for customer approval or spare part';
    } else if (status === 'NEW' && prevStatus !== 'NEW') {
      // Technician declined/unassigned -> return to pool
      workOrders[idx].assignedTechnicianId = undefined;
      assignments = assignments.map(a =>
        a.workOrderId === id ? { ...a, status: 'CANCELLED' } : a
      );
    } else if (status === 'ACCEPTED') {
      assignments = assignments.map(a =>
        a.workOrderId === id && a.status !== 'CANCELLED' ? { ...a, status: 'ACCEPTED' } : a
      );
    } else if (status === 'EN_ROUTE' || status === 'ON_SITE') {
      const targetTechId = technicianId || workOrders[idx].assignedTechnicianId;
      if (targetTechId) {
        technicians = technicians.map(t =>
          t.id === targetTechId
            ? { ...t, status: status === 'EN_ROUTE' ? 'EN_ROUTE' : 'ON_SITE', lastLocationTime: 'Just now' }
            : t
        );
      }
    } else if (status === 'RESOLVED' || status === 'VERIFIED' || status === 'CLOSED') {
      workOrders[idx].resolvedAt = workOrders[idx].resolvedAt || new Date().toISOString();
      assignments = assignments.map(a =>
        a.workOrderId === id && a.status !== 'CANCELLED' ? { ...a, status: 'COMPLETED' } : a
      );
      const targetTechId = workOrders[idx].assignedTechnicianId;
      if (targetTechId) {
        technicians = technicians.map(t =>
          t.id === targetTechId ? { ...t, status: 'AVAILABLE' } : t
        );
      }
    }

    const auditEntry = appendAudit(
      workOrders[idx].tenantId,
      actor,
      'STATUS_TRANSITION',
      'WorkOrder',
      id,
      `${workOrders[idx].orderNumber}: ${prevStatus} → ${status}${reason ? ` (Reason: ${reason})` : ''}`
    );

    res.json({
      workOrder: workOrders[idx],
      assignments,
      technicians,
      auditLog: auditEntry
    });
  });

  app.post('/api/v1/work-orders/:id/checklist', (req: Request, res: Response): void => {
    const id = parseInt(req.params.id, 10);
    const actor = (req as any).actor;
    const idx = workOrders.findIndex(w => w.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Work order not found' });
      return;
    }

    const data = req.body;
    const wo = workOrders[idx];
    const submission = {
      id: Math.floor(Math.random() * 10000) + 1,
      tenantId: wo.tenantId,
      workOrderId: id,
      technicianId: wo.assignedTechnicianId || 1,
      clientOperationId: data.clientOperationId || `OP-${Date.now()}`,
      submittedAtUtc: new Date().toISOString(),
      checklist: data.checklist || [],
      beforePhotos: data.beforePhotos || [],
      afterPhotos: data.afterPhotos || [],
      partsUsed: data.partsUsed || [],
      customerSignatoryName: data.signatoryName || 'Client Representative',
      signatureDataUrl: data.signatureDataUrl || '',
      customerRating: Number(data.customerRating) || 5,
      customerFeedbackTags: data.customerFeedbackTags || [],
      serviceFee: Number(data.serviceFee) || wo.baseLaborPrice,
      notes: data.notes || '',
      verifiedSecurityPin: data.verifiedSecurityPin || wo.arrivalSecurityPin
    };

    workOrders[idx] = {
      ...wo,
      status: 'RESOLVED',
      resolvedAt: new Date().toISOString(),
      submission
    };

    assignments = assignments.map(a =>
      a.workOrderId === id && a.status !== 'CANCELLED' ? { ...a, status: 'COMPLETED' } : a
    );

    if (wo.assignedTechnicianId) {
      technicians = technicians.map(t =>
        t.id === wo.assignedTechnicianId
          ? {
              ...t,
              status: 'AVAILABLE',
              completedJobsCount: t.completedJobsCount + 1
            }
          : t
      );
    }

    const auditEntry = appendAudit(
      wo.tenantId,
      actor,
      'CHECKLIST_SUBMIT',
      'WorkOrder',
      id,
      `Completed ${wo.orderNumber} with ${submission.customerRating}★ rating · Signed by ${submission.customerSignatoryName}`
    );

    res.json({
      workOrder: workOrders[idx],
      assignments,
      technicians,
      auditLog: auditEntry
    });
  });

  app.delete('/api/v1/work-orders/:id', (req: Request, res: Response): void => {
    const id = parseInt(req.params.id, 10);
    const actor = (req as any).actor;
    const target = workOrders.find(w => w.id === id);
    if (!target) {
      res.status(404).json({ error: 'Work order not found' });
      return;
    }

    workOrders = workOrders.filter(w => w.id !== id);
    assignments = assignments.filter(a => a.workOrderId !== id);
    appendAudit(target.tenantId, actor, 'DELETE_WORK_ORDER', 'WorkOrder', id, `Deleted work order ${target.orderNumber}`);

    res.json({ deleted: id });
  });

  // --------------------------------------------------------------------------
  // 7. Atomic Dispatch Scheduling Endpoint (sys.sp_getapplock)
  // --------------------------------------------------------------------------
  app.post('/api/v1/dispatch/schedule', (req: Request, res: Response): void => {
    const { tenantId, workOrderId, technicianId, startHour, durationHours } = req.body;
    const resolvedTenantId = Number(tenantId) || (req as any).tenantId || 1001;
    const actor = (req as any).actor;

    const woIdx = workOrders.findIndex(w => w.id === Number(workOrderId));
    if (woIdx === -1) {
      res.status(404).json({ error: 'Work order not found' });
      return;
    }

    const techIdx = technicians.findIndex(t => t.id === Number(technicianId));
    if (techIdx === -1) {
      res.status(404).json({ error: 'Technician not found' });
      return;
    }

    const start = Number(startHour);
    const dur = Number(durationHours);
    const end = start + dur;

    // Check for overlapping active assignments on the same technician
    const hasOverlap = assignments.some(
      a =>
        a.tenantId === resolvedTenantId &&
        a.technicianId === Number(technicianId) &&
        a.workOrderId !== Number(workOrderId) &&
        a.status !== 'CANCELLED' &&
        start < a.startHour + a.durationHours &&
        end > a.startHour
    );

    if (hasOverlap) {
      res.status(409).json({
        error: 'CONFLICT',
        message: `[SQL Server 50000] Transaction Aborted by sys.sp_getapplock: Technician "${technicians[techIdx].displayName}" already has an active overlapping booking between ${start}:00 and ${end}:00.`
      });
      return;
    }

    // Cancel any previous assignment for this work order
    assignments = assignments.map(a =>
      a.workOrderId === Number(workOrderId) ? { ...a, status: 'CANCELLED' } : a
    );

    const newAssignment: Assignment = {
      id: Math.max(...assignments.map(a => a.id), 0) + 1,
      tenantId: resolvedTenantId,
      workOrderId: Number(workOrderId),
      technicianId: Number(technicianId),
      startHour: start,
      durationHours: dur,
      status: 'SCHEDULED',
      travelDurationMins: workOrders[woIdx].travelEstimateMins,
      travelDistanceMiles: workOrders[woIdx].travelDistanceMiles
    };
    assignments.push(newAssignment);

    workOrders[woIdx] = {
      ...workOrders[woIdx],
      status: workOrders[woIdx].status === 'NEW' ? 'SCHEDULED' : workOrders[woIdx].status,
      assignedTechnicianId: Number(technicianId),
      updatedAt: new Date().toISOString()
    };

    technicians[techIdx].currentWorkloadHours = Math.min(
      technicians[techIdx].maxDailyHours,
      Number((technicians[techIdx].currentWorkloadHours + dur).toFixed(1))
    );

    const auditEntry = appendAudit(
      resolvedTenantId,
      actor,
      'DISPATCH_BOOKING',
      'Assignment',
      newAssignment.id,
      `Dispatched ${workOrders[woIdx].orderNumber} to ${technicians[techIdx].displayName} (${start}:00 - ${end}:00). sys.sp_getapplock acquired.`
    );

    res.json({
      status: 'CONFIRMED',
      assignment: newAssignment,
      workOrder: workOrders[woIdx],
      technician: technicians[techIdx],
      auditLog: auditEntry
    });
  });

  // Health Check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'UP',
      engine: 'SQL Server 2022',
      rlsStatus: 'ACTIVE',
      timestamp: new Date().toISOString()
    });
  });

  // Vite development server middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FieldPlus Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
