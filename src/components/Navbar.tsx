import React from 'react';
import {
  Tenant,
  User,
  RoleDefinition,
  DeviceMode,
  ScreenKey
} from '../types/fsm';
import {
  Monitor,
  Smartphone,
  Plus,
  Building2,
  ShieldCheck,
  UserCheck,
  RotateCcw,
  Lock
} from 'lucide-react';

interface NavbarProps {
  activeScreen: ScreenKey;
  setActiveScreen: (screen: ScreenKey) => void;
  visibleScreens: { key: ScreenKey; name: string; description: string }[];
  currentUser: User;
  allUsers: User[];
  currentRole: RoleDefinition;
  currentTenant: Tenant;
  allTenants: Tenant[];
  onSelectUser: (user: User) => void;
  onSelectTenant: (tenantId: number) => void;
  deviceMode: DeviceMode;
  onSelectDeviceMode: (mode: DeviceMode) => void;
  canCreateWorkOrder: boolean;
  onOpenNewOrderModal: () => void;
  onResetDemo: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeScreen,
  setActiveScreen,
  visibleScreens,
  currentUser,
  allUsers,
  currentRole,
  currentTenant,
  allTenants,
  onSelectUser,
  onSelectTenant,
  deviceMode,
  onSelectDeviceMode,
  canCreateWorkOrder,
  onOpenNewOrderModal,
  onResetDemo
}) => {
  const activeScreenPerm = currentRole.permissions[activeScreen];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-2xs">
      {/* Upper Multi-Login, Tenant & Device Context Bar */}
      <div className="bg-slate-950 text-slate-300 text-xs px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          {/* Multi-Login User Switcher */}
          <div className="flex items-center gap-2">
            <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-slate-400 font-medium">Multi-Login Account:</span>
            <select
              value={currentUser.id}
              onChange={e => {
                const target = allUsers.find(u => u.id === Number(e.target.value));
                if (target) onSelectUser(target);
              }}
              className="bg-slate-900 text-white font-semibold px-2.5 py-1 rounded-lg border border-slate-700 hover:border-blue-400 focus:outline-none cursor-pointer"
            >
              {allUsers.map(u => {
                const t = allTenants.find(ten => ten.id === u.tenantId);
                return (
                  <option key={u.id} value={u.id}>
                    {u.name} — {u.roleName} ({t?.code || `Tenant ${u.tenantId}`})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Tenant / Company Switcher */}
          <div className="flex items-center gap-2 border-l border-slate-800 pl-3">
            <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="text-slate-400">Tenant Scope:</span>
            <select
              disabled={!currentRole.isSuperAdmin}
              value={currentTenant.id}
              onChange={e => onSelectTenant(Number(e.target.value))}
              className={`bg-slate-900 text-white font-medium px-2.5 py-1 rounded-lg border border-slate-700 ${
                currentRole.isSuperAdmin
                  ? 'hover:border-blue-400 cursor-pointer'
                  : 'opacity-80 cursor-not-allowed'
              }`}
              title={
                currentRole.isSuperAdmin
                  ? 'Super Admin can switch across all tenants'
                  : 'Scoped to your assigned company via SQL Server RLS'
              }
            >
              {allTenants.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} (ID: {t.id} · {t.plan})
                </option>
              ))}
            </select>
          </div>

          {/* Effective Role & Screen Privilege Indicator */}
          {activeScreenPerm && (
            <div className="hidden xl:flex items-center gap-1.5 border-l border-slate-800 pl-3 text-[11px]">
              <Lock className="w-3 h-3 text-indigo-400" />
              <span className="text-slate-400">Screen Access:</span>
              {(['view', 'add', 'edit', 'update', 'delete'] as const).map(act => (
                <span
                  key={act}
                  className={`px-1.5 py-0.2 rounded font-mono uppercase text-[10px] ${
                    activeScreenPerm[act]
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold'
                      : 'bg-slate-900 text-slate-600 line-through'
                  }`}
                >
                  {act}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Right Controls: Device Simulator + Reset */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800">
            <button
              onClick={() => onSelectDeviceMode('DESKTOP')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                deviceMode === 'DESKTOP'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Web Portal</span>
            </button>
            <button
              onClick={() => onSelectDeviceMode('MOBILE_IOS')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                deviceMode === 'MOBILE_IOS'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>iOS App</span>
            </button>
            <button
              onClick={() => onSelectDeviceMode('MOBILE_ANDROID')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                deviceMode === 'MOBILE_ANDROID'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android App</span>
            </button>
          </div>

          <button
            onClick={onResetDemo}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-medium cursor-pointer"
            title="Reset all mock data to initial state"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Bar: Brand Wordmark + Dynamic RBAC Menu + Primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-3">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-700 to-indigo-800 text-white font-black flex items-center justify-center text-sm shadow-sm tracking-tighter">
            FP+
          </div>
          <div>
            <div className="text-base font-bold text-slate-900 tracking-tight leading-tight flex items-center gap-1.5">
              <span>FieldPlus</span>
              <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.2 rounded">
                {currentRole.code}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium">
              Logged in as <strong className="text-slate-700">{currentUser.name}</strong>
            </div>
          </div>
        </div>

        {/* Dynamic Menu Loaded Strictly from Role's Screen Permissions (view === true) */}
        <nav className="flex items-center gap-1 overflow-x-auto py-1 max-w-full">
          {visibleScreens.map(scr => {
            const isActive = activeScreen === scr.key;
            return (
              <button
                key={scr.key}
                onClick={() => {
                  setActiveScreen(scr.key);
                  if (scr.key !== 'TECHNICIAN_MOBILE' && deviceMode !== 'DESKTOP') {
                    onSelectDeviceMode('DESKTOP');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {scr.name}
              </button>
            );
          })}
        </nav>

        {/* Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          {canCreateWorkOrder && (
            <button
              onClick={onOpenNewOrderModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-all whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Work Order</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
