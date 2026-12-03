import React, { useState } from 'react';
import {
  Tenant,
  User,
  Technician,
  RoleDefinition,
  Customer,
  Site,
  WorkOrder
} from '../types/fsm';
import {
  Building2,
  Plus,
  Users,
  Wrench,
  MapPin,
  Star,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Edit3,
  Phone,
  Mail,
  Truck
} from 'lucide-react';

// ============================================================================
// 1. TENANTS & COMPANIES VIEW (Super Admin Control Plane)
// ============================================================================
interface TenantsAndCompaniesViewProps {
  tenants: Tenant[];
  users: User[];
  technicians: Technician[];
  workOrders: WorkOrder[];
  currentTenantId: number;
  canAdd: boolean;
  canEdit: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onSelectTenant: (id: number) => void;
  onCreateTenant: (payload: {
    name: string;
    code?: string;
    industry: string;
    plan: 'ENTERPRISE' | 'PRO' | 'STARTER';
    maxTechnicians: number;
    contactEmail: string;
    city: string;
    adminName?: string;
    adminEmail?: string;
  }) => Promise<void>;
  onUpdateTenant: (id: number, payload: Partial<Tenant>) => Promise<void>;
  onDeleteTenant: (id: number) => Promise<void>;
}

export const TenantsAndCompaniesView: React.FC<TenantsAndCompaniesViewProps> = ({
  tenants,
  users,
  technicians,
  workOrders,
  currentTenantId,
  canAdd,
  canEdit,
  canUpdate,
  canDelete,
  onSelectTenant,
  onCreateTenant,
  onUpdateTenant,
  onDeleteTenant
}) => {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [industry, setIndustry] = useState('Commercial HVAC & Facilities');
  const [plan, setPlan] = useState<'ENTERPRISE' | 'PRO' | 'STARTER'>('ENTERPRISE');
  const [maxTechnicians, setMaxTechnicians] = useState(75);
  const [city, setCity] = useState('Chicago, IL');
  const [contactEmail, setContactEmail] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreateTenant({
      name: name.trim(),
      code: code.trim() || undefined,
      industry,
      plan,
      maxTechnicians,
      city,
      contactEmail: contactEmail || `ops@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      adminName: adminName.trim() || undefined,
      adminEmail: adminEmail.trim() || undefined
    });
    notify(`Provisioned new tenant "${name}"${adminName ? ` and Store Admin "${adminName}"` : ''}!`);
    setName('');
    setCode('');
    setContactEmail('');
    setAdminName('');
    setAdminEmail('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-slate-700 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Super Admin Control Plane / Multi-Tenant SQL Server RLS Provisioning
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Tenants & Subscriber Companies ({tenants.length})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Provision new subscriber companies, assign initial Store Admins, and enforce row-level security isolation across tenants.
          </p>
        </div>

        {canAdd && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Provision Tenant / Company</span>
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-blue-200 p-5 shadow-md space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-700" />
              <span>Provision New Tenant Company & Optional Store Admin</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-slate-500 hover:text-slate-800 font-semibold"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Company Name *</label>
              <input
                type="text"
                required
                placeholder="e.g.Zenith Smart Home & Solar"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Tenant Code</label>
              <input
                type="text"
                placeholder="e.g. ZENITH-SOLAR"
                value={code}
                onChange={e => setCode(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Industry Vertical</label>
              <input
                type="text"
                value={industry}
                onChange={e => setIndustry(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Subscription Tier</label>
              <select
                value={plan}
                onChange={e => setPlan(e.target.value as any)}
                className="w-full p-2 rounded-lg border border-slate-300 font-semibold"
              >
                <option value="ENTERPRISE">ENTERPRISE (Unlimited SLA + RLS)</option>
                <option value="PRO">PRO (Mid-Market Fleet)</option>
                <option value="STARTER">STARTER (Regional Team)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">HQ City & State</label>
              <input
                type="text"
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Max Technician Seats</label>
              <input
                type="number"
                value={maxTechnicians}
                onChange={e => setMaxTechnicians(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Initial Store / Company Admin Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Michael Scott"
                value={adminName}
                onChange={e => setAdminName(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Initial Store Admin Login Email (Optional)
              </label>
              <input
                type="email"
                placeholder="e.g. michael.admin@zenithsolar.com"
                value={adminEmail}
                onChange={e => setAdminEmail(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold shadow-xs cursor-pointer"
            >
              Provision Tenant & Seed Default Site
            </button>
          </div>
        </form>
      )}

      {/* Tenants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {tenants.map(t => {
          const tUsers = users.filter(u => u.tenantId === t.id);
          const tTechs = technicians.filter(tech => tech.tenantId === t.id);
          const tOrders = workOrders.filter(w => w.tenantId === t.id);
          const isCurrent = t.id === currentTenantId;

          return (
            <div
              key={t.id}
              className={`bg-white rounded-xl border p-5 shadow-sm flex flex-col justify-between transition-all ${
                isCurrent ? 'border-blue-600 ring-1 ring-blue-500' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                    ID: {t.id} · {t.code}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      t.status === 'ACTIVE'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {t.plan} · {t.status}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">{t.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t.industry} · {t.city}
                </p>

                <div className="grid grid-cols-3 gap-2 my-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  <div>
                    <div className="text-lg font-extrabold text-slate-900 font-mono">
                      {tUsers.length}
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold">Users/Admins</div>
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-blue-700 font-mono">
                      {tTechs.length}/{t.maxTechnicians}
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold">Technicians</div>
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-emerald-700 font-mono">
                      {tOrders.length}
                    </div>
                    <div className="text-[10px] text-slate-500 font-semibold">Work Orders</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                <button
                  onClick={() => {
                    onSelectTenant(t.id);
                    notify(`Switched active RLS workspace to ${t.name}`);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                    isCurrent
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  {isCurrent ? 'Active Workspace' : 'Switch Workspace'}
                </button>

                <div className="flex items-center gap-1.5">
                  {(canUpdate || canEdit) && (
                    <button
                      onClick={() =>
                        onUpdateTenant(t.id, {
                          status: t.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                    >
                      {t.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </button>
                  )}

                  {canDelete && tenants.length > 1 && (
                    <button
                      onClick={() => onDeleteTenant(t.id)}
                      className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                      title="Delete Tenant"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 2. WORKFORCE: STORE ADMINS, DISPATCHERS & FIELD TECHNICIANS VIEW
// ============================================================================
interface WorkforceAndTechniciansViewProps {
  users: User[];
  technicians: Technician[];
  roles: RoleDefinition[];
  tenants: Tenant[];
  currentTenantId: number;
  isSuperAdmin: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onCreateUser: (payload: {
    tenantId: number;
    name: string;
    email: string;
    phone: string;
    roleId: string;
    createTechnicianProfile?: boolean;
    territory?: string;
    skills?: string;
    hourlyRate?: number;
    vehicleInfo?: string;
  }) => Promise<void>;
  onUpdateUserRole: (userId: number, roleId: string, tenantId: number) => Promise<void>;
  onDeleteUser: (userId: number) => Promise<void>;
  onUpdateTechnician: (techId: number, payload: Partial<Technician>) => Promise<void>;
  onLoginAsUser: (user: User) => void;
}

export const WorkforceAndTechniciansView: React.FC<WorkforceAndTechniciansViewProps> = ({
  users,
  technicians,
  roles,
  tenants,
  currentTenantId,
  isSuperAdmin,
  canAdd,
  canEdit,
  canUpdate,
  canDelete,
  onCreateUser,
  onUpdateUserRole,
  onDeleteUser,
  onUpdateTechnician,
  onLoginAsUser
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+1-415-555-0188');
  const [selectedTenantId, setSelectedTenantId] = useState<number>(currentTenantId);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('ROLE_TECHNICIAN');
  const [territory, setTerritory] = useState('Silicon Valley / North Bay');
  const [skills, setSkills] = useState('Commercial Chiller, VRF Systems, Electrical Diagnostics');
  const [hourlyRate, setHourlyRate] = useState(135);
  const [vehicleInfo, setVehicleInfo] = useState('Ford Transit Service Van #18');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const selectedRoleObj = roles.find(r => r.id === selectedRoleId);
  const isTechRole = Boolean(selectedRoleObj?.code.includes('TECH'));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    await onCreateUser({
      tenantId: isSuperAdmin ? selectedTenantId : currentTenantId,
      name: name.trim(),
      email: email.trim(),
      phone,
      roleId: selectedRoleId,
      createTechnicianProfile: isTechRole,
      territory: isTechRole ? territory : undefined,
      skills: isTechRole ? skills : undefined,
      hourlyRate: isTechRole ? hourlyRate : undefined,
      vehicleInfo: isTechRole ? vehicleInfo : undefined
    });

    notify(`Created ${selectedRoleObj?.name || 'User'} "${name}"! Available in Multi-Login switcher.`);
    setName('');
    setEmail('');
    setShowAddModal(false);
  };

  const visibleUsers = isSuperAdmin
    ? users.filter(u => u.tenantId === currentTenantId || u.roleId === 'ROLE_SUPER_ADMIN')
    : users.filter(u => u.tenantId === currentTenantId);

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-slate-700 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Workforce Administration / Store Admins, Dispatchers & Certified Field Technicians
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Admins, Users & Field Technicians
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Onboard Store Admins, Dispatchers, and Field Service Technicians. Click "Switch Login" on any row to test their exact role and menu access.
          </p>
        </div>

        {canAdd && (
          <button
            onClick={() => {
              setSelectedTenantId(currentTenantId);
              setShowAddModal(!showAddModal);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Admin / Technician / User</span>
          </button>
        )}
      </div>

      {/* Add User / Store Admin / Technician Form */}
      {showAddModal && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-xl border border-blue-200 p-5 shadow-md space-y-4 text-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Onboard New Store Admin, Dispatcher, or Field Service Technician
            </h3>
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="text-slate-500 hover:text-slate-800 font-semibold"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Priya Sharma"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Login Email *</label>
              <input
                type="email"
                required
                placeholder="e.g. priya.s@alphahvac.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Assign Role *</label>
              <select
                value={selectedRoleId}
                onChange={e => setSelectedRoleId(e.target.value)}
                className="w-full p-2 rounded-lg border border-blue-300 bg-blue-50/50 font-semibold text-blue-900"
              >
                {roles.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Tenant / Company</label>
              <select
                disabled={!isSuperAdmin}
                value={selectedTenantId}
                onChange={e => setSelectedTenantId(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-slate-300 font-medium"
              >
                {tenants.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} (ID: {t.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isTechRole && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-bold mb-1">
                  Certified Technical Skills (Comma Separated)
                </label>
                <input
                  type="text"
                  value={skills}
                  onChange={e => setSkills(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Service Territory</label>
                <input
                  type="text"
                  value={territory}
                  onChange={e => setTerritory(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Service Vehicle</label>
                <input
                  type="text"
                  value={vehicleInfo}
                  onChange={e => setVehicleInfo(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold shadow-xs cursor-pointer"
            >
              Create Account & Enable Login
            </button>
          </div>
        </form>
      )}

      {/* Field Service Technicians Fleet Cards */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Active Field Service Technicians ({technicians.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {technicians.map(tech => {
            const linkedUser = users.find(u => u.id === tech.userId || u.technicianId === tech.id);
            return (
              <div
                key={tech.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      {tech.code}
                    </span>
                    <select
                      disabled={!canUpdate && !canEdit}
                      value={tech.status}
                      onChange={async e => {
                        await onUpdateTechnician(tech.id, { status: e.target.value as any });
                        notify(`Updated ${tech.displayName} status to ${e.target.value}`);
                      }}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border cursor-pointer ${
                        tech.status === 'AVAILABLE'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : tech.status === 'ON_SITE' || tech.status === 'EN_ROUTE'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <option value="AVAILABLE">AVAILABLE</option>
                      <option value="EN_ROUTE">EN_ROUTE</option>
                      <option value="ON_SITE">ON_SITE</option>
                      <option value="OFF_DUTY">OFF_DUTY</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">{tech.displayName}</h3>
                    <span className="flex items-center gap-0.5 text-xs font-bold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {tech.ratingAverage} ({tech.completedJobsCount} jobs)
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 mt-0.5">
                    {tech.territory} · {tech.vehicleInfo}
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {tech.skills.map((sk, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-600">
                    Load: {tech.currentWorkloadHours}h / {tech.maxDailyHours}h
                  </span>
                  {linkedUser && (
                    <button
                      onClick={() => onLoginAsUser(linkedUser)}
                      className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold border border-indigo-200 cursor-pointer"
                    >
                      Test Technician Login →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Directory of All Portal Users & Store Admins */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/60">
          <h2 className="text-sm font-bold text-slate-900">
            Portal User Accounts & Role Assignments ({visibleUsers.length})
          </h2>
          <p className="text-xs text-slate-500">
            Change any user's role dynamically or click "Switch Login" to immediately test their role permissions and menu visibility.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">User Name</th>
                <th className="py-3 px-4">Email & Phone</th>
                <th className="py-3 px-4">Tenant</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-4 text-right">Multi-Login & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleUsers.map(u => {
                const tName = tenants.find(t => t.id === u.tenantId)?.name || `Tenant ${u.tenantId}`;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{u.name}</td>
                    <td className="py-3 px-4">
                      <div className="font-mono text-slate-700">{u.email}</div>
                      <div className="text-[11px] text-slate-400">{u.phone}</div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700">{tName}</td>
                    <td className="py-3 px-4">
                      <select
                        disabled={!canUpdate && !canEdit}
                        value={u.roleId}
                        onChange={async e => {
                          await onUpdateUserRole(u.id, e.target.value, u.tenantId);
                          notify(`Updated ${u.name}'s role!`);
                        }}
                        className="bg-blue-50/60 border border-blue-300 rounded-lg px-2.5 py-1 font-semibold text-blue-900 cursor-pointer"
                      >
                        {roles.map(r => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        onClick={() => onLoginAsUser(u)}
                        className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold cursor-pointer"
                      >
                        Switch Login
                      </button>
                      {canDelete && u.roleId !== 'ROLE_SUPER_ADMIN' && (
                        <button
                          onClick={async () => {
                            await onDeleteUser(u.id);
                            notify(`Deleted user ${u.name}`);
                          }}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. CUSTOMERS & SERVICE SITES VIEW
// ============================================================================
interface CustomersAndSitesViewProps {
  customers: Customer[];
  sites: Site[];
  currentTenantId: number;
  canAdd: boolean;
  onCreateCustomerAndSite: (payload: {
    tenantId: number;
    companyName: string;
    contactName: string;
    phone: string;
    email: string;
    siteName: string;
    address: string;
    city: string;
    accessNotes: string;
  }) => Promise<void>;
}

export const CustomersAndSitesView: React.FC<CustomersAndSitesViewProps> = ({
  customers,
  sites,
  currentTenantId,
  canAdd,
  onCreateCustomerAndSite
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('+1-415-555-0190');
  const [email, setEmail] = useState('');
  const [siteName, setSiteName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('San Jose, CA');
  const [accessNotes, setAccessNotes] = useState('Check in with facility security desk.');
  const [toast, setToast] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;
    await onCreateCustomerAndSite({
      tenantId: currentTenantId,
      companyName: companyName.trim(),
      contactName: contactName.trim() || 'Operations Director',
      phone,
      email: email.trim() || 'facilities@client.org',
      siteName: siteName.trim() || `${companyName.trim()} Primary Campus`,
      address: address.trim() || '400 Innovation Way',
      city,
      accessNotes
    });
    setToast(`Added customer "${companyName}" and service facility!`);
    setTimeout(() => setToast(null), 3500);
    setCompanyName('');
    setContactName('');
    setSiteName('');
    setAddress('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-slate-700 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Master Data / Customer Accounts & Geo-Tagged Service Locations
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Customers & Service Sites ({customers.length})
          </h1>
        </div>

        {canAdd && (
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Customer & Site</span>
          </button>
        )}
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-xl border border-blue-200 p-5 shadow-md space-y-4 text-xs"
        >
          <h3 className="text-sm font-bold text-slate-900">New Customer Account & Primary Facility</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Customer Company Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Quantum Semiconductor Corp"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Primary Contact Name</label>
              <input
                type="text"
                placeholder="e.g. Dr. Evelyn Vance"
                value={contactName}
                onChange={e => setContactName(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Contact Phone</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Facility / Site Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Quantum Fab 4 Cleanroom"
                value={siteName}
                onChange={e => setSiteName(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Street Address</label>
              <input
                type="text"
                placeholder="e.g. 900 Tasman Dr"
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">City & State</label>
              <input
                type="text"
                value={city}
                onChange={e => setCity(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold cursor-pointer"
            >
              Save Customer & Site
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {customers.map(c => {
          const customerSites = sites.filter(s => s.customerId === c.id);
          return (
            <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                  {c.code}
                </span>
                <span className="text-xs text-slate-500 font-mono">{c.phone}</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{c.companyName}</h3>
                <p className="text-xs text-slate-500">
                  Contact: {c.contactName} · {c.email}
                </p>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-100">
                {customerSites.map(s => (
                  <div key={s.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                    <div className="font-bold text-slate-800 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" />
                      <span>{s.siteName}</span>
                    </div>
                    <div className="text-slate-600 text-[11px] mt-0.5">
                      {s.address}, {s.city}
                    </div>
                    <div className="text-[10px] text-slate-400 italic mt-0.5">{s.accessNotes}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
