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
  INITIAL_AUDIT_LOGS,
  INITIAL_WORK_ORDER_MASTER,
  VIDEO_FEATURE_CATALOG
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
  WorkOrderMasterItem,
  VideoSubRoute,
  FeatureCatalogItem
} from './types/fsm';
import { fieldPlusApi } from './services/api';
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
import { VideoWorkOrderManagementSuite } from './components/VideoWorkOrderManagementSuite';
import { WireframeAndBackupView } from './components/WireframeAndBackupView';
import {
  VideoEnterpriseModulesHub,
  VideoMenuTarget
} from './components/VideoEnterpriseModulesHub';
import {
  EnterpriseReportsCenter,
  ReportCategoryKey
} from './components/EnterpriseReportsCenter';
import {
  Menu,
  Search,
  Home,
  User as UserIcon,
  FileText,
  ClipboardList,
  Calendar,
  Wrench,
  MapPin,
  Box,
  Settings,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  ChevronsRight,
  ChevronsLeft,
  Briefcase,
  FileCheck,
  X,
  Send,
  Sparkles,
  ShieldCheck,
  Smartphone,
  Monitor,
  Layers,
  RotateCcw,
  CheckCircle2,
  BarChart3
} from 'lucide-react';

export default function App() {
  // Full-Stack Relational Entities State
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
  const [workOrderMaster, setWorkOrderMaster] = useState<WorkOrderMasterItem[]>(
    INITIAL_WORK_ORDER_MASTER
  );

  // Active Multi-Login User, Tenant & Screen State
  const [currentUserId, setCurrentUserId] = useState<number>(2001); // Admin FieldPlus
  const [currentTenantId, setCurrentTenantId] = useState<number>(1001);
  const [activeScreen, setActiveScreen] = useState<ScreenKey>('COMMAND_CENTER');
  const [videoSubRoute, setVideoSubRoute] = useState<VideoSubRoute>('HOME_LAUNCHER');
  const [activeEnterpriseModule, setActiveEnterpriseModule] = useState<VideoMenuTarget | null>(
    null
  );
  const [isLeftSidebarLabelsExpanded, setIsLeftSidebarLabelsExpanded] =
    useState<boolean>(false);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('DESKTOP');
  const [selectedMobileTechId, setSelectedMobileTechId] = useState<number>(1);
  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState<number | null>(1);

  // Exact Video Two-Tier Side Menu State (Primary Blue Rail + Secondary White Collapsible Sub-Menu Drawer)
  const [activePrimaryMenu, setActivePrimaryMenu] = useState<
    | 'HOME'
    | 'CUSTOMER'
    | 'QUOTE'
    | 'WORK_ORDER'
    | 'PM'
    | 'DISPATCH'
    | 'TECHNICIAN'
    | 'LIVE_MAP'
    | 'INVENTORY'
    | 'PROJECT'
    | 'REPORTS'
    | 'ADMINISTRATION'
  >('HOME');
  const [isSubDrawerCollapsed, setIsSubDrawerCollapsed] = useState<boolean>(false);
  const [expandedAdminGroup, setExpandedAdminGroup] = useState<string>('Users & Technicians');
  const [activeSubMenuLabel, setActiveSubMenuLabel] = useState<string>('Home');
  const [activeReportCategory, setActiveReportCategory] =
    useState<ReportCategoryKey>('EXECUTIVE_SUMMARY');
  const [activeReportSubFilter, setActiveReportSubFilter] = useState<string>('');

  // Video Navigation Chrome State (Mega-Menu, Quick Search, Floating Chat)
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState<boolean>(false);
  const [setupSidebarOpen, setSetupSidebarOpen] = useState<boolean>(false);
  const [quickSearchType, setQuickSearchType] = useState<'WO #' | 'Job #' | 'Customer'>('WO #');
  const [quickSearchQuery, setQuickSearchQuery] = useState<string>('');
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<
    { sender: string; text: string; time: string; isSelf?: boolean }[]
  >([
    { sender: 'Jack Smith', text: 'Hi Admin, I have arrived at KEO Ras Al Khaimah site.', time: '11:33 AM' },
    { sender: 'Jack Smith', text: 'Job # 4051714 Vent hood & AC System ready for check.', time: '11:36 AM' }
  ]);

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
        if (data.workOrderMaster) {
          setWorkOrderMaster(data.workOrderMaster);
        }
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

  // Compute visible screens based on user's Role permission matrix
  const visibleScreens = screenCatalog.filter(scr => currentRole.permissions[scr.key]?.view);

  useEffect(() => {
    if (visibleScreens.length > 0 && !visibleScreens.some(s => s.key === activeScreen)) {
      if (currentUser.technicianId && visibleScreens.some(s => s.key === 'TECHNICIAN_MOBILE')) {
        setActiveScreen('TECHNICIAN_MOBILE');
      } else {
        setActiveScreen(visibleScreens[0].key);
      }
    }
  }, [currentUserId, currentRole, visibleScreens, activeScreen]);

  // Multi-Login Switcher
  const handleSelectUser = (user: User) => {
    setCurrentUserId(user.id);
    setCurrentTenantId(user.tenantId);
    setActiveEnterpriseModule(null);

    if (user.technicianId) {
      setSelectedMobileTechId(user.technicianId);
      setActivePrimaryMenu('TECHNICIAN');
      setActiveSubMenuLabel('Technician Jobs');
      setActiveScreen('WORK_ORDERS');
      setVideoSubRoute('TECHNICIAN_JOBS');
    } else {
      const targetRole = roles.find(r => r.id === user.roleId);
      if (targetRole && !targetRole.permissions[activeScreen]?.view) {
        const firstAllowed = screenCatalog.find(s => targetRole.permissions[s.key]?.view);
        if (firstAllowed) setActiveScreen(firstAllowed.key);
      }
    }
  };

  // Navigate to a specific Video Sub-Route & Parent Screen
  const navigateToVideoScreen = (route: VideoSubRoute, parentScreen?: ScreenKey) => {
    setActiveEnterpriseModule(null);
    setVideoSubRoute(route);
    if (parentScreen) {
      setActiveScreen(parentScreen);
    }
    if (route === 'HOME_LAUNCHER') {
      setActivePrimaryMenu('HOME');
      setActiveSubMenuLabel('Home');
    }
    setIsMegaMenuOpen(false);
    setSetupSidebarOpen(false);
  };

  // Navigate to any additional Enterprise Module from the Mega-Menu or Secondary Sub-Drawer
  const openEnterpriseModule = (target: VideoMenuTarget) => {
    setActiveEnterpriseModule(target);
    setActiveSubMenuLabel(target.item);
    setIsMegaMenuOpen(false);
    setSetupSidebarOpen(false);
  };

  // Open Enterprise Reports Center for a specific category or screen
  const handleOpenEnterpriseReports = (category?: string, subReport?: string) => {
    setActivePrimaryMenu('REPORTS');
    setActiveEnterpriseModule(null);
    setVideoSubRoute('ENTERPRISE_REPORTS');
    if (category) {
      setActiveReportCategory(category as ReportCategoryKey);
    }
    setActiveReportSubFilter(subReport || '');
    setIsMegaMenuOpen(false);
  };

  // Unified Video Sub-Menu Router (handles all primary modules, submenus, Reports, and 40 Administration child screens)
  const handleSelectVideoSubMenu = (
    primary:
      | 'HOME'
      | 'CUSTOMER'
      | 'QUOTE'
      | 'WORK_ORDER'
      | 'PM'
      | 'DISPATCH'
      | 'TECHNICIAN'
      | 'LIVE_MAP'
      | 'INVENTORY'
      | 'PROJECT'
      | 'REPORTS'
      | 'ADMINISTRATION',
    itemLabel: string,
    adminSubGroup?: string
  ) => {
    setActivePrimaryMenu(primary);
    setActiveSubMenuLabel(itemLabel);
    setIsMegaMenuOpen(false);

    if (primary === 'HOME') {
      navigateToVideoScreen('HOME_LAUNCHER', 'COMMAND_CENTER');
      return;
    }

    if (primary === 'REPORTS') {
      const reportMap: Record<string, ReportCategoryKey> = {
        'Executive Summary': 'EXECUTIVE_SUMMARY',
        'Technician Reports': 'TECHNICIAN_REPORTS',
        'Customer Reports': 'CUSTOMER_REPORTS',
        'Work Order & SLA Reports': 'WORK_ORDER_REPORTS',
        'PM & Equipment Reports': 'PM_REPORTS',
        'Dispatch & Queue Reports': 'DISPATCH_REPORTS',
        'Inventory & Project Reports': 'INVENTORY_PROJECT_REPORTS',
        'All Screens Report Directory': 'ALL_SCREENS_DIRECTORY'
      };
      setActiveEnterpriseModule(null);
      setActiveReportCategory(reportMap[itemLabel] || 'EXECUTIVE_SUMMARY');
      setActiveReportSubFilter('');
      setVideoSubRoute('ENTERPRISE_REPORTS');
      return;
    }

    if (primary === 'WORK_ORDER') {
      if (itemLabel === 'Quick Work Order') {
        navigateToVideoScreen('QUICK_WORK_ORDER', 'WORK_ORDERS');
      } else if (itemLabel === 'Create Work Order') {
        navigateToVideoScreen('CREATE_WORK_ORDER', 'WORK_ORDERS');
      } else if (itemLabel === 'Manage Work Orders') {
        navigateToVideoScreen('MANAGE_WORK_ORDERS', 'WORK_ORDERS');
      } else if (itemLabel === 'Bulk Upload Attachments') {
        navigateToVideoScreen('BULK_UPLOAD_ATTACHMENTS', 'WORK_ORDERS');
      } else if (itemLabel === 'Authorize Customer Work Orders') {
        navigateToVideoScreen('AUTHORIZE_WORK_ORDERS', 'WORK_ORDERS');
      } else {
        openEnterpriseModule({ category: 'WORK_ORDER', item: itemLabel });
      }
      return;
    }

    if (primary === 'DISPATCH') {
      if (itemLabel === 'Dispatch Board') {
        navigateToVideoScreen('DISPATCH_BOARD_VIEW', 'DISPATCH_BOARD');
      } else {
        openEnterpriseModule({ category: 'DISPATCH', item: itemLabel });
      }
      return;
    }

    if (primary === 'TECHNICIAN') {
      if (itemLabel === 'Technician Jobs') {
        navigateToVideoScreen('TECHNICIAN_JOBS', 'WORK_ORDERS');
      } else {
        openEnterpriseModule({ category: 'TECHNICIAN', item: itemLabel });
      }
      return;
    }

    if (primary === 'ADMINISTRATION') {
      if (adminSubGroup) {
        setExpandedAdminGroup(adminSubGroup);
      }
      if (itemLabel === 'Work Order Master') {
        navigateToVideoScreen('WORK_ORDER_MASTER', 'WORK_ORDERS');
      } else if (itemLabel === 'Roles' || itemLabel === 'Role Privileges') {
        navigateToVideoScreen('ROLES_AND_PRIVILEGES', 'ROLES_PRIVILEGES');
      } else if (itemLabel === 'Company Master') {
        navigateToVideoScreen('TENANTS_COMPANIES', 'TENANT_COMPANIES');
      } else if (itemLabel === 'Users' || itemLabel === 'Technicians') {
        navigateToVideoScreen('TECH_AVAILABILITY', 'WORKFORCE_TECHS');
      } else {
        openEnterpriseModule({
          category: 'ADMINISTRATION',
          subGroup: adminSubGroup,
          item: itemLabel
        });
      }
      return;
    }

    // CUSTOMER, QUOTE, PM, LIVE_MAP, INVENTORY, PROJECT
    openEnterpriseModule({
      category: primary,
      item: itemLabel
    });
  };

  // Tenant-Scoped Data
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

  const activeTech =
    tenantTechnicians.find(t => t.id === selectedMobileTechId) ||
    tenantTechnicians[0] ||
    technicians[0];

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

  // Real-time check against the 92-Feature Role Privilege Matrix (Admin always has 100% access)
  const canViewFeature = (featureName: string): boolean => {
    if (currentRole.isSuperAdmin) return true;
    if (!currentRole.featurePermissions) return true;
    const matched = Object.values(currentRole.featurePermissions).find(
      f => f.featureName.toLowerCase() === featureName.toLowerCase()
    );
    return matched ? matched.view : true;
  };

  // ==========================================================================
  // API-Backed Operations
  // ==========================================================================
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
    if (data.workOrderMaster) setWorkOrderMaster(data.workOrderMaster);
    setCurrentUserId(2001);
    setCurrentTenantId(1001);
  };

  // Work Order Master CRUD
  const handleCreateWorkOrderMaster = async (payload: Partial<WorkOrderMasterItem>) => {
    const created = await fieldPlusApi.createWorkOrderMaster(payload, currentTenantId, actorLabel);
    setWorkOrderMaster(prev => [created, ...prev]);
    return created;
  };

  const handleUpdateWorkOrderMaster = async (
    id: number,
    payload: Partial<WorkOrderMasterItem>
  ) => {
    const updated = await fieldPlusApi.updateWorkOrderMaster(
      id,
      payload,
      currentTenantId,
      actorLabel
    );
    setWorkOrderMaster(prev => prev.map(m => (m.id === id ? updated : m)));
    return updated;
  };

  const handleDeleteWorkOrderMaster = async (id: number) => {
    await fieldPlusApi.deleteWorkOrderMaster(id, currentTenantId, actorLabel);
    setWorkOrderMaster(prev => prev.filter(m => m.id !== id));
  };

  // Roles & Privileges CRUD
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

  // Tenants CRUD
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
    if (currentTenantId === id) setCurrentTenantId(1001);
  };

  // Users & Technicians CRUD
  const handleCreateUser = async (payload: any) => {
    const { user, technician } = await fieldPlusApi.createUser(
      payload,
      currentTenantId,
      actorLabel
    );
    setUsers(prev => [...prev, user]);
    if (technician) setTechnicians(prev => [...prev, technician]);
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

  // Customers & Sites CRUD
  const handleCreateCustomerAndSite = async (payload: any) => {
    const { customer, site } = await fieldPlusApi.createCustomerAndSite(
      payload,
      currentTenantId,
      actorLabel
    );
    setCustomers(prev => [...prev, customer]);
    setSites(prev => [...prev, site]);
  };

  // Work Orders & Dispatch
  const handleCreateWorkOrder = async (data: any) => {
    const res = await fieldPlusApi.createWorkOrder(
      { ...data, tenantId: currentTenantId },
      currentTenantId,
      actorLabel
    );
    setWorkOrders(prev => [res.workOrder, ...prev]);
    if (res.assignment) {
      setAssignments(prev => [...prev, res.assignment!]);
    }
    return res;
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

  const handleAuthorizeWorkOrders = async (
    workOrderIds: number[],
    decision: 'AUTHORIZED' | 'DECLINED'
  ) => {
    const res = await fieldPlusApi.authorizeCustomerWorkOrders(
      workOrderIds,
      decision,
      currentTenantId,
      actorLabel
    );
    setWorkOrders(res.workOrders);
    setAuditLogs(prev => [res.auditLog, ...prev]);
  };

  const handleBulkUploadAttachments = async (payload: {
    workOrderIds: number[];
    fileName: string;
    fileType: string;
    sizeKb: number;
  }) => {
    const res = await fieldPlusApi.bulkUploadAttachments(
      payload,
      currentTenantId,
      actorLabel
    );
    setWorkOrders(res.workOrders);
    setAuditLogs(prev => [res.auditLog, ...prev]);
  };

  const handleAssignToMe = async (woId: number, techId: number) => {
    await handleUpdateWorkOrder(woId, { assignedTechnicianId: techId, status: 'ACCEPTED' });
    await handleTransitionWorkOrderStatus(
      woId,
      'ACCEPTED',
      'Claimed from Open Pool by technician',
      techId
    );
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
          durationHours,
          forceSlot: true
        },
        currentTenantId,
        actorLabel
      );
      setAssignments(prev => [
        ...prev.map(a =>
          a.workOrderId === workOrderId ? { ...a, status: 'CANCELLED' as const } : a
        ),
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

  // Global Quick Search Handler (WO # / Job # / Customer)
  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearchQuery.trim()) return;
    const q = quickSearchQuery.trim().toLowerCase();
    const matchedWo = tenantWorkOrders.find(
      w =>
        w.orderNumber.toLowerCase().includes(q) ||
        (w.jobNumber && w.jobNumber.toLowerCase().includes(q)) ||
        w.title.toLowerCase().includes(q)
    );
    if (matchedWo) {
      setSelectedWorkOrderId(matchedWo.id);
      navigateToVideoScreen('WORK_ORDER_DETAILS', 'WORK_ORDERS');
    } else {
      navigateToVideoScreen('MANAGE_WORK_ORDERS', 'WORK_ORDERS');
    }
  };

  const inspectingWorkOrder = workOrders.find(w => w.id === inspectingWorkOrderId) || null;
  const woPerm = getPerm('WORK_ORDERS');
  const rolesPerm = getPerm('ROLES_PRIVILEGES');
  const tenantsPerm = getPerm('TENANT_COMPANIES');
  const workforcePerm = getPerm('WORKFORCE_TECHS');
  const custPerm = getPerm('CUSTOMERS_SITES');

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex flex-col font-sans text-slate-800">
      {/* =====================================================================
          1. TOP HEADER BAR (Exact Video Layout: ☰ | FieldPlus Grid | WO # v | Quick Search | English | Chat | User)
         ===================================================================== */}
      <header className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between sticky top-0 z-40 shadow-2xs">
        {/* Left: Hamburger Mega-Menu Trigger & FieldPlus Grid Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMegaMenuOpen(prev => !prev)}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
            title="Open Full Application Mega-Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            onClick={() => navigateToVideoScreen('HOME_LAUNCHER', 'COMMAND_CENTER')}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#283891] flex items-center justify-center text-white shadow-2xs">
              <div className="grid grid-cols-2 gap-0.5">
                <span className="w-2 h-2 bg-white rounded-[1px]" />
                <span className="w-2 h-2 bg-sky-300 rounded-[1px]" />
                <span className="w-2 h-2 bg-sky-300 rounded-[1px]" />
                <span className="w-2 h-2 bg-white rounded-[1px]" />
              </div>
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#283891]">
              FieldPlus <span className="font-bold text-slate-800">Grid</span>
            </span>
          </button>
        </div>

        {/* Center-Right: WO # Search + Language + V1 Wireframe Button + Chat + Profile */}
        <div className="flex items-center gap-2.5">
          {/* WO # | Quick Search (min_01.jpg) */}
          <form onSubmit={handleQuickSearchSubmit} className="hidden md:flex items-center">
            <select
              value={quickSearchType}
              onChange={e => setQuickSearchType(e.target.value as any)}
              className="h-8 px-2.5 border border-slate-300 rounded-l text-xs text-slate-700 bg-white focus:outline-none"
            >
              <option value="WO #">WO #</option>
              <option value="Job #">Job #</option>
              <option value="Customer">Customer</option>
            </select>
            <div className="relative">
              <input
                type="text"
                value={quickSearchQuery}
                onChange={e => setQuickSearchQuery(e.target.value)}
                placeholder="Quick Search (e.g. WO10071)"
                className="h-8 w-48 pl-2.5 pr-7 border-y border-r border-slate-300 rounded-r text-xs focus:outline-none focus:border-[#283891]"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 text-slate-400 hover:text-[#283891] cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Language Selector */}
          <select className="hidden lg:block h-8 px-2 border border-slate-300 rounded text-xs text-slate-700 bg-white">
            <option>English</option>
            <option>Arabic (UAE)</option>
          </select>

          {/* Enterprise Reports & BI Hub Button */}
          <button
            onClick={() => handleSelectVideoSubMenu('REPORTS', 'Technician Reports')}
            className={`px-2.5 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
              videoSubRoute === 'ENTERPRISE_REPORTS'
                ? 'bg-[#283891] text-white border-[#283891]'
                : 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
            }`}
            title="Open Enterprise Reports & Analytics (Technician Reports, Customer Reports, Work Order & SLA Reports, All Screens CSV/PDF)"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reports &amp; BI</span>
          </button>

          {/* Interactive Wireframes (Web, iOS & Android), Source Code & Video Verification Button */}
          <button
            onClick={() => navigateToVideoScreen('WIREFRAME_V1_COMPARISON', 'ARCHITECTURE_RLS')}
            className={`px-2.5 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
              videoSubRoute === 'WIREFRAME_V1_COMPARISON'
                ? 'bg-[#283891] text-white border-[#283891]'
                : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
            }`}
            title="Open Interactive Wireframes (Web, iOS & Android), Angular 18 / Java Spring Boot / Kotlin / SwiftUI Source Code & Video Verification"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Wireframes &amp; Code (Web/iOS/Android)</span>
          </button>

          {/* Device Mode Switcher (Web / iOS / Android) */}
          <div className="hidden sm:flex items-center bg-slate-100 p-0.5 rounded border border-slate-200 text-[11px]">
            <button
              onClick={() => setDeviceMode('DESKTOP')}
              className={`px-2 py-1 rounded font-semibold cursor-pointer ${
                deviceMode === 'DESKTOP' ? 'bg-[#283891] text-white' : 'text-slate-600'
              }`}
            >
              Web
            </button>
            <button
              onClick={() => setDeviceMode('MOBILE_IOS')}
              className={`px-2 py-1 rounded font-semibold cursor-pointer ${
                deviceMode === 'MOBILE_IOS' ? 'bg-[#283891] text-white' : 'text-slate-600'
              }`}
            >
              iOS
            </button>
            <button
              onClick={() => setDeviceMode('MOBILE_ANDROID')}
              className={`px-2 py-1 rounded font-semibold cursor-pointer ${
                deviceMode === 'MOBILE_ANDROID' ? 'bg-[#283891] text-white' : 'text-slate-600'
              }`}
            >
              Android
            </button>
          </div>

          {/* Live Technician Chat Icon (min_42.jpg & min_54.jpg) */}
          <button
            onClick={() => setIsChatOpen(prev => !prev)}
            className="relative p-1.5 rounded-full border border-slate-300 text-slate-600 hover:text-[#283891] hover:border-[#283891] cursor-pointer"
            title="Open Technician Live Chat"
          >
            <MessageSquare className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#283891] text-white text-[9px] font-bold flex items-center justify-center">
              1
            </span>
          </button>

          {/* Reset Demo Data */}
          <button
            onClick={handleResetDemo}
            className="p-1.5 rounded-full border border-slate-300 text-slate-600 hover:text-[#283891] cursor-pointer"
            title="Reset Demo Data"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* User Profile & Multi-Login Selector (`Admin FieldPlus v`) */}
          <div className="flex items-center gap-1.5 pl-1 border-l border-slate-200">
            <div className="w-7 h-7 rounded-full border border-slate-400 flex items-center justify-center text-slate-600 bg-slate-50">
              <UserIcon className="w-4 h-4" />
            </div>
            <select
              value={currentUser.id}
              onChange={e => {
                const found = users.find(u => u.id === Number(e.target.value));
                if (found) handleSelectUser(found);
              }}
              className="text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer max-w-[165px] truncate"
            >
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.roleName.replace('Field Service ', '')})
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* =====================================================================
          2. FULL-SCREEN BLUE MEGA-MENU OVERLAY (Triggered by ☰ - Exact Video Layout from cp_10.jpg)
         ===================================================================== */}
      {isMegaMenuOpen && (
        <div className="fixed inset-x-0 top-14 bottom-0 z-50 bg-[#283891] text-white overflow-y-auto p-6 sm:p-10">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between border-b border-white/20 pb-3 mb-6">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-bold tracking-wide text-white/95">
                  FieldPlus Grid — Complete Application Mega-Menu (All 11 Modules &amp; 80+ Video Screens Enabled for Admin)
                </h2>
              </div>
              <button
                onClick={() => setIsMegaMenuOpen(false)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* ROW 1: Customer | Quote | Work Order | PM | Dispatch | Technician (cp_10.jpg) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 text-xs pb-8 border-b border-white/15">
              {/* 1. Customer */}
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2 mb-3">
                  <UserIcon className="w-4 h-4 text-sky-300" /> Customer
                </h3>
                <ul className="space-y-2 text-white/85">
                  {['Create Customer', 'Manage Customers', 'Transfer Equipments'].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('CUSTOMER', item)}
                        className="hover:text-sky-300 hover:underline text-left cursor-pointer"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 2. Quote */}
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2 mb-3">
                  <FileText className="w-4 h-4 text-sky-300" /> Quote
                </h3>
                <ul className="space-y-2 text-white/85">
                  {['Create Quote', 'Manage Quotes'].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('QUOTE', item)}
                        className="hover:text-sky-300 hover:underline text-left cursor-pointer"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 3. Work Order */}
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2 mb-3">
                  <ClipboardList className="w-4 h-4 text-amber-300" /> Work Order
                </h3>
                <ul className="space-y-2 text-white/95 font-medium">
                  {[
                    'Quick Work Order',
                    'Create Work Order',
                    'Manage Work Orders',
                    'Import Work Orders',
                    'Bulk Upload Attachments',
                    'Authorize Customer Work Orders'
                  ].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('WORK_ORDER', item)}
                        className="hover:text-amber-300 hover:underline text-left cursor-pointer"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 4. PM */}
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-sky-300" /> PM
                </h3>
                <ul className="space-y-2 text-white/85">
                  {[
                    'Create PM Schedule',
                    'Manage PM Schedules',
                    'Create Equipment PM Schedule',
                    'Manage Equipment PM Schedules',
                    'Manage PM Schedule Templates'
                  ].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('PM', item)}
                        className="hover:text-sky-300 hover:underline text-left cursor-pointer"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 5. Dispatch */}
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-sky-300" /> Dispatch
                </h3>
                <ul className="space-y-1.5 text-white/85">
                  {[
                    'Dispatch Board',
                    'Bulk Scheduling Queue',
                    'Email & SMS Broadcast',
                    'Approval Queue',
                    'Invoice Queue',
                    'Field Status',
                    'Incident Approval Queue',
                    'Contractor Approval Queue',
                    'Bulk Cancellation Queue',
                    'Bulk Completion Queue'
                  ].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('DISPATCH', item)}
                        className="hover:text-sky-300 hover:underline text-left cursor-pointer"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 6. Technician */}
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2 mb-3">
                  <Wrench className="w-4 h-4 text-sky-300" /> Technician
                </h3>
                <ul className="space-y-2 text-white/85">
                  {[
                    'Technician Jobs',
                    'In House Jobs Queue',
                    'Knowledge Centre',
                    'Technician Availability',
                    'Shifts',
                    'Time Off Approval Queue',
                    'Quick Update Availability'
                  ].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('TECHNICIAN', item)}
                        className="hover:text-sky-300 hover:underline text-left cursor-pointer"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* ROW 2: Live Map | Inventory | Project | FSM Assist / IoT Alerts | Administration (cp_10.jpg) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-xs pt-8">
              {/* 7. Live Map */}
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-sky-300" /> Live Map
                </h3>
                <ul className="space-y-2 text-white/85">
                  {[
                    'Status Based Live Map',
                    'GPS Based Live Map',
                    'Technician GPS History',
                    'Job Route Map'
                  ].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('LIVE_MAP', item)}
                        className="hover:text-sky-300 hover:underline text-left cursor-pointer"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 8. Inventory */}
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2 mb-3">
                  <Box className="w-4 h-4 text-sky-300" /> Inventory
                </h3>
                <ul className="space-y-1.5 text-white/85">
                  {[
                    'Inventory Adjustment',
                    'Stock Request',
                    'Stock Transfer',
                    'Stock Receipt/Issue',
                    'Core Return Queue',
                    'OEM Parts Queue',
                    'Part Request Approval Queue',
                    'BOQ Approval Queue',
                    'Shipment Queue'
                  ].map(invItem => (
                    <li key={invItem}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('INVENTORY', invItem)}
                        className="hover:text-sky-300 hover:underline text-left cursor-pointer"
                      >
                        {invItem}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 9. Project */}
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2 mb-3">
                  <Briefcase className="w-4 h-4 text-sky-300" /> Project
                </h3>
                <ul className="space-y-2 text-white/85">
                  {['Create Project', 'Manage Projects'].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('PROJECT', item)}
                        className="hover:text-sky-300 hover:underline text-left cursor-pointer"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 10. Enterprise Reports & FieldPlus Assist / IoT */}
              <div>
                <h3 className="font-bold text-sm text-emerald-300 flex items-center gap-2 mb-3">
                  <BarChart3 className="w-4 h-4" /> Reports &amp; BI
                </h3>
                <ul className="space-y-1.5 text-white/90">
                  {[
                    'Technician Reports',
                    'Customer Reports',
                    'Work Order & SLA Reports',
                    'PM & Equipment Reports',
                    'Dispatch & Queue Reports',
                    'Inventory & Project Reports',
                    'All Screens Report Directory'
                  ].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => handleSelectVideoSubMenu('REPORTS', item)}
                        className="hover:text-emerald-300 hover:underline text-left cursor-pointer"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                  {['FSM Assist Queue', 'IoT Alerts', 'Client Portal'].map(item => (
                    <li key={item}>
                      <button
                        onClick={() => {
                          setActivePrimaryMenu('WORK_ORDER');
                          openEnterpriseModule({ category: 'FSM_ASSIST', item });
                        }}
                        className="hover:text-sky-300 hover:underline text-left cursor-pointer text-white/75"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 11. Administration Quick Access */}
              <div>
                <h3 className="font-bold text-sm text-amber-300 flex items-center gap-2 mb-3">
                  <Settings className="w-4 h-4" /> Administration
                </h3>
                <ul className="space-y-1.5 text-white/85">
                  <li>
                    <button
                      onClick={() =>
                        handleSelectVideoSubMenu(
                          'ADMINISTRATION',
                          'Work Order Master',
                          'Work Order'
                        )
                      }
                      className="hover:text-amber-300 hover:underline font-semibold text-left cursor-pointer"
                    >
                      Work Order Master
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() =>
                        handleSelectVideoSubMenu(
                          'ADMINISTRATION',
                          'Pricing Model',
                          'Work Order'
                        )
                      }
                      className="hover:text-amber-300 hover:underline text-left cursor-pointer"
                    >
                      Pricing Model
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() =>
                        handleSelectVideoSubMenu(
                          'ADMINISTRATION',
                          'Scheduling Preferences',
                          'Scheduling'
                        )
                      }
                      className="hover:text-amber-300 hover:underline text-left cursor-pointer"
                    >
                      Scheduling Preferences
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() =>
                        handleSelectVideoSubMenu(
                          'ADMINISTRATION',
                          'Role Privileges',
                          'Users & Technicians'
                        )
                      }
                      className="hover:text-amber-300 hover:underline text-left cursor-pointer"
                    >
                      Roles &amp; Role Privileges
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() =>
                        handleSelectVideoSubMenu('ADMINISTRATION', 'Parts', 'Inventory')
                      }
                      className="hover:text-amber-300 hover:underline text-left cursor-pointer"
                    >
                      Part Master (Administration)
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() =>
                        handleSelectVideoSubMenu('ADMINISTRATION', 'Client Portal Logins', 'Setup')
                      }
                      className="hover:text-amber-300 hover:underline text-left cursor-pointer"
                    >
                      Client Portal Logins
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          3. MAIN BODY WITH TWO-TIER VIDEO SIDE MENU:
             Tier 1: Primary Dark Blue Left Rail (#283891 - 11 Icons + >> Label Toggle)
             Tier 2: Secondary White Collapsible Sub-Menu Drawer (w-64 Expanded with (=)/(-) circles OR w-11 Narrow Icon Strip with » toggle & hover tooltips!)
         ===================================================================== */}
      <div className="flex-1 flex relative">
        {/* TIER 1: PRIMARY DARK BLUE RAIL (#283891) */}
        <aside
          className={`${
            isLeftSidebarLabelsExpanded ? 'w-44' : 'w-14'
          } bg-[#283891] text-white flex flex-col py-2.5 justify-between shrink-0 z-30 shadow-md transition-all`}
        >
          <div className="flex flex-col gap-1.5 w-full px-2">
            {[
              {
                id: 'HOME' as const,
                label: 'Home',
                icon: Home,
                defaultItem: 'Home'
              },
              {
                id: 'CUSTOMER' as const,
                label: 'Customer',
                icon: UserIcon,
                defaultItem: 'Manage Customers'
              },
              {
                id: 'QUOTE' as const,
                label: 'Quote',
                icon: FileText,
                defaultItem: 'Manage Quotes'
              },
              {
                id: 'WORK_ORDER' as const,
                label: 'Work Order',
                icon: ClipboardList,
                defaultItem: 'Manage Work Orders'
              },
              {
                id: 'PM' as const,
                label: 'PM',
                icon: Calendar,
                defaultItem: 'Manage PM Schedules'
              },
              {
                id: 'DISPATCH' as const,
                label: 'Dispatch',
                icon: Calendar,
                defaultItem: 'Dispatch Board'
              },
              {
                id: 'TECHNICIAN' as const,
                label: 'Technician',
                icon: Wrench,
                defaultItem: 'Technician Jobs'
              },
              {
                id: 'LIVE_MAP' as const,
                label: 'Live Map',
                icon: MapPin,
                defaultItem: 'Status Based Live Map'
              },
              {
                id: 'INVENTORY' as const,
                label: 'Inventory',
                icon: Box,
                defaultItem: 'Stock Receipt/Issue'
              },
              {
                id: 'PROJECT' as const,
                label: 'Project',
                icon: Briefcase,
                defaultItem: 'Manage Projects'
              },
              {
                id: 'REPORTS' as const,
                label: 'Reports & BI',
                icon: BarChart3,
                defaultItem: 'Technician Reports'
              }
            ].map(item => {
              const Icon = item.icon;
              const isActive = activePrimaryMenu === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'HOME') {
                      handleSelectVideoSubMenu('HOME', 'Home');
                    } else {
                      setIsSubDrawerCollapsed(false);
                      handleSelectVideoSubMenu(item.id, item.defaultItem);
                    }
                  }}
                  title={item.label}
                  className={`h-9 rounded-lg flex items-center ${
                    isLeftSidebarLabelsExpanded ? 'px-2.5 gap-2.5 justify-start' : 'justify-center'
                  } transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#283891] font-bold shadow-2xs'
                      : 'text-white/80 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {isLeftSidebarLabelsExpanded && (
                    <span className="text-xs truncate">{item.label}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 11th Primary Icon: Administration (Gear Icon) + >> Expand/Collapse Toggle (frame_110.jpg) */}
          <div className="flex flex-col gap-1.5 px-2 pt-2 border-t border-white/15">
            <button
              onClick={() => {
                setIsSubDrawerCollapsed(false);
                handleSelectVideoSubMenu(
                  'ADMINISTRATION',
                  'Work Order Master',
                  'Work Order'
                );
              }}
              title="Administration (Users & Technicians, Work Order, Scheduling, Email & SMS, Inventory, Setup)"
              className={`h-9 rounded-lg flex items-center ${
                isLeftSidebarLabelsExpanded ? 'px-2.5 gap-2.5 justify-start' : 'justify-center'
              } transition-all cursor-pointer ${
                activePrimaryMenu === 'ADMINISTRATION'
                  ? 'bg-white text-[#283891] font-bold shadow-2xs'
                  : 'text-white/80 hover:bg-white/15 hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              {isLeftSidebarLabelsExpanded && (
                <span className="text-xs truncate">Administration</span>
              )}
            </button>

            <button
              onClick={() => setIsLeftSidebarLabelsExpanded(prev => !prev)}
              title="Expand / Collapse Primary Blue Rail Labels (>>)"
              className="h-7 rounded flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              {isLeftSidebarLabelsExpanded ? (
                <ChevronsLeft className="w-4 h-4" />
              ) : (
                <ChevronsRight className="w-4 h-4" />
              )}
            </button>
          </div>
        </aside>

        {/* ===================================================================
            TIER 2: SECONDARY WHITE COLLAPSIBLE SUB-MENU DRAWER
            (Exact Video Behavior: Opens for Customer..Administration;
             Expanded w-64 shows (=) and (-) items with « button at bottom;
             Collapsed w-11 shows vertical (=) icon strip with dark-blue hover tooltips and » button at bottom!)
           =================================================================== */}
        {activePrimaryMenu !== 'HOME' &&
          (() => {
            const rawSubMenusByPrimary: Record<string, string[]> = {
              CUSTOMER: ['Create Customer', 'Manage Customers', 'Transfer Equipments'],
              QUOTE: ['Create Quote', 'Manage Quotes'],
              WORK_ORDER: [
                'Quick Work Order',
                'Create Work Order',
                'Manage Work Orders',
                'Import Work Orders',
                'Bulk Upload Attachments',
                'Authorize Customer Work Orders'
              ],
              PM: [
                'Create PM Schedule',
                'Manage PM Schedules',
                'Create Equipment PM Schedule',
                'Manage Equipment PM Schedules',
                'Manage PM Schedule Templates'
              ],
              DISPATCH: [
                'Dispatch Board',
                'Bulk Scheduling Queue',
                'Email & SMS Broadcast',
                'Approval Queue',
                'Invoice Queue',
                'Field Status',
                'Incident Approval Queue',
                'Contractor Approval Queue',
                'Bulk Cancellation Queue',
                'Bulk Completion Queue'
              ],
              TECHNICIAN: [
                'Technician Jobs',
                'In House Jobs Queue',
                'Knowledge Centre',
                'Technician Availability',
                'Shifts',
                'Time Off Approval Queue',
                'Quick Update Availability'
              ],
              LIVE_MAP: [
                'Status Based Live Map',
                'GPS Based Live Map',
                'Technician GPS History',
                'Job Route Map'
              ],
              INVENTORY: [
                'Inventory Adjustment',
                'Stock Request',
                'Stock Transfer',
                'Stock Receipt/Issue',
                'Core Return Queue',
                'OEM Parts Queue',
                'Part Request Approval Queue',
                'BOQ Approval Queue',
                'Shipment Queue'
              ],
              PROJECT: ['Create Project', 'Manage Projects'],
              REPORTS: [
                'Executive Summary',
                'Technician Reports',
                'Customer Reports',
                'Work Order & SLA Reports',
                'PM & Equipment Reports',
                'Dispatch & Queue Reports',
                'Inventory & Project Reports',
                'All Screens Report Directory'
              ]
            };

            const subMenusByPrimary: Record<string, string[]> = Object.fromEntries(
              Object.entries(rawSubMenusByPrimary).map(([k, list]) => {
                const filtered = list.filter(item => canViewFeature(item));
                return [k, filtered.length > 0 ? filtered : list];
              })
            );

            const rawAdminTree: { group: string; children: string[] }[] = [
              {
                group: 'Users & Technicians',
                children: [
                  'Contractors',
                  'Users',
                  'Technicians',
                  'Crews',
                  'Roles',
                  'Role Privileges'
                ]
              },
              {
                group: 'Work Order',
                children: [
                  'Work Order Master',
                  'SLA',
                  'Status Reasons',
                  'Customer Types',
                  'Dynamic Forms',
                  'Pricing Model'
                ]
              },
              {
                group: 'Scheduling',
                children: [
                  'Regions',
                  'Zones',
                  'Skills',
                  'Certifications',
                  'Holidays',
                  'Scheduling Preferences',
                  'Technician Preference'
                ]
              },
              {
                group: 'Email & SMS',
                children: [
                  'Auto SMS Templates',
                  'Auto Email Templates',
                  'Auto Messaging Template'
                ]
              },
              {
                group: 'Inventory',
                children: [
                  'Brand',
                  'Model',
                  'Warehouse',
                  'Location',
                  'Bin',
                  'Parts',
                  'Part Category'
                ]
              },
              {
                group: 'Setup',
                children: [
                  'Company Master',
                  'System Settings',
                  'Event Trigger',
                  'Custom Fields',
                  'Custom View',
                  'Client Portal Logins',
                  'Tax Master',
                  'Zip Codes',
                  'Import Master Data',
                  'Work Flow',
                  'Security Policy'
                ]
              }
            ];

            const adminTree = currentRole.isSuperAdmin
              ? rawAdminTree
              : rawAdminTree
                  .map(g => ({
                    group: g.group,
                    children: g.children.filter(c => canViewFeature(c))
                  }))
                  .filter(g => g.children.length > 0);

            // COLLAPSED NARROW WHITE ICON STRIP (w-11, frame_011 - frame_085 & frame_111 - frame_112)
            if (isSubDrawerCollapsed) {
              const stripItems =
                activePrimaryMenu === 'ADMINISTRATION'
                  ? adminTree.flatMap(g =>
                      expandedAdminGroup === g.group
                        ? [
                            { label: g.group, isParent: true, group: g.group },
                            ...g.children.map(c => ({
                              label: c,
                              isParent: false,
                              group: g.group
                            }))
                          ]
                        : [{ label: g.group, isParent: true, group: g.group }]
                    )
                  : (subMenusByPrimary[activePrimaryMenu] || []).map(label => ({
                      label,
                      isParent: true,
                      group: undefined
                    }));

              return (
                <div className="w-11 bg-white border-r border-slate-200 shadow-xs z-20 flex flex-col justify-between py-2.5 items-center shrink-0 select-none">
                  <div className="flex flex-col gap-1.5 items-center w-full">
                    {stripItems.map(entry => {
                      const isSelected = activeSubMenuLabel === entry.label;
                      return (
                        <div key={`${entry.group || ''}-${entry.label}`} className="relative group">
                          <button
                            onClick={() => {
                              if (
                                activePrimaryMenu === 'ADMINISTRATION' &&
                                entry.isParent
                              ) {
                                setExpandedAdminGroup(entry.label);
                                setIsSubDrawerCollapsed(false);
                              } else {
                                handleSelectVideoSubMenu(
                                  activePrimaryMenu,
                                  entry.label,
                                  entry.group
                                );
                              }
                            }}
                            className={`w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-[#283891] bg-[#283891] text-white'
                                : entry.isParent
                                ? 'border-slate-500 text-slate-700 hover:border-[#283891] hover:text-[#283891]'
                                : 'w-5 h-5 border-slate-400 text-slate-500 hover:border-[#283891] hover:text-[#283891]'
                            }`}
                          >
                            {entry.isParent ? '=' : '-'}
                          </button>
                          {/* Exact Dark Blue Hover Tooltip Pill from frame_112.jpg */}
                          <div className="hidden group-hover:flex items-center absolute left-9 top-1/2 -translate-y-1/2 z-50 bg-[#283891] text-white text-[11px] font-semibold px-2.5 py-1 rounded shadow-lg whitespace-nowrap pointer-events-none">
                            {entry.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom » Button to Expand Secondary White Drawer */}
                  <button
                    onClick={() => setIsSubDrawerCollapsed(false)}
                    title="Expand Sub-Menu Drawer (»)"
                    className="w-7 h-7 rounded hover:bg-slate-100 text-[#283891] font-bold flex items-center justify-center cursor-pointer"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              );
            }

            // EXPANDED WHITE SUB-MENU DRAWER (w-64, menu_08.jpg - menu_29.jpg)
            return (
              <div className="w-64 bg-white border-r border-slate-200 shadow-md z-20 flex flex-col justify-between p-2.5 text-xs shrink-0 select-none">
                <div className="overflow-y-auto max-h-[calc(100vh-110px)] space-y-1 pr-1">
                  <div className="px-2 py-1.5 font-bold text-[#283891] border-b border-slate-200 mb-1.5 flex items-center justify-between">
                    <span>{activePrimaryMenu.replace('_', ' ')}</span>
                    <button
                      onClick={() => setIsSubDrawerCollapsed(true)}
                      title="Collapse Sub-Menu to Narrow Icon Strip («)"
                      className="text-slate-400 hover:text-[#283891] cursor-pointer"
                    >
                      <ChevronsLeft className="w-4 h-4" />
                    </button>
                  </div>

                  {activePrimaryMenu === 'ADMINISTRATION' ? (
                    /* 2-Level Expandable Administration Tree (menu_19 - menu_29) */
                    <div className="space-y-1">
                      {adminTree.map(groupObj => {
                        const isExpanded = expandedAdminGroup === groupObj.group;
                        return (
                          <div key={groupObj.group} className="space-y-0.5">
                            <button
                              onClick={() =>
                                setExpandedAdminGroup(
                                  isExpanded ? '' : groupObj.group
                                )
                              }
                              className={`w-full text-left px-2 py-1.5 rounded flex items-center justify-between font-bold cursor-pointer ${
                                isExpanded
                                  ? 'bg-blue-50/70 text-[#283891]'
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full border border-[#283891] flex items-center justify-center text-[10px] font-bold text-[#283891] shrink-0">
                                  =
                                </span>
                                <span>{groupObj.group}</span>
                              </div>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform ${
                                  isExpanded ? 'rotate-180 text-[#283891]' : 'text-slate-400'
                                }`}
                              />
                            </button>

                            {isExpanded && (
                              <div className="pl-5 space-y-0.5 py-0.5">
                                {groupObj.children.map(child => {
                                  const isChildActive = activeSubMenuLabel === child;
                                  return (
                                    <button
                                      key={child}
                                      onClick={() =>
                                        handleSelectVideoSubMenu(
                                          'ADMINISTRATION',
                                          child,
                                          groupObj.group
                                        )
                                      }
                                      className={`w-full text-left px-2 py-1.5 rounded flex items-center gap-2 cursor-pointer ${
                                        isChildActive
                                          ? 'bg-[#283891] text-white font-bold'
                                          : 'text-slate-600 hover:bg-slate-100 hover:text-[#283891]'
                                      }`}
                                    >
                                      <span
                                        className={`w-4 h-4 rounded-full border flex items-center justify-center text-[9px] shrink-0 ${
                                          isChildActive
                                            ? 'border-white text-white'
                                            : 'border-slate-400 text-slate-500'
                                        }`}
                                      >
                                        -
                                      </span>
                                      <span className="truncate">{child}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Standard 1-Level Sub-Menu List with (=) Circle Icons (menu_08 - menu_17) */
                    <div className="space-y-1">
                      {(subMenusByPrimary[activePrimaryMenu] || []).map(subItem => {
                        const isSelected = activeSubMenuLabel === subItem;
                        return (
                          <button
                            key={subItem}
                            onClick={() =>
                              handleSelectVideoSubMenu(activePrimaryMenu, subItem)
                            }
                            className={`w-full text-left px-2.5 py-2 rounded flex items-center gap-2.5 cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-blue-50 text-[#283891] font-bold'
                                : 'text-slate-700 hover:bg-slate-100 font-medium'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                isSelected
                                  ? 'border-[#283891] bg-[#283891] text-white'
                                  : 'border-slate-500 text-slate-600'
                              }`}
                            >
                              =
                            </span>
                            <span className="truncate">{subItem}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Bottom « Collapse Button matching Video Secondary Drawer */}
                <div className="pt-2 border-t border-slate-200 flex items-center justify-end">
                  <button
                    onClick={() => setIsSubDrawerCollapsed(true)}
                    title="Collapse Sub-Menu Drawer to Icon Strip («)"
                    className="px-2 py-1 rounded hover:bg-slate-100 text-[#283891] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })()}

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          {/* Quick Multi-Login & Phase 1 Quick Jump Ribbon */}
          <div className="mb-4 bg-white border border-slate-200 rounded-lg px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shadow-2xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-[#283891] mr-1">Multi-Login Personas:</span>
              {users.slice(0, 6).map(u => {
                const isCurrent = u.id === currentUser.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => handleSelectUser(u)}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-[#283891] text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {u.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">Tenant:</span>
              <select
                value={currentTenantId}
                onChange={e => setCurrentTenantId(Number(e.target.value))}
                className="px-2 py-1 border border-slate-300 rounded text-xs font-semibold text-[#283891] bg-slate-50"
              >
                {tenants.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {deviceMode === 'DESKTOP' ? (
            videoSubRoute === 'ENTERPRISE_REPORTS' ? (
              <EnterpriseReportsCenter
                initialCategory={activeReportCategory}
                initialSubReport={activeReportSubFilter}
                workOrders={tenantWorkOrders}
                customers={tenantCustomers}
                sites={tenantSites}
                technicians={tenantTechnicians}
                workOrderMaster={workOrderMaster}
                auditLogs={tenantAuditLogs}
                onOpenWorkOrder={woId => {
                  setSelectedWorkOrderId(woId);
                  setActivePrimaryMenu('WORK_ORDER');
                  setActiveSubMenuLabel('Manage Work Orders');
                  navigateToVideoScreen('WORK_ORDER_DETAILS', 'WORK_ORDERS');
                }}
                onNavigateToModule={(primary, item, subGroup) =>
                  handleSelectVideoSubMenu(primary, item, subGroup)
                }
              />
            ) : activeEnterpriseModule ? (
              <VideoEnterpriseModulesHub
                target={activeEnterpriseModule}
                onSelectTarget={target => {
                  setActiveEnterpriseModule(target);
                  setActiveSubMenuLabel(target.item);
                }}
                workOrders={tenantWorkOrders}
                customers={tenantCustomers}
                sites={tenantSites}
                technicians={tenantTechnicians}
                onCreateWorkOrder={handleCreateWorkOrder}
                onTransitionStatus={handleTransitionWorkOrderStatus}
                onOpenWorkOrderDetails={woId => {
                  setSelectedWorkOrderId(woId);
                  setActivePrimaryMenu('WORK_ORDER');
                  setActiveSubMenuLabel('Manage Work Orders');
                  navigateToVideoScreen('WORK_ORDER_DETAILS', 'WORK_ORDERS');
                }}
                onCreateCustomer={async (cust, site) => {
                  await handleCreateCustomerAndSite({
                    companyName: cust.companyName,
                    contactName: cust.contactName,
                    phone: cust.phone,
                    email: cust.email,
                    siteName: site.siteName,
                    address: site.address,
                    city: site.city,
                    accessNotes: 'Main Engineering Gate'
                  });
                }}
                onOpenRolePrivileges={() =>
                  handleSelectVideoSubMenu(
                    'ADMINISTRATION',
                    'Role Privileges',
                    'Users & Technicians'
                  )
                }
                onOpenWorkOrderMaster={() =>
                  handleSelectVideoSubMenu(
                    'ADMINISTRATION',
                    'Work Order Master',
                    'Work Order'
                  )
                }
                onNewAppointmentForCustomer={() => {
                  handleSelectVideoSubMenu('WORK_ORDER', 'Create Work Order');
                }}
                onOpenReports={handleOpenEnterpriseReports}
              />
            ) : (
            <>
              {/* ===============================================================
                  HOME SCREEN (Exact 6-Tile Launcher from min_01.jpg & min_43.jpg)
                 =============================================================== */}
              {activeScreen === 'COMMAND_CENTER' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-6 sm:p-8">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-8">
                      <h1 className="text-lg font-bold text-[#283891]">Home</h1>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() =>
                            navigateToVideoScreen('WIREFRAME_V1_COMPARISON', 'ARCHITECTURE_RLS')
                          }
                          className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Wireframes (Web / iOS / Android)</span>
                        </button>
                        <button
                          onClick={() =>
                            handleSelectVideoSubMenu('REPORTS', 'Technician Reports')
                          }
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <BarChart3 className="w-3.5 h-3.5" />
                          <span>Enterprise Reports &amp; BI</span>
                        </button>
                        <button
                          onClick={() =>
                            handleSelectVideoSubMenu('WORK_ORDER', 'Create Work Order')
                          }
                          className="px-3.5 py-1.5 bg-[#283891] text-white rounded text-xs font-semibold cursor-pointer"
                        >
                          + Create Work Order (4-Step Wizard)
                        </button>
                        <button
                          onClick={() =>
                            handleSelectVideoSubMenu('WORK_ORDER', 'Quick Work Order')
                          }
                          className="px-3.5 py-1.5 border border-[#283891] text-[#283891] rounded text-xs font-semibold cursor-pointer"
                        >
                          + Quick Work Order
                        </button>
                      </div>
                    </div>

                    {/* 6 Iconic Centered Launcher Tiles (3x2 Grid - min_01.jpg) */}
                    <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-3 gap-y-12 gap-x-8 py-6">
                      {[
                        {
                          title: 'Manage Technician Jobs',
                          icon: Wrench,
                          onClick: () =>
                            handleSelectVideoSubMenu('TECHNICIAN', 'Technician Jobs')
                        },
                        {
                          title: 'Manage Work Orders',
                          icon: FileText,
                          onClick: () =>
                            handleSelectVideoSubMenu('WORK_ORDER', 'Manage Work Orders')
                        },
                        {
                          title: 'Manage Customers',
                          icon: UserIcon,
                          onClick: () =>
                            handleSelectVideoSubMenu('CUSTOMER', 'Manage Customers')
                        },
                        {
                          title: 'Live Map',
                          icon: MapPin,
                          onClick: () =>
                            handleSelectVideoSubMenu('LIVE_MAP', 'Status Based Live Map')
                        },
                        {
                          title: 'Technician Availability',
                          icon: Wrench,
                          onClick: () =>
                            handleSelectVideoSubMenu('TECHNICIAN', 'Technician Availability')
                        },
                        {
                          title: 'Dispatch Board',
                          icon: Calendar,
                          onClick: () =>
                            handleSelectVideoSubMenu('DISPATCH', 'Dispatch Board')
                        }
                      ].map(tile => {
                        const Icon = tile.icon;
                        return (
                          <button
                            key={tile.title}
                            onClick={tile.onClick}
                            className="flex flex-col items-center justify-center group cursor-pointer p-4 rounded-xl hover:bg-blue-50/50 transition-all"
                          >
                            <div className="w-16 h-16 rounded-2xl border-2 border-slate-300 group-hover:border-[#283891] flex items-center justify-center text-slate-400 group-hover:text-[#283891] transition-colors mb-3 bg-white shadow-2xs">
                              <Icon className="w-9 h-9 stroke-[1.5]" />
                            </div>
                            <span className="text-sm font-medium text-slate-600 group-hover:text-[#283891]">
                              {tile.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Executive KPI & V1 Command Center Summary Underneath */}
                  <CommandCenter
                    workOrders={tenantWorkOrders}
                    technicians={tenantTechnicians}
                    customers={tenantCustomers}
                    sites={tenantSites}
                    onSelectWorkOrder={wo => {
                      setSelectedWorkOrderId(wo.id);
                      navigateToVideoScreen('WORK_ORDER_DETAILS', 'WORK_ORDERS');
                    }}
                    onNavigateToDispatch={() =>
                      navigateToVideoScreen('DISPATCH_BOARD_VIEW', 'DISPATCH_BOARD')
                    }
                  />
                </div>
              )}

              {/* ===============================================================
                  PHASE 1 WORK ORDER MANAGEMENT SUITE (Video Screens)
                 =============================================================== */}
              {activeScreen === 'WORK_ORDERS' && (
                <VideoWorkOrderManagementSuite
                  subRoute={
                    [
                      'WORK_ORDER_MASTER',
                      'QUICK_WORK_ORDER',
                      'CREATE_WORK_ORDER',
                      'MANAGE_WORK_ORDERS',
                      'WORK_ORDER_DETAILS',
                      'AUTHORIZE_WORK_ORDERS',
                      'BULK_UPLOAD_ATTACHMENTS',
                      'TECHNICIAN_JOBS'
                    ].includes(videoSubRoute)
                      ? videoSubRoute
                      : 'MANAGE_WORK_ORDERS'
                  }
                  setSubRoute={setVideoSubRoute}
                  workOrders={tenantWorkOrders}
                  workOrderMaster={workOrderMaster}
                  customers={tenantCustomers}
                  sites={tenantSites}
                  technicians={tenantTechnicians}
                  selectedWorkOrderId={selectedWorkOrderId}
                  setSelectedWorkOrderId={setSelectedWorkOrderId}
                  canAdd={woPerm.add}
                  canEdit={woPerm.edit}
                  canUpdate={woPerm.update}
                  canDelete={woPerm.delete}
                  onCreateWorkOrderMaster={handleCreateWorkOrderMaster}
                  onUpdateWorkOrderMaster={handleUpdateWorkOrderMaster}
                  onDeleteWorkOrderMaster={handleDeleteWorkOrderMaster}
                  onCreateWorkOrder={handleCreateWorkOrder}
                  onUpdateWorkOrder={handleUpdateWorkOrder}
                  onTransitionStatus={handleTransitionWorkOrderStatus}
                  onDeleteWorkOrder={handleDeleteWorkOrder}
                  onScheduleDispatch={handleBookAssignment}
                  onAuthorizeWorkOrders={handleAuthorizeWorkOrders}
                  onBulkUploadAttachments={handleBulkUploadAttachments}
                  onOpenReports={handleOpenEnterpriseReports}
                />
              )}

              {/* ===============================================================
                  DISPATCH BOARD
                 =============================================================== */}
              {activeScreen === 'DISPATCH_BOARD' && (
                <DispatchBoard
                  workOrders={tenantWorkOrders}
                  technicians={tenantTechnicians}
                  customers={tenantCustomers}
                  sites={tenantSites}
                  assignments={tenantAssignments}
                  onBookAssignment={handleBookAssignment}
                  onSelectWorkOrder={wo => {
                    setSelectedWorkOrderId(wo.id);
                    navigateToVideoScreen('WORK_ORDER_DETAILS', 'WORK_ORDERS');
                  }}
                />
              )}

              {/* ===============================================================
                  PARTNER MOBILE APP VIEW
                 =============================================================== */}
              {activeScreen === 'TECHNICIAN_MOBILE' && (
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg text-xs text-blue-900 flex flex-wrap items-center justify-between gap-3">
                    <span>
                      Testing <strong>FieldPlus Partner Mobile App</strong> for{' '}
                      <strong>{activeTech?.displayName}</strong>. Switch to Web Technician Job
                      Details (SLA Countdowns) or test inside iOS / Android hardware frames.
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigateToVideoScreen('TECHNICIAN_JOBS', 'WORK_ORDERS')}
                        className="px-3 py-1.5 bg-[#283891] text-white rounded font-bold cursor-pointer"
                      >
                        Open Web Job Details (SLA Clocks)
                      </button>
                      <button
                        onClick={() => setDeviceMode('MOBILE_IOS')}
                        className="px-3 py-1.5 bg-slate-800 text-white rounded font-bold cursor-pointer"
                      >
                        iPhone 16 Pro Frame
                      </button>
                      <button
                        onClick={() => setDeviceMode('MOBILE_ANDROID')}
                        className="px-3 py-1.5 bg-slate-900 text-white rounded font-bold cursor-pointer"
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

              {/* ===============================================================
                  ROLES & PRIVILEGES MATRIX (All 92 Video Features)
                 =============================================================== */}
              {activeScreen === 'ROLES_PRIVILEGES' && (
                <RolesAndPrivilegesView
                  roles={roles}
                  users={users}
                  tenants={tenants}
                  screenCatalog={screenCatalog}
                  initialSubTab={
                    activeSubMenuLabel === 'Roles' ? 'ROLES_MASTER' : 'FEATURE_PRIVILEGES'
                  }
                  canAdd={rolesPerm.add}
                  canEdit={rolesPerm.edit}
                  canUpdate={rolesPerm.update}
                  canDelete={rolesPerm.delete}
                  onCreateRole={handleCreateRole}
                  onUpdateRole={handleUpdateRole}
                  onDeleteRole={handleDeleteRole}
                  onUpdateUserRole={handleUpdateUserRole}
                  onNavigateToFeature={(feat: FeatureCatalogItem) => {
                    if (feat.featureName === 'Partner Mobile App (iOS & Android)') {
                      setActiveScreen('TECHNICIAN_MOBILE');
                      return;
                    }
                    if (feat.moduleKey === 'FSM_ASSIST') {
                      openEnterpriseModule({
                        category: 'FSM_ASSIST',
                        item: feat.featureName
                      });
                      return;
                    }
                    if (feat.featureName === 'Work Order Details') {
                      setActivePrimaryMenu('WORK_ORDER');
                      navigateToVideoScreen('WORK_ORDER_DETAILS', 'WORK_ORDERS');
                      return;
                    }
                    if (feat.featureName === 'Technician Job Details (SLA Clocks)') {
                      setActivePrimaryMenu('TECHNICIAN');
                      navigateToVideoScreen('TECHNICIAN_JOBS', 'WORK_ORDERS');
                      return;
                    }
                    handleSelectVideoSubMenu(
                      feat.moduleKey as any,
                      feat.featureName,
                      feat.subGroup
                    );
                  }}
                />
              )}

              {/* ===============================================================
                  TENANTS & COMPANIES
                 =============================================================== */}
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

              {/* ===============================================================
                  USERS & TECHNICIANS
                 =============================================================== */}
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

              {/* ===============================================================
                  CUSTOMERS & SITES
                 =============================================================== */}
              {activeScreen === 'CUSTOMERS_SITES' && (
                <CustomersAndSitesView
                  customers={tenantCustomers}
                  sites={tenantSites}
                  currentTenantId={currentTenantId}
                  canAdd={custPerm.add}
                  onCreateCustomerAndSite={handleCreateCustomerAndSite}
                />
              )}

              {/* ===============================================================
                  V1 WIREFRAME, BACKUP & ARCHITECTURE VIEW
                 =============================================================== */}
              {activeScreen === 'ARCHITECTURE_RLS' && (
                <div className="space-y-8">
                  <WireframeAndBackupView
                    onNavigateSubRoute={navigateToVideoScreen}
                    onSwitchDeviceMode={setDeviceMode}
                  />
                  <ArchitectureExplorer />
                </div>
              )}
            </>
            )
          ) : (
            /* Mobile Simulator Mode (iOS / Android Device Chassis) */
            <MobileDeviceFrame deviceMode={deviceMode} onChangeDeviceMode={setDeviceMode}>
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
      </div>

      {/* =====================================================================
          4. FLOATING TECHNICIAN LIVE CHAT DRAWER (Jack Smith - min_42.jpg & min_54.jpg)
         ===================================================================== */}
      {isChatOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-96 h-96 bg-white border border-slate-300 rounded-lg shadow-2xl flex overflow-hidden text-xs">
          {/* Left Cyan Rail inside Chat (min_42.jpg) */}
          <div className="w-12 bg-[#5bc0be] text-white flex flex-col items-center py-3 gap-4">
            <div className="w-8 h-8 rounded-full bg-white text-[#283891] font-bold flex items-center justify-center relative">
              AF
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute -bottom-0.5 -right-0.5 border border-white" />
            </div>
            <MessageSquare className="w-5 h-5 text-white" />
          </div>

          {/* Right Chat Conversation */}
          <div className="flex-1 flex flex-col bg-[#f8fafc]">
            <div className="bg-white px-3 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#283891] text-white font-bold flex items-center justify-center">
                  JS
                </div>
                <div>
                  <div className="font-bold text-slate-800">Jack Smith</div>
                  <div className="text-[10px] text-emerald-600 font-semibold">Online · RAK Z01</div>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-3 space-y-2.5 overflow-y-auto">
              {chatMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${m.isSelf ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`px-3 py-1.5 rounded-lg max-w-[80%] ${
                      m.isSelf
                        ? 'bg-[#283891] text-white'
                        : 'bg-slate-200/80 text-slate-800'
                    }`}
                  >
                    <div>{m.text}</div>
                    <div
                      className={`text-[9px] mt-0.5 ${
                        m.isSelf ? 'text-blue-200' : 'text-slate-500'
                      }`}
                    >
                      {m.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                setChatMessages(prev => [
                  ...prev,
                  {
                    sender: currentUser.name,
                    text: chatInput,
                    time: new Date().toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    }),
                    isSelf: true
                  }
                ]);
                setChatInput('');
              }}
              className="p-2 bg-white border-t border-slate-200 flex items-center gap-1.5"
            >
              <input
                type="text"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Type Message Here"
                className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded-full text-xs focus:outline-none focus:border-[#283891]"
              />
              <button
                type="submit"
                className="w-7 h-7 rounded-full bg-[#5bc0be] text-white flex items-center justify-center cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}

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
        onCreateWorkOrder={async data => {
          await handleCreateWorkOrder(data);
        }}
      />
    </div>
  );
}
