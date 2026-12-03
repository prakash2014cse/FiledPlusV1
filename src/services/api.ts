import {
  Tenant,
  RoleDefinition,
  User,
  Customer,
  Site,
  Technician,
  WorkOrder,
  Assignment,
  AuditLog,
  ScreenKey,
  WorkOrderMasterItem
} from '../types/fsm';

export interface BootstrapResponse {
  screenCatalog: { key: ScreenKey; name: string; description: string }[];
  tenants: Tenant[];
  roles: RoleDefinition[];
  users: User[];
  customers: Customer[];
  sites: Site[];
  technicians: Technician[];
  workOrders: WorkOrder[];
  assignments: Assignment[];
  auditLogs: AuditLog[];
  workOrderMaster: WorkOrderMasterItem[];
}

function buildHeaders(tenantId: number, actorName: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'X-Tenant-ID': String(tenantId),
    'X-Actor-Name': actorName
  };
}

export const fieldPlusApi = {
  async fetchBootstrap(tenantId = 1001, actor = 'system@fieldplus.io'): Promise<BootstrapResponse> {
    const res = await fetch('/api/v1/bootstrap', {
      headers: buildHeaders(tenantId, actor)
    });
    if (!res.ok) throw new Error('Failed to load application state');
    return res.json();
  },

  async resetDemoData(tenantId = 1001, actor = 'system@fieldplus.io') {
    const res = await fetch('/api/v1/reset-demo', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor)
    });
    if (!res.ok) throw new Error('Failed to reset demo data');
    return res.json();
  },

  // Work Order Master Catalog
  async createWorkOrderMaster(
    payload: Partial<WorkOrderMasterItem>,
    tenantId: number,
    actor: string
  ): Promise<WorkOrderMasterItem> {
    const res = await fetch('/api/v1/work-order-master', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to create Work Order Master item');
    return res.json();
  },

  async updateWorkOrderMaster(
    id: number,
    payload: Partial<WorkOrderMasterItem>,
    tenantId: number,
    actor: string
  ): Promise<WorkOrderMasterItem> {
    const res = await fetch(`/api/v1/work-order-master/${id}`, {
      method: 'PUT',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to update Work Order Master item');
    return res.json();
  },

  async deleteWorkOrderMaster(id: number, tenantId: number, actor: string): Promise<{ deleted: number }> {
    const res = await fetch(`/api/v1/work-order-master/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(tenantId, actor)
    });
    if (!res.ok) throw new Error('Failed to delete Work Order Master item');
    return res.json();
  },

  // Roles & Privileges Matrix
  async createRole(
    payload: Partial<RoleDefinition>,
    tenantId: number,
    actor: string
  ): Promise<RoleDefinition> {
    const res = await fetch('/api/v1/roles', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create role');
    }
    return res.json();
  },

  async updateRole(
    roleId: string,
    payload: Partial<RoleDefinition>,
    tenantId: number,
    actor: string
  ): Promise<RoleDefinition> {
    const res = await fetch(`/api/v1/roles/${roleId}`, {
      method: 'PUT',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to update role');
    }
    return res.json();
  },

  async deleteRole(roleId: string, tenantId: number, actor: string): Promise<{ deleted: string }> {
    const res = await fetch(`/api/v1/roles/${roleId}`, {
      method: 'DELETE',
      headers: buildHeaders(tenantId, actor)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete role');
    }
    return res.json();
  },

  // Tenants / Companies
  async createTenant(
    payload: {
      code?: string;
      name: string;
      industry: string;
      plan: 'ENTERPRISE' | 'PRO' | 'STARTER';
      maxTechnicians: number;
      contactEmail: string;
      city: string;
      adminName?: string;
      adminEmail?: string;
    },
    tenantId: number,
    actor: string
  ): Promise<{
    tenant: Tenant;
    createdAdmin: User | null;
    defaultCustomer: Customer;
    defaultSite: Site;
  }> {
    const res = await fetch('/api/v1/tenants', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to provision tenant');
    return res.json();
  },

  async updateTenant(
    id: number,
    payload: Partial<Tenant>,
    tenantId: number,
    actor: string
  ): Promise<Tenant> {
    const res = await fetch(`/api/v1/tenants/${id}`, {
      method: 'PUT',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to update tenant');
    return res.json();
  },

  async deleteTenant(id: number, tenantId: number, actor: string): Promise<{ deleted: number }> {
    const res = await fetch(`/api/v1/tenants/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(tenantId, actor)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to delete tenant');
    }
    return res.json();
  },

  // Users, Store Admins & Technicians
  async createUser(
    payload: {
      tenantId: number;
      name: string;
      email: string;
      phone: string;
      roleId: string;
      createTechnicianProfile?: boolean;
      territory?: string;
      skills?: string[] | string;
      hourlyRate?: number;
      vehicleInfo?: string;
    },
    tenantId: number,
    actor: string
  ): Promise<{ user: User; technician?: Technician }> {
    const res = await fetch('/api/v1/users', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to create user');
    return res.json();
  },

  async updateUser(
    userId: number,
    payload: Partial<User>,
    tenantId: number,
    actor: string
  ): Promise<{ user: User; technician?: Technician }> {
    const res = await fetch(`/api/v1/users/${userId}`, {
      method: 'PUT',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to update user');
    return res.json();
  },

  async deleteUser(userId: number, tenantId: number, actor: string): Promise<{ deleted: number }> {
    const res = await fetch(`/api/v1/users/${userId}`, {
      method: 'DELETE',
      headers: buildHeaders(tenantId, actor)
    });
    if (!res.ok) throw new Error('Failed to delete user');
    return res.json();
  },

  async updateTechnician(
    techId: number,
    payload: Partial<Technician>,
    tenantId: number,
    actor: string
  ): Promise<Technician> {
    const res = await fetch(`/api/v1/technicians/${techId}`, {
      method: 'PUT',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to update technician');
    return res.json();
  },

  // Customers & Sites
  async createCustomerAndSite(
    payload: {
      tenantId: number;
      companyName: string;
      contactName: string;
      phone: string;
      email: string;
      siteName: string;
      address: string;
      city: string;
      accessNotes: string;
    },
    tenantId: number,
    actor: string
  ): Promise<{ customer: Customer; site: Site }> {
    const res = await fetch('/api/v1/customers', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to create customer and site');
    return res.json();
  },

  // Work Orders & Dispatch
  async createWorkOrder(
    payload: any,
    tenantId: number,
    actor: string
  ): Promise<{ workOrder: WorkOrder; assignment?: Assignment }> {
    const res = await fetch('/api/v1/work-orders', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to create work order');
    return res.json();
  },

  async authorizeCustomerWorkOrders(
    workOrderIds: number[],
    decision: 'AUTHORIZED' | 'DECLINED',
    tenantId: number,
    actor: string
  ): Promise<{ workOrders: WorkOrder[]; auditLog: AuditLog }> {
    const res = await fetch('/api/v1/work-orders/authorize', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify({ workOrderIds, decision })
    });
    if (!res.ok) throw new Error('Failed to authorize customer work orders');
    return res.json();
  },

  async bulkUploadAttachments(
    payload: { workOrderIds: number[]; fileName: string; fileType: string; sizeKb: number },
    tenantId: number,
    actor: string
  ): Promise<{ workOrders: WorkOrder[]; auditLog: AuditLog }> {
    const res = await fetch('/api/v1/work-orders/bulk-attachments', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to upload attachments');
    return res.json();
  },

  async updateWorkOrder(
    id: number,
    payload: Partial<WorkOrder>,
    tenantId: number,
    actor: string
  ): Promise<{ workOrder: WorkOrder; assignments: Assignment[] }> {
    const res = await fetch(`/api/v1/work-orders/${id}`, {
      method: 'PUT',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to update work order');
    return res.json();
  },

  async transitionWorkOrderStatus(
    id: number,
    payload: { status: string; reason?: string; technicianId?: number },
    tenantId: number,
    actor: string
  ): Promise<{
    workOrder: WorkOrder;
    assignments: Assignment[];
    technicians: Technician[];
    auditLog: AuditLog;
  }> {
    const res = await fetch(`/api/v1/work-orders/${id}/status`, {
      method: 'PATCH',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to transition work order status');
    return res.json();
  },

  async submitChecklist(
    id: number,
    payload: any,
    tenantId: number,
    actor: string
  ): Promise<{
    workOrder: WorkOrder;
    assignments: Assignment[];
    technicians: Technician[];
    auditLog: AuditLog;
  }> {
    const res = await fetch(`/api/v1/work-orders/${id}/checklist`, {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to submit checklist');
    return res.json();
  },

  async deleteWorkOrder(id: number, tenantId: number, actor: string): Promise<{ deleted: number }> {
    const res = await fetch(`/api/v1/work-orders/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(tenantId, actor)
    });
    if (!res.ok) throw new Error('Failed to delete work order');
    return res.json();
  },

  async scheduleDispatch(
    payload: {
      tenantId: number;
      workOrderId: number;
      technicianId: number;
      startHour: number;
      durationHours: number;
      forceSlot?: boolean;
    },
    tenantId: number,
    actor: string
  ): Promise<{
    status: string;
    assignment: Assignment;
    workOrder: WorkOrder;
    technician: Technician;
    auditLog: AuditLog;
  }> {
    const res = await fetch('/api/v1/dispatch/schedule', {
      method: 'POST',
      headers: buildHeaders(tenantId, actor),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Scheduling conflict');
    }
    return res.json();
  }
};
