import React, { useState, useEffect } from 'react';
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
} from './data/mockData';
import {
  Tenant,
  RoleDefinition,
  User,
  Customer,
  Site,
  Technician,
  WorkOrder,
  WorkOrderStatus,
  Assignment,
  AuditLog,
  DeviceMode,
  ScreenKey,
  PriorityLevel,
  ChecklistItem,
  ServicePartUsed
} from './types/fsm';
import { fieldPlusApi } from './services/api';
import { Navbar } from './components/Navbar';
import { CommandCenter } from './components/CommandCenter';
import { DispatchBoard } from './components/DispatchBoard';
import { WorkOrdersHubView } from './components/WorkOrdersHubView';
import { TechnicianMobileView } from './components/TechnicianMobileView';
import { MobileDeviceFrame } from './components/MobileDeviceFrame';
import { RolesAndPrivilegesView } from './components/RolesAndPrivilegesView';
import {
  TenantsAndCompaniesView,
  WorkforceAndTechniciansView,
  CustomersAndSitesView
} from './components/EnterpriseManagementViews';
import { WorkOrderDetailModal } from './components/WorkOrderDetailModal';
import { NewWorkOrderModal } from './components/NewWorkOrderModal';
import { ArchitectureExplorer } from './components/ArchitectureExplorer';
import { ShieldCheck, UserCheck, Wrench, Building2, Sparkles } from 'lucide-react';

export default function App() {
  // Full-Stack Relational Entities State (Initialized with seed data, hydrated from /api/v1/bootstrap)
  const [screenCatalog, setScreenCatalog] = useState(SCREEN_CATALOG);
  const [tenants, setTenants] = useState<Tenant[]>(TENANTS);
  const [roles, setRoles] = useState<RoleDefinition[]>(INITIAL_ROLES);
  const [users, setUsers] = useState<User[]>(USERS);
  const [customers, setCustomers] = useState<Customer[]>(CUSTOMERS);
  const [sites, setSites] = useState<Site[]>(SITES);
  const [technicians, setTechnicians] = useState<Technician[]>(TECHNICIANS);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(INITIAL_WORK_ORDERS);
  const [assignments, setAssignments] = useState<Assignment[]>(INITIAL_ASSIGNMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);

  // Active Multi-Login User, Tenant & Screen State
  const [currentUserId, setCurrentUserId] = useState<number>(2001); // Default: Super Admin
  const [currentTenantId, setCurrentTenantId] = useState<number>(1001);
  const [activeScreen, setActiveScreen] = useState<ScreenKey>('COMMAND_CENTER');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('DESKTOP');
  const [selectedMobileTechId, setSelectedMobileTechId] = useState<number>(1);

  // Modals
  const [inspectingWorkOrderId, setInspectingWorkOrderId] = useState<number | null>(null);
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState<boolean>(false);

  // Hydrate from Express REST API on mount
  useEffect(() => {
    fieldPlusApi
      .fetchBootstrap(1001, 'prakash.superadmin@fieldplus.io')
      .then(data => {
        setScreenCatalog(data.screenCatalog);
        setTenants(data.tenants);
        setRoles(data.roles);
        setUsers(data.users);
        setCustomers(data.customers);
        setSites(data.sites);
        setTechnicians(data.technicians);
        setWorkOrders(data.workOrders);
        setAssignments(data.assignments);
        setAuditLogs(data.auditLogs);
      })
      .catch(() => {
        // Keep seeded state if offline
      });
  }, []);

  // Resolve current user & role
  const currentUser = users.find(u => u.id === currentUserId) || users[0];
  const currentRole =
    roles.find(r => r.id === currentUser?.roleId) ||
    roles.find(r => r.id === 'ROLE_SUPER_ADMIN') ||
    roles[0];
  const currentTenant = tenants.find(t => t.id === currentTenantId) || tenants[0];
  const actorLabel = `${currentUser.name} (${currentRole.name})`;

  // Compute visible screens based on the user's assigned Role permission matrix (view === true)
  const visibleScreens = screenCatalog.filter(scr => currentRole.permissions[scr.key]?.view);

  // Ensure activeScreen is always a permitted screen when switching users or editing permissions
  useEffect(() => {
    if (visibleScreens.length > 0 && !visibleScreens.some(s => s.key === activeScreen)) {
      if (currentUser.technicianId && visibleScreens.some(s => s.key === 'TECHNICIAN_MOBILE')) {
        setActiveScreen('TECHNICIAN_MOBILE');
      } else {
        setActiveScreen(visibleScreens[0].key);
      }
    }
  }, [currentUserId, currentRole, visibleScreens, activeScreen]);

  // Handler for switching login account (Multi-Login)
  const handleSelectUser = (user: User) => {
    setCurrentUserId(user.id);
    setCurrentTenantId(user.tenantId);

    if (user.technicianId) {
      setSelectedMobileTechId(user.technicianId);
      setActiveScreen('TECHNICIAN_MOBILE');
    } else {
      const targetRole = roles.find(r => r.id === user.roleId);
      if (targetRole && !targetRole.permissions[activeScreen]?.view) {
        const firstAllowed = screenCatalog.find(s => targetRole.permissions[s.key]?.view);
        if (firstAllowed) setActiveScreen(firstAllowed.key);
      }
    }
  };

  // Tenant-Scoped Data (Enforcing SQL Server RLS Isolation)
  const tenantWorkOrders = workOrders.filter(w => w.tenantId === currentTenantId);
  const tenantTechnicians = technicians.filter(t => t.tenantId === currentTenantId);
  const tenantCustomers = customers.find(c => c.tenantId === currentTenantId)
    ? customers.filter(c => c.tenantId === currentTenantId)
    : customers;
  const tenantSites = sites.find(s => s.tenantId === currentTenantId)
    ? sites.filter(s => s.tenantId === currentTenantId)
    : sites;
  const tenantAssignments = assignments.filter(a => a.tenantId === currentTenantId);
  const tenantAuditLogs = auditLogs.filter(l => l.tenantId === currentTenantId);

  // Active technician for mobile partner view
  const activeTech =
    tenantTechnicians.find(t => t.id === selectedMobileTechId) ||
    tenantTechnicians[0] ||
    technicians[0];

  useEffect(() => {
    if (
      tenantTechnicians.length > 0 &&
      !tenantTechnicians.some(t => t.id === selectedMobileTechId)
    ) {
      setSelectedMobileTechId(tenantTechnicians[0].id);
    }
  }, [currentTenantId, tenantTechnicians, selectedMobileTechId]);

  // Screen permissions helper for current active screen
  const getPerm = (key: ScreenKey) =>
    currentRole.permissions[key] || {
      screenKey: key,
      screenName: key,
      description: '',
      view: false,
      add: false,
      edit: false,
      update: false,
      delete: false
    };

  // ==========================================================================
  // API-Backed Operations
  // ==========================================================================

  // 1. Reset Demo Data
  const handleResetDemo = async () => {
    const data = await fieldPlusApi.resetDemoData(currentTenantId, actorLabel);
    setTenants(data.tenants);
    setRoles(data.roles);
    setUsers(data.users);
    setCustomers(data.customers);
    setSites(data.sites);
    setTechnicians(data.technicians);
    setWorkOrders(data.workOrders);
    setAssignments(data.assignments);
    setAuditLogs(data.auditLogs);
    setCurrentUserId(2001);
    setCurrentTenantId(1001);
  };

  // 2. Roles & Privileges CRUD
  const handleCreateRole = async (payload: Partial<RoleDefinition>) => {
    const created = await fieldPlusApi.createRole(payload, currentTenantId, actorLabel);
    setRoles(prev => [...prev, created]);
    return created;
  };

  const handleUpdateRole = async (roleId: string, payload: Partial<RoleDefinition>) => {
    const updated = await fieldPlusApi.updateRole(roleId, payload, currentTenantId, actorLabel);
    setRoles(prev => prev.map(r => (r.id === roleId ? updated : r)));
    return updated;
  };

  const handleDeleteRole = async (roleId: string) => {
    await fieldPlusApi.deleteRole(roleId, currentTenantId, actorLabel);
    setRoles(prev => prev.filter(r => r.id !== roleId));
  };

  const handleUpdateUserRole = async (userId: number, roleId: string, tenantId: number) => {
    const { user, technician } = await fieldPlusApi.updateUser(
      userId,
      { roleId, tenantId },
      currentTenantId,
      actorLabel
    );
    setUsers(prev => prev.map(u => (u.id === userId ? user : u)));
    if (technician) {
      setTechnicians(prev => [...prev, technician]);
    }
  };

  // 3. Tenants CRUD
  const handleCreateTenant = async (payload: any) => {
    const { tenant, createdAdmin, defaultCustomer, defaultSite } =
      await fieldPlusApi.createTenant(payload, currentTenantId, actorLabel);
    setTenants(prev => [...prev, tenant]);
    setCustomers(prev => [...prev, defaultCustomer]);
    setSites(prev => [...prev, defaultSite]);
    if (createdAdmin) {
      setUsers(prev => [...prev, createdAdmin]);
    }
  };

  const handleUpdateTenant = async (id: number, payload: Partial<Tenant>) => {
    const updated = await fieldPlusApi.updateTenant(id, payload, currentTenantId, actorLabel);
    setTenants(prev => prev.map(t => (t.id === id ? updated : t)));
  };

  const handleDeleteTenant = async (id: number) => {
    await fieldPlusApi.deleteTenant(id, currentTenantId, actorLabel);
    setTenants(prev => prev.filter(t => t.id !== id));
    if (currentTenantId === id) {
      setCurrentTenantId(1001);
    }
  };

  // 4. Users & Technicians CRUD
  const handleCreateUser = async (payload: any) => {
    const { user, technician } = await fieldPlusApi.createUser(
      payload,
      currentTenantId,
      actorLabel
    );
    setUsers(prev => [...prev, user]);
    if (technician) {
      setTechnicians(prev => [...prev, technician]);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    const target = users.find(u => u.id === userId);
    await fieldPlusApi.deleteUser(userId, currentTenantId, actorLabel);
    setUsers(prev => prev.filter(u => u.id !== userId));
    if (target?.technicianId) {
      setTechnicians(prev => prev.filter(t => t.id !== target.technicianId));
    }
  };

  const handleUpdateTechnician = async (techId: number, payload: Partial<Technician>) => {
    const updated = await fieldPlusApi.updateTechnician(
      techId,
      payload,
      currentTenantId,
      actorLabel
    );
    setTechnicians(prev => prev.map(t => (t.id === techId ? updated : t)));
  };

  // 5. Customers & Sites CRUD
  const handleCreateCustomerAndSite = async (payload: any) => {
    const { customer, site } = await fieldPlusApi.createCustomerAndSite(
      payload,
      currentTenantId,
      actorLabel
    );
    setCustomers(prev => [...prev, customer]);
    setSites(prev => [...prev, site]);
  };

  // 6. Work Orders & Atomic Dispatch
  const handleCreateWorkOrder = async (data: {
    title: string;
    description: string;
    category: string;
    customerId: number;
    siteId: number;
    priority: PriorityLevel;
    requiredSkill: string;
    estimatedDurationMinutes: number;
    baseLaborPrice: number;
    assignedTechnicianId?: number;
  }) => {
    const { workOrder, assignment } = await fieldPlusApi.createWorkOrder(
      {
        ...data,
        tenantId: currentTenantId
      },
      currentTenantId,
      actorLabel
    );
    setWorkOrders(prev => [workOrder, ...prev]);
    if (assignment) {
      setAssignments(prev => [...prev, assignment]);
    }
  };

  const handleUpdateWorkOrder = async (id: number, payload: Partial<WorkOrder>) => {
    const { workOrder, assignments: updatedAssigns } = await fieldPlusApi.updateWorkOrder(
      id,
      payload,
      currentTenantId,
      actorLabel
    );
    setWorkOrders(prev => prev.map(w => (w.id === id ? workOrder : w)));
    setAssignments(updatedAssigns);
  };

  const handleTransitionWorkOrderStatus = async (
    woId: number,
    newStatus: WorkOrderStatus,
    reason?: string,
    techId?: number
  ) => {
    const res = await fieldPlusApi.transitionWorkOrderStatus(
      woId,
      { status: newStatus, reason, technicianId: techId },
      currentTenantId,
      actorLabel
    );
    setWorkOrders(prev => prev.map(w => (w.id === woId ? res.workOrder : w)));
    setAssignments(res.assignments);
    setTechnicians(res.technicians);
    setAuditLogs(prev => [res.auditLog, ...prev]);
  };

  const handleAssignToMe = async (woId: number, techId: number) => {
    await handleUpdateWorkOrder(woId, { assignedTechnicianId: techId, status: 'ACCEPTED' });
    await handleTransitionWorkOrderStatus(woId, 'ACCEPTED', 'Claimed from Open Pool by technician', techId);
  };

  const handleSubmitChecklist = async (woId: number, data: any) => {
    const res = await fieldPlusApi.submitChecklist(woId, data, currentTenantId, actorLabel);
    setWorkOrders(prev => prev.map(w => (w.id === woId ? res.workOrder : w)));
    setAssignments(res.assignments);
    setTechnicians(res.technicians);
    setAuditLogs(prev => [res.auditLog, ...prev]);
  };

  const handleDeleteWorkOrder = async (id: number) => {
    await fieldPlusApi.deleteWorkOrder(id, currentTenantId, actorLabel);
    setWorkOrders(prev => prev.filter(w => w.id !== id));
    setAssignments(prev => prev.filter(a => a.workOrderId !== id));
  };

  const handleBookAssignment = async (
    workOrderId: number,
    technicianId: number,
    startHour: number,
    durationHours: number
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fieldPlusApi.scheduleDispatch(
        {
          tenantId: currentTenantId,
          workOrderId,
          technicianId,
          startHour,
          durationHours
        },
        currentTenantId,
        actorLabel
      );
      setAssignments(prev => [
        ...prev.map(a => (a.workOrderId === workOrderId ? { ...a, status: 'CANCELLED' as const } : a)),
        res.assignment
      ]);
      setWorkOrders(prev => prev.map(w => (w.id === workOrderId ? res.workOrder : w)));
      setTechnicians(prev => prev.map(t => (t.id === technicianId ? res.technician : t)));
      setAuditLogs(prev => [res.auditLog, ...prev]);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const inspectingWorkOrder = workOrders.find(w => w.id === inspectingWorkOrderId) || null;
  const woPerm = getPerm('WORK_ORDERS');
  const rolesPerm = getPerm('ROLES_PRIVILEGES');
  const tenantsPerm = getPerm('TENANT_COMPANIES');
  const workforcePerm = getPerm('WORKFORCE_TECHS');
  const custPerm = getPerm('CUSTOMERS_SITES');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Navbar with Multi-Login & Dynamic RBAC Menu */}
      <Navbar
        activeScreen={activeScreen}
        setActiveScreen={setActiveScreen}
        visibleScreens={visibleScreens}
        currentUser={currentUser}
        allUsers={users}
        currentRole={currentRole}
        currentTenant={currentTenant}
        allTenants={tenants}
        onSelectUser={handleSelectUser}
        onSelectTenant={setCurrentTenantId}
        deviceMode={deviceMode}
        onSelectDeviceMode={setDeviceMode}
        canCreateWorkOrder={woPerm.add}
        onOpenNewOrderModal={() => setIsNewOrderModalOpen(true)}
        onResetDemo={handleResetDemo}
      />

      {/* Quick Multi-Login & Role Testing Ribbon */}
      <div className="bg-indigo-950/95 text-indigo-100 border-b border-indigo-900 px-4 sm:px-6 py-2 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-semibold text-white">1-Click Multi-Login Test Personas:</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {users.slice(0, 7).map(u => {
              const isCurrent = u.id === currentUser.id;
              return (
                <button
                  key={u.id}
                  onClick={() => handleSelectUser(u)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-amber-400 text-slate-950 font-bold shadow-2xs'
                      : 'bg-indigo-900/70 hover:bg-indigo-800 text-indigo-100 border border-indigo-700/60'
                  }`}
                >
                  {u.name} ({u.roleName.replace('Field Service ', '').replace('Store / Company ', 'Store ')})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Workspace Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {deviceMode === 'DESKTOP' ? (
          <>
            {activeScreen === 'COMMAND_CENTER' && (
              <CommandCenter
                workOrders={tenantWorkOrders}
                technicians={tenantTechnicians}
                customers={tenantCustomers}
                sites={tenantSites}
                onSelectWorkOrder={wo => setInspectingWorkOrderId(wo.id)}
                onNavigateToDispatch={() =>
                  setActiveScreen(
                    visibleScreens.some(s => s.key === 'DISPATCH_BOARD')
                      ? 'DISPATCH_BOARD'
                      : 'WORK_ORDERS'
                  )
                }
              />
            )}

            {activeScreen === 'DISPATCH_BOARD' && (
              <DispatchBoard
                workOrders={tenantWorkOrders}
                technicians={tenantTechnicians}
                customers={tenantCustomers}
                sites={tenantSites}
                assignments={tenantAssignments}
                onBookAssignment={handleBookAssignment}
                onSelectWorkOrder={wo => setInspectingWorkOrderId(wo.id)}
              />
            )}

            {activeScreen === 'WORK_ORDERS' && (
              <WorkOrdersHubView
                workOrders={tenantWorkOrders}
                technicians={tenantTechnicians}
                customers={tenantCustomers}
                sites={tenantSites}
                canAdd={woPerm.add}
                canEdit={woPerm.edit}
                canUpdate={woPerm.update}
                canDelete={woPerm.delete}
                onOpenNewOrderModal={() => setIsNewOrderModalOpen(true)}
                onSelectWorkOrder={wo => setInspectingWorkOrderId(wo.id)}
                onUpdateWorkOrder={handleUpdateWorkOrder}
                onTransitionStatus={handleTransitionWorkOrderStatus}
                onDeleteWorkOrder={handleDeleteWorkOrder}
              />
            )}

            {activeScreen === 'TECHNICIAN_MOBILE' && (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl text-xs text-blue-900 flex flex-wrap items-center justify-between gap-3">
                  <span>
                    Testing <strong>Partner Mobile App</strong> for{' '}
                    <strong>{activeTech?.displayName}</strong>. You can switch between technicians inside the mobile header or switch to iOS / Android hardware frames.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setDeviceMode('MOBILE_IOS')}
                      className="px-3 py-1.5 bg-blue-700 text-white rounded-lg font-bold hover:bg-blue-800 cursor-pointer"
                    >
                      iPhone 16 Pro Frame
                    </button>
                    <button
                      onClick={() => setDeviceMode('MOBILE_ANDROID')}
                      className="px-3 py-1.5 bg-slate-900 text-white rounded-lg font-bold hover:bg-slate-800 cursor-pointer"
                    >
                      Pixel 9 Pro Frame
                    </button>
                  </div>
                </div>
                <TechnicianMobileView
                  currentTech={activeTech}
                  allTechnicians={tenantTechnicians}
                  onSelectTechnician={setSelectedMobileTechId}
                  workOrders={tenantWorkOrders}
                  customers={tenantCustomers}
                  sites={tenantSites}
                  onUpdateWorkOrderStatus={handleTransitionWorkOrderStatus}
                  onAssignToMe={handleAssignToMe}
                  onSubmitChecklist={handleSubmitChecklist}
                />
              </div>
            )}

            {activeScreen === 'ROLES_PRIVILEGES' && (
              <RolesAndPrivilegesView
                roles={roles}
                users={users}
                tenants={tenants}
                screenCatalog={screenCatalog}
                canAdd={rolesPerm.add}
                canEdit={rolesPerm.edit}
                canUpdate={rolesPerm.update}
                canDelete={rolesPerm.delete}
                onCreateRole={handleCreateRole}
                onUpdateRole={handleUpdateRole}
                onDeleteRole={handleDeleteRole}
                onUpdateUserRole={handleUpdateUserRole}
              />
            )}

            {activeScreen === 'TENANT_COMPANIES' && (
              <TenantsAndCompaniesView
                tenants={tenants}
                users={users}
                technicians={technicians}
                workOrders={workOrders}
                currentTenantId={currentTenantId}
                canAdd={tenantsPerm.add}
                canEdit={tenantsPerm.edit}
                canUpdate={tenantsPerm.update}
                canDelete={tenantsPerm.delete}
                onSelectTenant={setCurrentTenantId}
                onCreateTenant={handleCreateTenant}
                onUpdateTenant={handleUpdateTenant}
                onDeleteTenant={handleDeleteTenant}
              />
            )}

            {activeScreen === 'WORKFORCE_TECHS' && (
              <WorkforceAndTechniciansView
                users={users}
                technicians={tenantTechnicians}
                roles={roles}
                tenants={tenants}
                currentTenantId={currentTenantId}
                isSuperAdmin={currentRole.isSuperAdmin}
                canAdd={workforcePerm.add}
                canEdit={workforcePerm.edit}
                canUpdate={workforcePerm.update}
                canDelete={workforcePerm.delete}
                onCreateUser={handleCreateUser}
                onUpdateUserRole={handleUpdateUserRole}
                onDeleteUser={handleDeleteUser}
                onUpdateTechnician={handleUpdateTechnician}
                onLoginAsUser={handleSelectUser}
              />
            )}

            {activeScreen === 'CUSTOMERS_SITES' && (
              <CustomersAndSitesView
                customers={tenantCustomers}
                sites={tenantSites}
                currentTenantId={currentTenantId}
                canAdd={custPerm.add}
                onCreateCustomerAndSite={handleCreateCustomerAndSite}
              />
            )}

            {activeScreen === 'ARCHITECTURE_RLS' && <ArchitectureExplorer />}
          </>
        ) : (
          /* Mobile Simulator Mode (iOS / Android Device Chassis) */
          <MobileDeviceFrame deviceMode={deviceMode}>
            <TechnicianMobileView
              currentTech={activeTech}
              allTechnicians={tenantTechnicians}
              onSelectTechnician={setSelectedMobileTechId}
              workOrders={tenantWorkOrders}
              customers={tenantCustomers}
              sites={tenantSites}
              onUpdateWorkOrderStatus={handleTransitionWorkOrderStatus}
              onAssignToMe={handleAssignToMe}
              onSubmitChecklist={handleSubmitChecklist}
            />
          </MobileDeviceFrame>
        )}
      </main>

      {/* Work Order Inspection Modal */}
      {inspectingWorkOrder && (
        <WorkOrderDetailModal
          workOrder={inspectingWorkOrder}
          customer={tenantCustomers.find(c => c.id === inspectingWorkOrder.customerId)}
          site={tenantSites.find(s => s.id === inspectingWorkOrder.siteId)}
          technician={tenantTechnicians.find(
            t => t.id === inspectingWorkOrder.assignedTechnicianId
          )}
          auditLogs={tenantAuditLogs}
          onClose={() => setInspectingWorkOrderId(null)}
        />
      )}

      {/* New Work Order Modal */}
      <NewWorkOrderModal
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
        customers={tenantCustomers}
        sites={tenantSites}
        technicians={tenantTechnicians}
        onCreateWorkOrder={handleCreateWorkOrder}
      />
    </div>
  );
}
