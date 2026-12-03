import React, { useState } from 'react';
import {
  RoleDefinition,
  ScreenKey,
  ScreenPermission,
  User,
  Tenant
} from '../types/fsm';
import {
  ShieldCheck,
  Plus,
  Check,
  Trash2,
  UserCheck,
  Lock,
  Sparkles,
  Save,
  CheckSquare,
  Square
} from 'lucide-react';

interface RolesAndPrivilegesViewProps {
  roles: RoleDefinition[];
  users: User[];
  tenants: Tenant[];
  screenCatalog: { key: ScreenKey; name: string; description: string }[];
  canAdd: boolean;
  canEdit: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onCreateRole: (payload: Partial<RoleDefinition>) => Promise<RoleDefinition>;
  onUpdateRole: (roleId: string, payload: Partial<RoleDefinition>) => Promise<RoleDefinition>;
  onDeleteRole: (roleId: string) => Promise<void>;
  onUpdateUserRole: (userId: number, roleId: string, tenantId: number) => Promise<void>;
}

export const RolesAndPrivilegesView: React.FC<RolesAndPrivilegesViewProps> = ({
  roles,
  users,
  tenants,
  screenCatalog,
  canAdd,
  canEdit,
  canUpdate,
  canDelete,
  onCreateRole,
  onUpdateRole,
  onDeleteRole,
  onUpdateUserRole
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState<string>(roles[0]?.id || 'ROLE_SUPER_ADMIN');
  const [isCreatingRole, setIsCreatingRole] = useState<boolean>(false);
  const [newRoleName, setNewRoleName] = useState<string>('');
  const [newRoleCode, setNewRoleCode] = useState<string>('');
  const [newRoleDesc, setNewRoleDesc] = useState<string>('');
  const [newRoleSuperAdmin, setNewRoleSuperAdmin] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const selectedRole = roles.find(r => r.id === selectedRoleId) || roles[0];

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleTogglePermission = async (
    screenKey: ScreenKey,
    field: 'view' | 'add' | 'edit' | 'update' | 'delete'
  ) => {
    if (!selectedRole || (!canEdit && !canUpdate)) return;

    const currentScreenPerm = selectedRole.permissions[screenKey] || {
      screenKey,
      screenName: screenKey,
      description: '',
      view: false,
      add: false,
      edit: false,
      update: false,
      delete: false
    };

    const nextValue = !currentScreenPerm[field];
    const updatedScreenPerm: ScreenPermission = {
      ...currentScreenPerm,
      [field]: nextValue
    };

    // If enabling add/edit/update/delete, automatically ensure 'view' is true so menu loads
    if (field !== 'view' && nextValue) {
      updatedScreenPerm.view = true;
    }
    // If disabling 'view', disable all action privileges on that screen
    if (field === 'view' && !nextValue) {
      updatedScreenPerm.add = false;
      updatedScreenPerm.edit = false;
      updatedScreenPerm.update = false;
      updatedScreenPerm.delete = false;
    }

    const updatedPermissions = {
      ...selectedRole.permissions,
      [screenKey]: updatedScreenPerm
    };

    setIsSaving(true);
    try {
      await onUpdateRole(selectedRole.id, { permissions: updatedPermissions });
      showToast(`Saved "${updatedScreenPerm.screenName}" (${field.toUpperCase()}) for ${selectedRole.name}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRowAllToggle = async (screenKey: ScreenKey, grantAll: boolean) => {
    if (!selectedRole || (!canEdit && !canUpdate)) return;
    const currentScreenPerm = selectedRole.permissions[screenKey];
    const updatedPermissions = {
      ...selectedRole.permissions,
      [screenKey]: {
        ...currentScreenPerm,
        view: grantAll,
        add: grantAll,
        edit: grantAll,
        update: grantAll,
        delete: grantAll
      }
    };
    setIsSaving(true);
    try {
      await onUpdateRole(selectedRole.id, { permissions: updatedPermissions });
      showToast(`${grantAll ? 'Granted full access' : 'Revoked access'} on ${currentScreenPerm.screenName}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateNewRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    // Default matrix: view-only on Command Center, Work Orders, and Mobile
    const defaultPerms = {} as Record<ScreenKey, ScreenPermission>;
    for (const item of screenCatalog) {
      const isBasic = ['COMMAND_CENTER', 'WORK_ORDERS', 'TECHNICIAN_MOBILE'].includes(item.key);
      defaultPerms[item.key] = {
        screenKey: item.key,
        screenName: item.name,
        description: item.description,
        view: isBasic || newRoleSuperAdmin,
        add: newRoleSuperAdmin,
        edit: newRoleSuperAdmin,
        update: isBasic || newRoleSuperAdmin,
        delete: newRoleSuperAdmin
      };
    }

    const created = await onCreateRole({
      name: newRoleName.trim(),
      code: (newRoleCode.trim() || newRoleName.trim()).toUpperCase().replace(/[^A-Z0-9_]/g, '_'),
      description: newRoleDesc.trim() || 'Custom role with screen-level privileges',
      isSuperAdmin: newRoleSuperAdmin,
      permissions: defaultPerms
    });

    setNewRoleName('');
    setNewRoleCode('');
    setNewRoleDesc('');
    setNewRoleSuperAdmin(false);
    setIsCreatingRole(false);
    setSelectedRoleId(created.id);
    showToast(`Created role "${created.name}"! Configure its screen privileges below.`);
  };

  return (
    <div className="space-y-6">
      {statusMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 border border-slate-700 text-xs font-semibold">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Identity & Access Control / Dynamic Screen Privilege Matrix
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Roles & Granular Screen Privileges
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure View, Add, Edit, Update, and Delete permissions per screen. Navigation menus and action buttons adapt automatically in real time.
          </p>
        </div>

        {canAdd && (
          <button
            onClick={() => setIsCreatingRole(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Create Custom Role</span>
          </button>
        )}
      </div>

      {/* Create Role Modal / Panel */}
      {isCreatingRole && (
        <form
          onSubmit={handleCreateNewRole}
          className="bg-white rounded-xl border border-blue-200 p-5 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              <h3 className="text-sm font-bold text-slate-900">Create New Role Definition</h3>
            </div>
            <button
              type="button"
              onClick={() => setIsCreatingRole(false)}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Role Display Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Regional Store Supervisor"
                value={newRoleName}
                onChange={e => setNewRoleName(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Role Code</label>
              <input
                type="text"
                placeholder="e.g. REGIONAL_SUPERVISOR"
                value={newRoleCode}
                onChange={e => setNewRoleCode(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Description</label>
              <input
                type="text"
                placeholder="Responsibilities and access scope..."
                value={newRoleDesc}
                onChange={e => setNewRoleDesc(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs text-slate-700 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={newRoleSuperAdmin}
                onChange={e => setNewRoleSuperAdmin(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              <span>Grant Cross-Tenant Super Admin Authority</span>
            </label>

            <button
              type="submit"
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
            >
              Save & Configure Matrix
            </button>
          </div>
        </form>
      )}

      {/* Main Layout: Role Selector List (Left 1 col) + Permission Matrix Table (Right 3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Roles List */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-slate-700 px-1">
            Available Roles ({roles.length})
          </div>
          {roles.map(role => {
            const isSelected = role.id === selectedRole?.id;
            const assignedCount = users.filter(u => u.roleId === role.id).length;
            const enabledViews = Object.values(role.permissions).filter(p => p.view).length;

            return (
              <div
                key={role.id}
                onClick={() => setSelectedRoleId(role.id)}
                className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/70 shadow-sm ring-1 ring-blue-500'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900">{role.name}</span>
                  {role.isSuperAdmin && (
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">
                      GLOBAL
                    </span>
                  )}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-2">{role.code}</div>
                <p className="text-[11px] text-slate-600 line-clamp-2 mb-2.5">
                  {role.description}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  <span>{enabledViews} / {screenCatalog.length} Screens</span>
                  <span className="font-semibold text-slate-700">{assignedCount} Users</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Granular Screen Privilege Matrix */}
        <div className="lg:col-span-3 space-y-6">
          {selectedRole && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {selectedRole.name} — Screen Access Matrix
                    </h2>
                    <span className="font-mono text-[11px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {selectedRole.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedRole.description}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isSaving && (
                    <span className="text-xs text-blue-600 font-mono">Syncing API...</span>
                  )}
                  {!selectedRole.isSystem && canDelete && (
                    <button
                      onClick={() => onDeleteRole(selectedRole.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-semibold border border-red-200 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Role</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Module / Screen Name</th>
                      <th className="py-3 px-3 text-center">View (Menu)</th>
                      <th className="py-3 px-3 text-center">Add (Create)</th>
                      <th className="py-3 px-3 text-center">Edit</th>
                      <th className="py-3 px-3 text-center">Update (Status)</th>
                      <th className="py-3 px-3 text-center">Delete</th>
                      <th className="py-3 px-4 text-right">Quick Toggle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {screenCatalog.map(screen => {
                      const perm = selectedRole.permissions[screen.key] || {
                        screenKey: screen.key,
                        screenName: screen.name,
                        description: screen.description,
                        view: false,
                        add: false,
                        edit: false,
                        update: false,
                        delete: false
                      };
                      const allGranted =
                        perm.view && perm.add && perm.edit && perm.update && perm.delete;

                      return (
                        <tr key={screen.key} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">{screen.name}</div>
                            <div className="text-[11px] text-slate-500">{screen.description}</div>
                          </td>

                          {(
                            [
                              ['view', perm.view],
                              ['add', perm.add],
                              ['edit', perm.edit],
                              ['update', perm.update],
                              ['delete', perm.delete]
                            ] as const
                          ).map(([field, val]) => (
                            <td key={field} className="py-3 px-3 text-center">
                              <button
                                type="button"
                                disabled={!canEdit && !canUpdate}
                                onClick={() => handleTogglePermission(screen.key, field)}
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-md transition-colors cursor-pointer ${
                                  val
                                    ? 'bg-blue-600 text-white shadow-2xs'
                                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                }`}
                                title={`Toggle ${field.toUpperCase()} on ${screen.name}`}
                              >
                                {val ? (
                                  <CheckSquare className="w-4 h-4" />
                                ) : (
                                  <Square className="w-4 h-4" />
                                )}
                              </button>
                            </td>
                          ))}

                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              disabled={!canEdit && !canUpdate}
                              onClick={() => handleRowAllToggle(screen.key, !allGranted)}
                              className="text-[11px] font-semibold text-blue-700 hover:text-blue-900 underline cursor-pointer"
                            >
                              {allGranted ? 'Revoke All' : 'Grant All'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* User Role Assignment Matrix */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Assign Roles to Users (Store Admins, Dispatchers & Technicians)
                </h3>
                <p className="text-xs text-slate-500">
                  Reassign any user's role or tenant below. Switching to that user in the top Multi-Login bar immediately loads their updated menu and privileges.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">User Name & Email</th>
                    <th className="py-3 px-4">Assigned Tenant / Company</th>
                    <th className="py-3 px-4">Assigned Role</th>
                    <th className="py-3 px-4">Effective Menu Screens</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map(u => {
                    const userRoleObj = roles.find(r => r.id === u.roleId);
                    const visibleScreenCount = userRoleObj
                      ? Object.values(userRoleObj.permissions).filter(p => p.view).length
                      : 0;

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{u.name}</div>
                          <div className="font-mono text-[11px] text-slate-500">{u.email}</div>
                        </td>

                        <td className="py-3 px-4">
                          <select
                            value={u.tenantId}
                            disabled={!canUpdate && !canEdit}
                            onChange={async e => {
                              const newTenantId = Number(e.target.value);
                              await onUpdateUserRole(u.id, u.roleId, newTenantId);
                              showToast(`Moved ${u.name} to tenant ID ${newTenantId}`);
                            }}
                            className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 cursor-pointer"
                          >
                            {tenants.map(t => (
                              <option key={t.id} value={t.id}>
                                {t.name} (ID: {t.id})
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-3 px-4">
                          <select
                            value={u.roleId}
                            disabled={!canUpdate && !canEdit}
                            onChange={async e => {
                              const newRoleId = e.target.value;
                              await onUpdateUserRole(u.id, newRoleId, u.tenantId);
                              showToast(`Assigned role "${roles.find(r => r.id === newRoleId)?.name}" to ${u.name}`);
                            }}
                            className="bg-blue-50/60 border border-blue-300 rounded-lg px-2.5 py-1.5 font-semibold text-blue-900 cursor-pointer"
                          >
                            {roles.map(r => (
                              <option key={r.id} value={r.id}>
                                {r.name} ({r.code})
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-3 px-4 font-mono text-slate-600">
                          {visibleScreenCount} / {screenCatalog.length} screens enabled
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
