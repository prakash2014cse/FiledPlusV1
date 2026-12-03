import React, { useState, useEffect } from 'react';
import {
  RoleDefinition,
  ScreenKey,
  ScreenPermission,
  FeaturePermission,
  FeatureCatalogItem,
  User,
  Tenant
} from '../types/fsm';
import {
  VIDEO_FEATURE_CATALOG,
  buildFeaturePermissionsForRole
} from '../data/mockData';
import {
  ShieldCheck,
  Plus,
  Check,
  Trash2,
  CheckSquare,
  Square,
  Search,
  Copy,
  Layers,
  Users,
  ExternalLink,
  Edit3
} from 'lucide-react';

interface RolesAndPrivilegesViewProps {
  roles: RoleDefinition[];
  users: User[];
  tenants: Tenant[];
  screenCatalog: { key: ScreenKey; name: string; description: string }[];
  initialSubTab?: 'FEATURE_PRIVILEGES' | 'ROLES_MASTER' | 'USER_ASSIGNMENTS';
  canAdd: boolean;
  canEdit: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onCreateRole: (payload: Partial<RoleDefinition>) => Promise<RoleDefinition>;
  onUpdateRole: (roleId: string, payload: Partial<RoleDefinition>) => Promise<RoleDefinition>;
  onDeleteRole: (roleId: string) => Promise<void>;
  onUpdateUserRole: (userId: number, roleId: string, tenantId: number) => Promise<void>;
  onNavigateToFeature?: (feature: FeatureCatalogItem) => void;
}

const MODULE_FILTERS: {
  key: 'ALL' | FeatureCatalogItem['moduleKey'];
  label: string;
}[] = [
  { key: 'ALL', label: 'All 12 Modules (92 Features)' },
  { key: 'HOME', label: '1. Home (2)' },
  { key: 'CUSTOMER', label: '2. Customer (3)' },
  { key: 'QUOTE', label: '3. Quote (2)' },
  { key: 'WORK_ORDER', label: '4. Work Order (8)' },
  { key: 'PM', label: '5. PM (5)' },
  { key: 'DISPATCH', label: '6. Dispatch (10)' },
  { key: 'TECHNICIAN', label: '7. Technician (7)' },
  { key: 'LIVE_MAP', label: '8. Live Map (4)' },
  { key: 'INVENTORY', label: '9. Inventory (9)' },
  { key: 'PROJECT', label: '10. Project (2)' },
  { key: 'FSM_ASSIST', label: '11. Assist, IoT & Mobile (4)' },
  { key: 'ADMINISTRATION', label: '12. Administration (39)' }
];

const ADMIN_SUBGROUPS = [
  'ALL',
  'Users & Technicians',
  'Work Order',
  'Scheduling',
  'Email & SMS',
  'Inventory',
  'Setup'
];

export const RolesAndPrivilegesView: React.FC<RolesAndPrivilegesViewProps> = ({
  roles,
  users,
  tenants,
  screenCatalog,
  initialSubTab = 'FEATURE_PRIVILEGES',
  canAdd,
  canEdit,
  canUpdate,
  canDelete,
  onCreateRole,
  onUpdateRole,
  onDeleteRole,
  onUpdateUserRole,
  onNavigateToFeature
}) => {
  const [activeTab, setActiveTab] = useState<
    'FEATURE_PRIVILEGES' | 'ROLES_MASTER' | 'USER_ASSIGNMENTS'
  >(initialSubTab);

  useEffect(() => {
    setActiveTab(initialSubTab);
  }, [initialSubTab]);

  const [selectedRoleId, setSelectedRoleId] = useState<string>(
    roles[0]?.id || 'ROLE_SUPER_ADMIN'
  );
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<
    'ALL' | FeatureCatalogItem['moduleKey']
  >('ALL');
  const [selectedAdminSubGroup, setSelectedAdminSubGroup] = useState<string>('ALL');
  const [featureSearchQuery, setFeatureSearchQuery] = useState<string>('');

  const [isCreatingRole, setIsCreatingRole] = useState<boolean>(false);
  const [newRoleName, setNewRoleName] = useState<string>('');
  const [newRoleCode, setNewRoleCode] = useState<string>('');
  const [newRoleDesc, setNewRoleDesc] = useState<string>('');
  const [newRoleSuperAdmin, setNewRoleSuperAdmin] = useState<boolean>(false);
  const [cloneSourceRoleId, setCloneSourceRoleId] = useState<string>('ROLE_SUPER_ADMIN');

  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [editRoleName, setEditRoleName] = useState<string>('');
  const [editRoleDesc, setEditRoleDesc] = useState<string>('');

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const selectedRole = roles.find(r => r.id === selectedRoleId) || roles[0];

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  // Resolve complete 92-feature map for a role (hydrating defaults if missing)
  const getEffectiveFeatureMap = (role: RoleDefinition): Record<string, FeaturePermission> => {
    const fallbackType = role.isSuperAdmin
      ? 'SUPER_ADMIN'
      : role.code.includes('DISPATCH')
      ? 'DISPATCHER'
      : role.code.includes('TECH')
      ? 'TECHNICIAN'
      : role.code.includes('AUDIT')
      ? 'AUDITOR'
      : 'CUSTOM';

    const defaults = buildFeaturePermissionsForRole(fallbackType, role.permissions);
    if (!role.featurePermissions) {
      return defaults;
    }
    return {
      ...defaults,
      ...role.featurePermissions
    };
  };

  const selectedRoleFeatureMap = selectedRole
    ? getEffectiveFeatureMap(selectedRole)
    : ({} as Record<string, FeaturePermission>);

  // Filtered 92 features based on Module Pill, Admin Sub-Group Pill, and Search Query
  const filteredFeatures = VIDEO_FEATURE_CATALOG.filter(feat => {
    if (selectedModuleFilter !== 'ALL' && feat.moduleKey !== selectedModuleFilter) {
      return false;
    }
    if (
      selectedModuleFilter === 'ADMINISTRATION' &&
      selectedAdminSubGroup !== 'ALL' &&
      feat.subGroup !== selectedAdminSubGroup
    ) {
      return false;
    }
    if (featureSearchQuery.trim()) {
      const q = featureSearchQuery.trim().toLowerCase();
      return (
        feat.featureName.toLowerCase().includes(q) ||
        feat.moduleLabel.toLowerCase().includes(q) ||
        (feat.subGroup && feat.subGroup.toLowerCase().includes(q)) ||
        feat.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Synchronize parent 9-screen permissions whenever feature permissions change
  const syncParentScreenPermissions = (
    featureMap: Record<string, FeaturePermission>,
    currentScreenPerms: Record<ScreenKey, ScreenPermission>
  ): Record<ScreenKey, ScreenPermission> => {
    const nextScreenPerms = { ...currentScreenPerms };
    for (const scr of screenCatalog) {
      const childFeatures = VIDEO_FEATURE_CATALOG.filter(f => f.parentScreenKey === scr.key);
      if (childFeatures.length > 0) {
        const anyView = childFeatures.some(f => featureMap[f.featureKey]?.view);
        const anyAdd = childFeatures.some(f => featureMap[f.featureKey]?.add);
        const anyEdit = childFeatures.some(f => featureMap[f.featureKey]?.edit);
        const anyUpdate = childFeatures.some(f => featureMap[f.featureKey]?.update);
        const anyDelete = childFeatures.some(f => featureMap[f.featureKey]?.delete);

        nextScreenPerms[scr.key] = {
          ...(nextScreenPerms[scr.key] || {
            screenKey: scr.key,
            screenName: scr.name,
            description: scr.description
          }),
          view: anyView,
          add: anyAdd,
          edit: anyEdit,
          update: anyUpdate,
          delete: anyDelete
        };
      }
    }
    return nextScreenPerms;
  };

  // Toggle a single checkbox on one of the 92 features
  const handleToggleFeaturePermission = async (
    feat: FeatureCatalogItem,
    field: 'view' | 'add' | 'edit' | 'update' | 'delete' | 'exportApprove'
  ) => {
    if (!selectedRole || (!canEdit && !canUpdate)) return;

    const currentPerm = selectedRoleFeatureMap[feat.featureKey] || {
      featureKey: feat.featureKey,
      featureName: feat.featureName,
      moduleKey: feat.moduleKey,
      subGroup: feat.subGroup,
      view: false,
      add: false,
      edit: false,
      update: false,
      delete: false,
      exportApprove: false
    };

    const nextVal = !currentPerm[field];
    const updatedPerm: FeaturePermission = {
      ...currentPerm,
      [field]: nextVal
    };

    // Enabling any action automatically enables View so the submenu is visible
    if (field !== 'view' && nextVal) {
      updatedPerm.view = true;
    }
    // Disabling View revokes action flags on that feature
    if (field === 'view' && !nextVal) {
      updatedPerm.add = false;
      updatedPerm.edit = false;
      updatedPerm.update = false;
      updatedPerm.delete = false;
      updatedPerm.exportApprove = false;
    }

    const updatedFeatureMap = {
      ...selectedRoleFeatureMap,
      [feat.featureKey]: updatedPerm
    };
    const updatedScreenPerms = syncParentScreenPermissions(
      updatedFeatureMap,
      selectedRole.permissions
    );

    setIsSaving(true);
    try {
      await onUpdateRole(selectedRole.id, {
        featurePermissions: updatedFeatureMap,
        permissions: updatedScreenPerms
      });
      showToast(
        `Updated "${feat.featureName}" (${field.toUpperCase()}) for ${selectedRole.name}`
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle all 6 flags on a single feature row
  const handleToggleFeatureRowAll = async (feat: FeatureCatalogItem, grantAll: boolean) => {
    if (!selectedRole || (!canEdit && !canUpdate)) return;

    const updatedFeatureMap = {
      ...selectedRoleFeatureMap,
      [feat.featureKey]: {
        featureKey: feat.featureKey,
        featureName: feat.featureName,
        moduleKey: feat.moduleKey,
        subGroup: feat.subGroup,
        view: grantAll,
        add: grantAll,
        edit: grantAll,
        update: grantAll,
        delete: grantAll,
        exportApprove: grantAll
      }
    };
    const updatedScreenPerms = syncParentScreenPermissions(
      updatedFeatureMap,
      selectedRole.permissions
    );

    setIsSaving(true);
    try {
      await onUpdateRole(selectedRole.id, {
        featurePermissions: updatedFeatureMap,
        permissions: updatedScreenPerms
      });
      showToast(
        `${grantAll ? 'Granted full access' : 'Revoked access'} on "${feat.featureName}"`
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Bulk Grant / Revoke across currently filtered features (or all 92 features)
  const handleBulkToggleFeatures = async (
    targetFeatures: FeatureCatalogItem[],
    grantAll: boolean,
    label: string
  ) => {
    if (!selectedRole || (!canEdit && !canUpdate)) return;

    const updatedFeatureMap = { ...selectedRoleFeatureMap };
    for (const feat of targetFeatures) {
      updatedFeatureMap[feat.featureKey] = {
        featureKey: feat.featureKey,
        featureName: feat.featureName,
        moduleKey: feat.moduleKey,
        subGroup: feat.subGroup,
        view: grantAll,
        add: grantAll,
        edit: grantAll,
        update: grantAll,
        delete: grantAll,
        exportApprove: grantAll
      };
    }

    const updatedScreenPerms = syncParentScreenPermissions(
      updatedFeatureMap,
      selectedRole.permissions
    );

    setIsSaving(true);
    try {
      await onUpdateRole(selectedRole.id, {
        featurePermissions: updatedFeatureMap,
        permissions: updatedScreenPerms
      });
      showToast(
        `${grantAll ? 'Granted 100% access' : 'Revoked access'} across ${label} (${
          targetFeatures.length
        } features) for ${selectedRole.name}`
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Legacy 9-screen toggle (automatically cascades to child features of that screen)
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

    if (field !== 'view' && nextValue) {
      updatedScreenPerm.view = true;
    }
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

    // Also update child features belonging to this parent ScreenKey
    const updatedFeatureMap = { ...selectedRoleFeatureMap };
    for (const feat of VIDEO_FEATURE_CATALOG) {
      if (feat.parentScreenKey === screenKey) {
        const curr = updatedFeatureMap[feat.featureKey];
        updatedFeatureMap[feat.featureKey] = {
          ...curr,
          [field]: nextValue,
          view: field !== 'view' && nextValue ? true : field === 'view' ? nextValue : curr.view
        };
      }
    }

    setIsSaving(true);
    try {
      await onUpdateRole(selectedRole.id, {
        permissions: updatedPermissions,
        featurePermissions: updatedFeatureMap
      });
      showToast(
        `Saved "${updatedScreenPerm.screenName}" (${field.toUpperCase()}) for ${selectedRole.name}`
      );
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

    const updatedFeatureMap = { ...selectedRoleFeatureMap };
    for (const feat of VIDEO_FEATURE_CATALOG) {
      if (feat.parentScreenKey === screenKey) {
        updatedFeatureMap[feat.featureKey] = {
          featureKey: feat.featureKey,
          featureName: feat.featureName,
          moduleKey: feat.moduleKey,
          subGroup: feat.subGroup,
          view: grantAll,
          add: grantAll,
          edit: grantAll,
          update: grantAll,
          delete: grantAll,
          exportApprove: grantAll
        };
      }
    }

    setIsSaving(true);
    try {
      await onUpdateRole(selectedRole.id, {
        permissions: updatedPermissions,
        featurePermissions: updatedFeatureMap
      });
      showToast(
        `${grantAll ? 'Granted full access' : 'Revoked access'} on ${currentScreenPerm.screenName}`
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateNewRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    const sourceRole = roles.find(r => r.id === cloneSourceRoleId);
    const defaultPerms = {} as Record<ScreenKey, ScreenPermission>;
    for (const item of screenCatalog) {
      if (newRoleSuperAdmin) {
        defaultPerms[item.key] = {
          screenKey: item.key,
          screenName: item.name,
          description: item.description,
          view: true,
          add: true,
          edit: true,
          update: true,
          delete: true
        };
      } else if (sourceRole) {
        defaultPerms[item.key] = { ...sourceRole.permissions[item.key] };
      } else {
        const isBasic = ['COMMAND_CENTER', 'WORK_ORDERS', 'TECHNICIAN_MOBILE'].includes(item.key);
        defaultPerms[item.key] = {
          screenKey: item.key,
          screenName: item.name,
          description: item.description,
          view: isBasic,
          add: false,
          edit: false,
          update: isBasic,
          delete: false
        };
      }
    }

    const defaultFeaturePerms = newRoleSuperAdmin
      ? buildFeaturePermissionsForRole('SUPER_ADMIN')
      : sourceRole
      ? { ...getEffectiveFeatureMap(sourceRole) }
      : buildFeaturePermissionsForRole('CUSTOM', defaultPerms);

    const created = await onCreateRole({
      name: newRoleName.trim(),
      code: (newRoleCode.trim() || newRoleName.trim()).toUpperCase().replace(/[^A-Z0-9_]/g, '_'),
      description:
        newRoleDesc.trim() ||
        'Custom enterprise role with granular 92-feature privileges across all 11 modules',
      isSuperAdmin: newRoleSuperAdmin,
      permissions: defaultPerms,
      featurePermissions: defaultFeaturePerms
    });

    setNewRoleName('');
    setNewRoleCode('');
    setNewRoleDesc('');
    setNewRoleSuperAdmin(false);
    setIsCreatingRole(false);
    setSelectedRoleId(created.id);
    showToast(`Created role "${created.name}" with all 92 feature privileges configured!`);
  };

  const handleSaveRoleDetails = async (roleId: string) => {
    if (!editRoleName.trim()) return;
    setIsSaving(true);
    try {
      await onUpdateRole(roleId, {
        name: editRoleName.trim(),
        description: editRoleDesc.trim()
      });
      setEditingRoleId(null);
      showToast(`Updated role details for "${editRoleName.trim()}"`);
    } finally {
      setIsSaving(false);
    }
  };

  const totalEnabledFeaturesForSelected = Object.values(selectedRoleFeatureMap).filter(
    f => f.view
  ).length;

  return (
    <div className="space-y-5">
      {statusMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#283891] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 border border-blue-400 text-xs font-semibold">
          <Check className="w-4 h-4 text-emerald-300" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#283891] font-bold mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>
              Administration &gt; Users &amp; Technicians &gt;{' '}
              {activeTab === 'ROLES_MASTER'
                ? 'Roles'
                : activeTab === 'FEATURE_PRIVILEGES'
                ? 'Role Privileges (All 92 Video Features)'
                : 'User Role Assignments'}
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Roles &amp; Complete 92-Feature Privilege Matrix (All 11 Modules + 39 Admin Screens)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Every single module, submenu, queue, live map, inventory screen, and Administration setup screen from the video is controlled here. Admin roles have <strong>92 / 92 (100%)</strong> features enabled.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 3 Sub-Navigation Tabs matching Administration > Users & Technicians > Roles / Role Privileges */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('FEATURE_PRIVILEGES')}
              className={`px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'FEATURE_PRIVILEGES'
                  ? 'bg-[#283891] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Role Privileges (All 92 Features)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ROLES_MASTER')}
              className={`px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'ROLES_MASTER'
                  ? 'bg-[#283891] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Roles ({roles.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('USER_ASSIGNMENTS')}
              className={`px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'USER_ASSIGNMENTS'
                  ? 'bg-[#283891] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>User Assignments &amp; 9-Group Summary</span>
            </button>
          </div>

          {canAdd && (
            <button
              onClick={() => setIsCreatingRole(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#283891] hover:bg-blue-900 text-white rounded-lg text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>+ New Role</span>
            </button>
          )}
        </div>
      </div>

      {/* Create Role Modal / Panel */}
      {isCreatingRole && (
        <form
          onSubmit={handleCreateNewRole}
          className="bg-white rounded-xl border-2 border-[#283891] p-5 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#283891]" />
              <h3 className="text-sm font-bold text-slate-900">
                Create New Enterprise Role (With 92-Feature Matrix)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsCreatingRole(false)}
              className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Role Display Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Regional Operations Manager"
                value={newRoleName}
                onChange={e => setNewRoleName(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Role Code</label>
              <input
                type="text"
                placeholder="e.g. REGIONAL_OPS_MGR"
                value={newRoleCode}
                onChange={e => setNewRoleCode(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Clone Initial 92 Features From
              </label>
              <select
                value={cloneSourceRoleId}
                onChange={e => setCloneSourceRoleId(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 bg-white font-medium"
              >
                {roles.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.code})
                  </option>
                ))}
              </select>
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
            <label className="flex items-center gap-2 text-xs text-slate-700 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={newRoleSuperAdmin}
                onChange={e => setNewRoleSuperAdmin(e.target.checked)}
                className="rounded border-slate-300 text-[#283891]"
              />
              <span>
                Grant Full Admin Authority (Automatically enables all 92 features across all 11 modules)
              </span>
            </label>

            <button
              type="submit"
              className="px-4 py-2 bg-[#283891] hover:bg-blue-900 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
            >
              Create Role &amp; Open 92-Feature Matrix
            </button>
          </div>
        </form>
      )}

      {/* =====================================================================
          MAIN LAYOUT: Role Selector List (Left 1 col) + Active Tab Content (Right 3 cols)
         ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Left Column: Roles List with 92-Feature Counter */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-700">
              Select Role ({roles.length})
            </span>
            <span className="text-[11px] text-[#283891] font-semibold">
              {VIDEO_FEATURE_CATALOG.length} Total Features
            </span>
          </div>

          {roles.map(role => {
            const isSelected = role.id === selectedRole?.id;
            const assignedCount = users.filter(u => u.roleId === role.id).length;
            const roleFeatMap = getEffectiveFeatureMap(role);
            const enabledFeatureCount = Object.values(roleFeatMap).filter(f => f.view).length;

            return (
              <div
                key={role.id}
                onClick={() => setSelectedRoleId(role.id)}
                className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#283891] bg-blue-50/70 shadow-sm ring-1 ring-[#283891]'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900">{role.name}</span>
                  {role.isSuperAdmin && (
                    <span className="text-[10px] font-bold text-white bg-[#283891] px-1.5 py-0.5 rounded">
                      ADMIN 100%
                    </span>
                  )}
                </div>
                <div className="font-mono text-[10px] text-slate-500 mb-2">{role.code}</div>
                <p className="text-[11px] text-slate-600 line-clamp-2 mb-2.5">
                  {role.description}
                </p>

                {/* Progress Bar of Enabled Features */}
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full bg-[#283891] transition-all"
                    style={{
                      width: `${Math.round(
                        (enabledFeatureCount / VIDEO_FEATURE_CATALOG.length) * 100
                      )}%`
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1.5 border-t border-slate-100">
                  <span className="font-bold text-[#283891]">
                    {enabledFeatureCount} / {VIDEO_FEATURE_CATALOG.length} Features
                  </span>
                  <span className="font-semibold text-slate-700">{assignedCount} Users</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right 3 Columns */}
        <div className="lg:col-span-3 space-y-5">
          {/* =================================================================
              TAB 1: COMPLETE 92-FEATURE GRANULAR PRIVILEGE MATRIX
             ================================================================= */}
          {activeTab === 'FEATURE_PRIVILEGES' && selectedRole && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              {/* Role Header & Bulk Actions */}
              <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {selectedRole.name} — All 92 Video Features Privilege Matrix
                    </h2>
                    <span className="font-mono text-[11px] text-[#283891] bg-blue-50 px-2 py-0.5 rounded border border-blue-200 font-bold">
                      {totalEnabledFeaturesForSelected} / {VIDEO_FEATURE_CATALOG.length} Features Enabled
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Toggle <strong>View (Menu)</strong>, <strong>Add</strong>, <strong>Edit</strong>,{' '}
                    <strong>Update</strong>, <strong>Delete</strong>, and{' '}
                    <strong>Approve/Export</strong> for every submenu screen across all 11 Primary Modules and 6 Administration trees.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isSaving && (
                    <span className="text-xs text-[#283891] font-mono font-bold">
                      Saving Privileges...
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={!canEdit && !canUpdate}
                    onClick={() =>
                      handleBulkToggleFeatures(
                        VIDEO_FEATURE_CATALOG,
                        true,
                        'All 12 Modules (92 Features)'
                      )
                    }
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-2xs cursor-pointer"
                  >
                    Grant All 92 Features (Full Admin)
                  </button>
                  <button
                    type="button"
                    disabled={!canEdit && !canUpdate}
                    onClick={() =>
                      handleBulkToggleFeatures(
                        filteredFeatures,
                        true,
                        selectedModuleFilter === 'ALL'
                          ? 'Filtered View'
                          : selectedModuleFilter
                      )
                    }
                    className="px-3 py-1.5 bg-[#283891] hover:bg-blue-900 text-white rounded-lg text-xs font-bold shadow-2xs cursor-pointer"
                  >
                    Grant Filtered ({filteredFeatures.length})
                  </button>
                  <button
                    type="button"
                    disabled={!canEdit && !canUpdate}
                    onClick={() =>
                      handleBulkToggleFeatures(
                        filteredFeatures,
                        false,
                        selectedModuleFilter === 'ALL'
                          ? 'Filtered View'
                          : selectedModuleFilter
                      )
                    }
                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Revoke Filtered
                  </button>
                </div>
              </div>

              {/* Module Filter Pills + Search Input */}
              <div className="p-4 border-b border-slate-200 space-y-3 bg-white">
                <div className="flex flex-wrap items-center gap-1.5">
                  {MODULE_FILTERS.map(mod => {
                    const isActive = selectedModuleFilter === mod.key;
                    const modFeatures =
                      mod.key === 'ALL'
                        ? VIDEO_FEATURE_CATALOG
                        : VIDEO_FEATURE_CATALOG.filter(f => f.moduleKey === mod.key);
                    const enabledInMod = modFeatures.filter(
                      f => selectedRoleFeatureMap[f.featureKey]?.view
                    ).length;

                    return (
                      <button
                        key={mod.key}
                        type="button"
                        onClick={() => {
                          setSelectedModuleFilter(mod.key);
                          if (mod.key !== 'ADMINISTRATION') {
                            setSelectedAdminSubGroup('ALL');
                          }
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                          isActive
                            ? 'bg-[#283891] text-white border-[#283891] shadow-2xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>{mod.label.split(' (')[0]}</span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : enabledInMod === modFeatures.length
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {enabledInMod}/{modFeatures.length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Administration 6 Sub-Group Filter Pills when Administration is active */}
                {selectedModuleFilter === 'ADMINISTRATION' && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                    <span className="text-[11px] font-bold text-[#283891] mr-1">
                      Administration Sub-Groups:
                    </span>
                    {ADMIN_SUBGROUPS.map(sg => (
                      <button
                        key={sg}
                        type="button"
                        onClick={() => setSelectedAdminSubGroup(sg)}
                        className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                          selectedAdminSubGroup === sg
                            ? 'bg-amber-500 text-white font-bold'
                            : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {sg === 'ALL' ? 'All 6 Admin Groups (39 Screens)' : sg}
                      </button>
                    ))}
                  </div>
                )}

                {/* Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={featureSearchQuery}
                    onChange={e => setFeatureSearchQuery(e.target.value)}
                    placeholder="Search any of the 92 video features, screens, queues, or Administration settings (e.g. Work Order Master, Bulk Completion, BOQ, Live Map, SLA)..."
                    className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#283891]"
                  />
                </div>
              </div>

              {/* 92-Feature Granular Table */}
              <div className="overflow-x-auto max-h-[680px]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 sticky top-0 z-10">
                    <tr>
                      <th className="py-3 px-4">Module &amp; Sub-Menu Feature / Screen</th>
                      <th className="py-3 px-2.5 text-center">View (Menu)</th>
                      <th className="py-3 px-2.5 text-center">Add (Create)</th>
                      <th className="py-3 px-2.5 text-center">Edit</th>
                      <th className="py-3 px-2.5 text-center">Update (Status)</th>
                      <th className="py-3 px-2.5 text-center">Delete</th>
                      <th className="py-3 px-2.5 text-center">Approve / Export</th>
                      <th className="py-3 px-3 text-right">Quick Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredFeatures.map(feat => {
                      const perm = selectedRoleFeatureMap[feat.featureKey] || {
                        featureKey: feat.featureKey,
                        featureName: feat.featureName,
                        moduleKey: feat.moduleKey,
                        subGroup: feat.subGroup,
                        view: false,
                        add: false,
                        edit: false,
                        update: false,
                        delete: false,
                        exportApprove: false
                      };

                      const allGranted =
                        perm.view &&
                        perm.add &&
                        perm.edit &&
                        perm.update &&
                        perm.delete &&
                        perm.exportApprove;

                      return (
                        <tr
                          key={feat.featureKey}
                          className="hover:bg-blue-50/40 transition-colors"
                        >
                          <td className="py-2.5 px-4">
                            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-[#283891] border border-slate-200">
                                {feat.moduleLabel}
                              </span>
                              {feat.subGroup && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                                  {feat.subGroup}
                                </span>
                              )}
                              <span className="font-bold text-slate-900 text-xs">
                                {feat.featureName}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500">{feat.description}</div>
                          </td>

                          {(
                            [
                              ['view', perm.view],
                              ['add', perm.add],
                              ['edit', perm.edit],
                              ['update', perm.update],
                              ['delete', perm.delete],
                              ['exportApprove', perm.exportApprove]
                            ] as const
                          ).map(([field, val]) => (
                            <td key={field} className="py-2.5 px-2.5 text-center">
                              <button
                                type="button"
                                disabled={!canEdit && !canUpdate}
                                onClick={() => handleToggleFeaturePermission(feat, field)}
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-md transition-colors cursor-pointer ${
                                  val
                                    ? 'bg-[#283891] text-white shadow-2xs'
                                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                }`}
                                title={`Toggle ${field.toUpperCase()} on ${feat.featureName}`}
                              >
                                {val ? (
                                  <CheckSquare className="w-4 h-4" />
                                ) : (
                                  <Square className="w-4 h-4" />
                                )}
                              </button>
                            </td>
                          ))}

                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={!canEdit && !canUpdate}
                                onClick={() => handleToggleFeatureRowAll(feat, !allGranted)}
                                className={`text-[11px] font-bold px-2 py-1 rounded cursor-pointer ${
                                  allGranted
                                    ? 'text-red-700 bg-red-50 hover:bg-red-100'
                                    : 'text-[#283891] bg-blue-50 hover:bg-blue-100'
                                }`}
                              >
                                {allGranted ? 'Revoke' : 'Grant All'}
                              </button>

                              {onNavigateToFeature && (
                                <button
                                  type="button"
                                  onClick={() => onNavigateToFeature(feat)}
                                  title={`Open "${feat.featureName}" screen`}
                                  className="p-1 rounded text-slate-500 hover:text-[#283891] hover:bg-slate-100 cursor-pointer"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 2: ROLES MASTER (Administration > Users & Technicians > Roles)
             ================================================================= */}
          {activeTab === 'ROLES_MASTER' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Administration &gt; Users &amp; Technicians &gt; Roles Master
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage enterprise role definitions, clone role privilege templates, or jump to the 92-Feature Role Privileges matrix.
                  </p>
                </div>
                {canAdd && (
                  <button
                    type="button"
                    onClick={() => setIsCreatingRole(true)}
                    className="px-3.5 py-2 bg-[#283891] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Role</span>
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Role Name &amp; Code</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-3 text-center">Authority Scope</th>
                      <th className="py-3 px-3 text-center">Enabled Video Features</th>
                      <th className="py-3 px-3 text-center">Assigned Users</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {roles.map(r => {
                      const featMap = getEffectiveFeatureMap(r);
                      const enabledCount = Object.values(featMap).filter(f => f.view).length;
                      const assignedUsersCount = users.filter(u => u.roleId === r.id).length;
                      const isEditing = editingRoleId === r.id;

                      return (
                        <tr key={r.id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-4">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editRoleName}
                                onChange={e => setEditRoleName(e.target.value)}
                                className="w-full p-1.5 border border-[#283891] rounded text-xs font-bold"
                              />
                            ) : (
                              <>
                                <div className="font-bold text-slate-900 text-xs">{r.name}</div>
                                <div className="font-mono text-[10px] text-slate-500">{r.code}</div>
                              </>
                            )}
                          </td>
                          <td className="py-3 px-4 max-w-md">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editRoleDesc}
                                onChange={e => setEditRoleDesc(e.target.value)}
                                className="w-full p-1.5 border border-[#283891] rounded text-xs"
                              />
                            ) : (
                              <span className="text-slate-600">{r.description}</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {r.isSuperAdmin ? (
                              <span className="px-2 py-0.5 rounded bg-[#283891] text-white text-[10px] font-bold">
                                FULL ADMIN (ALL MENUS)
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                                ROLE-SCOPED
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className="font-bold text-[#283891]">
                              {enabledCount} / {VIDEO_FEATURE_CATALOG.length}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center font-semibold text-slate-700">
                            {assignedUsersCount}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {isEditing ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveRoleDetails(r.id)}
                                    className="px-2.5 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold cursor-pointer"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingRoleId(null)}
                                    className="px-2 py-1 bg-slate-200 text-slate-700 rounded text-[11px] font-semibold cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedRoleId(r.id);
                                      setActiveTab('FEATURE_PRIVILEGES');
                                    }}
                                    className="px-2.5 py-1 bg-[#283891] text-white rounded text-[11px] font-bold cursor-pointer"
                                  >
                                    Configure 92 Features
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingRoleId(r.id);
                                      setEditRoleName(r.name);
                                      setEditRoleDesc(r.description);
                                    }}
                                    title="Edit Role Name & Description"
                                    className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-[#283891] cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCloneSourceRoleId(r.id);
                                      setNewRoleName(`${r.name} (Copy)`);
                                      setNewRoleCode(`${r.code}_COPY`);
                                      setNewRoleDesc(r.description);
                                      setIsCreatingRole(true);
                                    }}
                                    title="Clone Role"
                                    className="p-1.5 rounded border border-slate-200 text-slate-600 hover:text-[#283891] cursor-pointer"
                                  >
                                    <Copy className="w-3.5 h-3.5" />
                                  </button>
                                  {!r.isSystem && canDelete && (
                                    <button
                                      type="button"
                                      onClick={() => onDeleteRole(r.id)}
                                      title="Delete Custom Role"
                                      className="p-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 3: USER ROLE ASSIGNMENTS & 9-GROUP SUMMARY MATRIX
             ================================================================= */}
          {activeTab === 'USER_ASSIGNMENTS' && selectedRole && (
            <div className="space-y-5">
              {/* User Role Assignment Matrix */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Assign Roles to Users (Admins, Dispatchers, Technicians &amp; Auditors)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Reassign any user&apos;s role or tenant below. Switching to that user in the top Multi-Login bar immediately applies their 92-feature menu &amp; privileges.
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">User Name &amp; Email</th>
                        <th className="py-3 px-4">Assigned Tenant / Company</th>
                        <th className="py-3 px-4">Assigned Role</th>
                        <th className="py-3 px-4">Enabled Video Features</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map(u => {
                        const userRoleObj = roles.find(r => r.id === u.roleId);
                        const featCount = userRoleObj
                          ? Object.values(getEffectiveFeatureMap(userRoleObj)).filter(f => f.view)
                              .length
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
                                  showToast(
                                    `Assigned role "${
                                      roles.find(r => r.id === newRoleId)?.name
                                    }" to ${u.name}`
                                  );
                                }}
                                className="bg-blue-50/60 border border-blue-300 rounded-lg px-2.5 py-1.5 font-semibold text-[#283891] cursor-pointer"
                              >
                                {roles.map(r => (
                                  <option key={r.id} value={r.id}>
                                    {r.name} ({r.code})
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="py-3 px-4 font-mono font-bold text-[#283891]">
                              {featCount} / {VIDEO_FEATURE_CATALOG.length} features enabled
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* High-Level 9-Group Screen Matrix */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {selectedRole.name} — High-Level 9-Group Module Summary Matrix
                    </h3>
                    <p className="text-xs text-slate-500">
                      Toggling a group here cascades to all child features in that group.
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Module Group</th>
                        <th className="py-3 px-3 text-center">View</th>
                        <th className="py-3 px-3 text-center">Add</th>
                        <th className="py-3 px-3 text-center">Edit</th>
                        <th className="py-3 px-3 text-center">Update</th>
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
                          <tr key={screen.key} className="hover:bg-slate-50/70">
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
                                      ? 'bg-[#283891] text-white'
                                      : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                  }`}
                                >
                                  {val ? (
                                    <CheckSquare className="w-4 h-4" />
                                  ) : (
                                    <Square className="w-4 h-4" />
                                  )}
                                </button>
                              </td>
                            ))}

                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                disabled={!canEdit && !canUpdate}
                                onClick={() => handleRowAllToggle(screen.key, !allGranted)}
                                className="text-[11px] font-semibold text-[#283891] hover:underline cursor-pointer"
                              >
                                {allGranted ? 'Revoke Group' : 'Grant Group'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
