import React, { useState, useEffect } from 'react';
import {
  WorkOrder,
  WorkOrderStatus,
  PriorityLevel,
  Customer,
  Site,
  Technician,
  WorkOrderMasterItem,
  WorkOrderJobTask,
  WorkOrderPricingLine,
  WorkOrderVendorCostLine,
  VideoSubRoute
} from '../types/fsm';
import {
  Search,
  Plus,
  Check,
  X,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  User as UserIcon,
  Phone,
  Mail,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Wrench,
  ShieldCheck,
  Navigation,
  Star,
  MoreVertical,
  Building2,
  Sliders,
  Paperclip,
  ArrowLeft,
  Eye
} from 'lucide-react';

interface VideoWorkOrderSuiteProps {
  subRoute: VideoSubRoute;
  setSubRoute: (route: VideoSubRoute) => void;
  workOrders: WorkOrder[];
  workOrderMaster: WorkOrderMasterItem[];
  customers: Customer[];
  sites: Site[];
  technicians: Technician[];
  selectedWorkOrderId: number | null;
  setSelectedWorkOrderId: (id: number | null) => void;
  canAdd: boolean;
  canEdit: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onCreateWorkOrderMaster: (item: Partial<WorkOrderMasterItem>) => Promise<WorkOrderMasterItem>;
  onUpdateWorkOrderMaster: (id: number, item: Partial<WorkOrderMasterItem>) => Promise<WorkOrderMasterItem>;
  onDeleteWorkOrderMaster: (id: number) => Promise<void>;
  onCreateWorkOrder: (payload: any) => Promise<{ workOrder: WorkOrder }>;
  onUpdateWorkOrder: (id: number, payload: Partial<WorkOrder>) => Promise<void>;
  onTransitionStatus: (
    woId: number,
    newStatus: WorkOrderStatus,
    reason?: string,
    techId?: number
  ) => Promise<void>;
  onDeleteWorkOrder: (id: number) => Promise<void>;
  onScheduleDispatch: (
    workOrderId: number,
    technicianId: number,
    startHour: number,
    durationHours: number
  ) => Promise<{ success: boolean; error?: string }>;
  onAuthorizeWorkOrders: (
    workOrderIds: number[],
    decision: 'AUTHORIZED' | 'DECLINED'
  ) => Promise<void>;
  onBulkUploadAttachments: (payload: {
    workOrderIds: number[];
    fileName: string;
    fileType: string;
    sizeKb: number;
  }) => Promise<void>;
  onOpenReports?: (category?: string, subReport?: string) => void;
}

export const VideoWorkOrderManagementSuite: React.FC<VideoWorkOrderSuiteProps> = ({
  subRoute,
  setSubRoute,
  workOrders,
  workOrderMaster,
  customers,
  sites,
  technicians,
  selectedWorkOrderId,
  setSelectedWorkOrderId,
  canAdd,
  canEdit,
  canUpdate,
  canDelete,
  onCreateWorkOrderMaster,
  onUpdateWorkOrderMaster,
  onDeleteWorkOrderMaster,
  onCreateWorkOrder,
  onUpdateWorkOrder,
  onTransitionStatus,
  onDeleteWorkOrder,
  onScheduleDispatch,
  onAuthorizeWorkOrders,
  onBulkUploadAttachments,
  onOpenReports
}) => {
  // Active Work Order for Details / Technician Job Details
  const activeWo =
    workOrders.find(w => w.id === selectedWorkOrderId) || workOrders[0] || null;

  // Sub-navigation ribbon inside Work Order Management (Phase 1)
  const phase1Tabs: { id: VideoSubRoute; label: string }[] = [
    { id: 'MANAGE_WORK_ORDERS', label: 'Manage Work Orders' },
    { id: 'CREATE_WORK_ORDER', label: 'Create Work Order (4-Step)' },
    { id: 'QUICK_WORK_ORDER', label: 'Quick Work Order' },
    { id: 'WORK_ORDER_DETAILS', label: 'Work Order Details' },
    { id: 'AUTHORIZE_WORK_ORDERS', label: 'Authorize Customer WOs' },
    { id: 'BULK_UPLOAD_ATTACHMENTS', label: 'Bulk Upload Attachments' },
    { id: 'WORK_ORDER_MASTER', label: 'Setup: Work Order Master' },
    { id: 'TECHNICIAN_JOBS', label: 'Technician Job Details' }
  ];

  // ============================================================================
  // 1. SETUP -> WORK ORDER MASTER STATE (min_08.jpg & min_35.jpg)
  // ============================================================================
  const [masterSearch, setMasterSearch] = useState('');
  const [editingMasterItem, setEditingMasterItem] = useState<Partial<WorkOrderMasterItem> | null>(
    null
  );

  // ============================================================================
  // 2. CREATE WORK ORDER (4-STEP WIZARD) & QUICK WORK ORDER STATE (min_10 - min_14)
  // ============================================================================
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [skipEquipment, setSkipEquipment] = useState<boolean>(true);
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<number>(customers[0]?.id || 1);
  const [selectedSiteId, setSelectedSiteId] = useState<number>(sites[0]?.id || 1);
  const [selectedEquipmentIds, setSelectedEquipmentIds] = useState<string[]>(['EQ-KEO-01']);

  const [woCategory, setWoCategory] = useState<string>('Installation');
  const [woPriority, setWoPriority] = useState<PriorityLevel>('HIGH');
  const [woVendor, setWoVendor] = useState<string>('FieldPlus Tech');
  const [woRefNumber, setWoRefNumber] = useState<string>('REF-KEO-2026-09');
  const [woPoNumber, setWoPoNumber] = useState<string>('PO-RAK-88412');
  const [woCallerName, setWoCallerName] = useState<string>('Tariq Al Qasimi');
  const [woCallerPhone, setWoCallerPhone] = useState<string>('+971-50-441-9200');
  const [woNteLimitAed, setWoNteLimitAed] = useState<number>(3500);
  const [isEditingProjectName, setIsEditingProjectName] = useState<boolean>(false);
  const [woProjectName, setWoProjectName] = useState<string>(
    'RAK Infrastructure & HVAC Modernization'
  );
  const [woPreferredDate, setWoPreferredDate] = useState<string>('2026-10-25');
  const [woPreferredSlot, setWoPreferredSlot] = useState<string>('12:30 PM - 02:00 PM');
  const [woSlotMode, setWoSlotMode] = useState<'SLOT' | 'ARRIVAL'>('SLOT');
  const [woAutoSchedule, setWoAutoSchedule] = useState<boolean>(true);
  const [quickPickSearch, setQuickPickSearch] = useState<string>('');
  const [mapMode, setMapMode] = useState<'MAP' | 'SATELLITE'>('MAP');

  const [wizardTasks, setWizardTasks] = useState<WorkOrderJobTask[]>([
    {
      taskNumber: 1,
      jobNumber: '4051718',
      workType: 'AC System Installation',
      workRequest: 'Vent hood',
      durationDays: 0,
      durationHours: 1,
      durationMins: 30,
      durationLabel: '0d 1h 30m',
      qty: 1,
      preferredDate: '2026-10-25',
      preferredSlot: '12:30 PM - 02:00 PM'
    },
    {
      taskNumber: 2,
      jobNumber: '4051719',
      workType: 'AC System Installation',
      workRequest: 'AC System Installation',
      durationDays: 0,
      durationHours: 1,
      durationMins: 30,
      durationLabel: '0d 1h 30m',
      qty: 1,
      preferredDate: '2026-10-25',
      preferredSlot: '12:30 PM - 02:00 PM'
    },
    {
      taskNumber: 3,
      jobNumber: '4051720',
      workType: 'Ventilator Unit Installation',
      workRequest: 'Ventilator Unit Installation',
      durationDays: 0,
      durationHours: 1,
      durationMins: 30,
      durationLabel: '0d 1h 30m',
      qty: 1,
      preferredDate: '2026-10-25',
      preferredSlot: '12:30 PM - 02:00 PM'
    }
  ]);

  const [wizardPricing, setWizardPricing] = useState<WorkOrderPricingLine[]>([
    {
      id: 'WPR-1',
      description: 'Vent hood',
      chargeTo: 'Customer & Technician',
      taskNumber: 1,
      warranty: 'No',
      unit: 'Each',
      qty: 1,
      unitPrice: 10.0,
      discount: 0,
      subTotal: 10.0
    },
    {
      id: 'WPR-2',
      description: 'AC System Installation',
      chargeTo: 'Customer & Technician',
      taskNumber: 2,
      warranty: 'No',
      unit: 'Each',
      qty: 1,
      unitPrice: 250.0,
      discount: 0,
      subTotal: 250.0
    },
    {
      id: 'WPR-3',
      description: 'Ventilator Unit Installation',
      chargeTo: 'Customer & Technician',
      taskNumber: 3,
      warranty: 'No',
      unit: 'Each',
      qty: 1,
      unitPrice: 250.0,
      discount: 0,
      subTotal: 250.0
    }
  ]);

  const [wizardVendorCosts, setWizardVendorCosts] = useState<WorkOrderVendorCostLine[]>([
    {
      id: 'WVC-1',
      description: 'Ventilator Unit Installation',
      unit: 'Each',
      qty: 1,
      vendorCost: 50.0,
      adjustment: 0,
      remarks: '',
      vendorCostAfterAdjustment: 50.0
    }
  ]);

  const [woSpecialInstructions, setWoSpecialInstructions] = useState<string>(
    'Report to Main Engineering Gate in Ras Al Khaimah with ID badge.'
  );
  const [woServiceNotes, setWoServiceNotes] = useState<string>(
    'Verify static pressure and airflow across all rooftop ducts.'
  );

  // Created Work Order Success Modal (min_14.jpg)
  const [createdSuccessWo, setCreatedSuccessWo] = useState<WorkOrder | null>(null);

  // ============================================================================
  // 3. RIGHT SLIDE-OVER DRAWERS STATE (min_13, min_16, min_18, min_32)
  // ============================================================================
  const [activeDrawer, setActiveDrawer] = useState<
    'NONE' | 'EDIT_JOB' | 'SCHEDULE_APPOINTMENT' | 'VENDOR_ADJUSTMENT' | 'ADD_PRICING'
  >('NONE');

  // Edit Job Drawer fields (min_18.jpg)
  const [editJobData, setEditJobData] = useState<WorkOrderJobTask>({
    taskNumber: 1,
    jobNumber: '4051714',
    workType: 'AC System Installation',
    workRequest: 'Vent hood',
    durationDays: 0,
    durationHours: 1,
    durationMins: 30,
    durationLabel: '0d 1h 30m',
    qty: 1,
    preferredDate: '2026-10-25',
    preferredSlot: '12:30 PM - 02:00 PM',
    customField: ''
  });

  // Schedule Appointment Drawer fields (min_16.jpg)
  const [schedPrefs, setSchedPrefs] = useState({
    skill: true,
    region: true,
    workType: true,
    certification: false,
    overtimeSlots: false,
    capacity: false,
    crew: false
  });
  const [schedRadiusKm, setSchedRadiusKm] = useState<number>(200);
  const [schedSortBy, setSchedSortBy] = useState<'Travel Time' | 'Distance' | 'Rating'>(
    'Travel Time'
  );
  const [selectedCandidateTechId, setSelectedCandidateTechId] = useState<number>(
    technicians[0]?.id || 1
  );
  const [schedStartHour, setSchedStartHour] = useState<number>(12);
  const [schedFeedback, setSchedFeedback] = useState<string | null>(null);

  // Vendor Payment Adjustment Drawer fields (min_13.jpg)
  const [adjustingVendorLine, setAdjustingVendorLine] = useState<{
    isWizard: boolean;
    lineId: string;
    adjustmentType: 'Price' | 'Flat';
    vendorCost: number;
    adjustment: number;
    remarks: string;
  } | null>(null);

  // Add Pricing Drawer fields (min_32.jpg)
  const [newPricingForm, setNewPricingForm] = useState<{
    chargeTo: 'Customer & Technician' | 'Customer Only' | 'Warranty';
    description: string;
    taskNumber: number;
    warranty: 'Yes' | 'No';
    unit: 'Each' | 'Hour' | 'Lot';
    qty: number;
    unitPrice: number;
  }>({
    chargeTo: 'Customer & Technician',
    description: 'Additional Charges',
    taskNumber: 1,
    warranty: 'No',
    unit: 'Each',
    qty: 1,
    unitPrice: 120
  });

  // ============================================================================
  // 4. AUTHORIZE CUSTOMER WORK ORDERS & BULK ATTACHMENTS STATE (min_17 & min_19)
  // ============================================================================
  const [selectedAuthWoIds, setSelectedAuthWoIds] = useState<number[]>([5, 9]);
  const [authSearch, setAuthSearch] = useState('');
  const [bulkFilterCategory, setBulkFilterCategory] = useState('ALL');
  const [bulkFilterStatus, setBulkFilterStatus] = useState('ALL');
  const [bulkFilterBrand, setBulkFilterBrand] = useState('ALL');
  const [bulkFilterWorkType, setBulkFilterWorkType] = useState('ALL');
  const [bulkFilterCustType, setBulkFilterCustType] = useState('ALL');
  const [bulkFilterModel, setBulkFilterModel] = useState('ALL');
  const [bulkFilterProject, setBulkFilterProject] = useState('ALL');
  const [bulkFilterDateFrom, setBulkFilterDateFrom] = useState('2024-06-01');
  const [bulkFilterDateTo, setBulkFilterDateTo] = useState('2026-12-31');
  const [bulkFileName, setBulkFileName] = useState('RAK_HVAC_Safety_Compliance_Spec_v2.pdf');
  const [uploadHistory, setUploadHistory] = useState<
    { id: string; fileName: string; jobCount: number; uploadedAt: string }[]
  >([
    {
      id: 'UP-101',
      fileName: 'KEO_Floorplan_RAK_Sector1.pdf',
      jobCount: 3,
      uploadedAt: '14/06/2024 02:15 PM'
    }
  ]);

  // Work Order Details Notes & Attachments Interactive State
  const [woNoteDraft, setWoNoteDraft] = useState('');
  const [woNotesList, setWoNotesList] = useState<
    { id: string; author: string; role: string; text: string; createdAt: string }[]
  >([
    {
      id: 'NT-1',
      author: 'Admin FieldPlus',
      role: 'Super Admin',
      text: 'Verify static pressure and airflow across all rooftop ducts. Report to Main Engineering Gate with ID badge.',
      createdAt: '14/06/2024 10:15 AM'
    },
    {
      id: 'NT-2',
      author: 'Jack Smith',
      role: 'Field Technician',
      text: 'Arrived on site at KEO Ras Al Khaimah. Rooftop crane access confirmed with site supervisor.',
      createdAt: '14/06/2024 02:35 PM'
    }
  ]);

  // ============================================================================
  // 5. TECHNICIAN JOB DETAILS COUNTDOWN & STATUS STATE (min_30.jpg)
  // ============================================================================
  const [countdownSecs, setCountdownSecs] = useState<number>(6 * 3600 + 30 * 60 + 53);
  const [techStatusSelection, setTechStatusSelection] = useState<
    'EN_ROUTE' | 'ON_SITE' | 'RESOLVED' | 'ON_HOLD'
  >('ON_SITE');
  const [techReason, setTechReason] = useState<string>('');
  const [techRemarks, setTechRemarks] = useState<string>('AC duct pressure verified at 450 Pa.');
  const [actualTravelMiles, setActualTravelMiles] = useState<number>(1.56);
  const [actualWorkedHrs, setActualWorkedHrs] = useState<number>(1);
  const [actualWorkedMins, setActualWorkedMins] = useState<number>(30);
  const [techBottomTab, setTechBottomTab] = useState<
    | 'CHECK_LIST'
    | 'FORMS'
    | 'PARTS'
    | 'ADDITIONAL_CHARGES'
    | 'PREVIOUS_JOBS'
    | 'SERIAL_NO'
    | 'TAG_NO'
    | 'LOGS'
  >('CHECK_LIST');
  const [techChecklistItems, setTechChecklistItems] = useState([
    {
      id: 'CHK-01',
      step: '1. Verify LOTO (Lock-Out Tag-Out) Electrical Isolation on 400V Breaker',
      category: 'Safety',
      passed: true
    },
    {
      id: 'CHK-02',
      step: '2. Inspect Rooftop Exhaust Vent Hood & Curb Seal Integrity',
      category: 'Mechanical',
      passed: true
    },
    {
      id: 'CHK-03',
      step: '3. Calibrate Supply & Return Air Duct Static Pressure (Target: 450 Pa)',
      category: 'Diagnostics',
      passed: true
    },
    {
      id: 'CHK-04',
      step: '4. Capture Customer Sign-Off & Affix QR Asset Tag on Control Panel',
      category: 'Verification',
      passed: true
    }
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSecs(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (totalSeconds: number) => {
    const days = Math.floor(totalSeconds / 86400);
    const hrs = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return {
      days: String(days).padStart(2, '0'),
      hrs: String(hrs).padStart(2, '0'),
      mins: String(mins).padStart(2, '0'),
      secs: String(secs).padStart(2, '0')
    };
  };

  const respTimer = formatCountdown(countdownSecs);
  const resoTimer = formatCountdown(countdownSecs + 3 * 3600 + 53 * 60 + 25);

  // Sync customer site when customer changes
  const selectedCustomer =
    customers.find(c => c.id === selectedCustomerId) || customers[0];
  const customerSites = sites.filter(s => s.customerId === selectedCustomer?.id);
  const activeSite =
    customerSites.find(s => s.id === selectedSiteId) || customerSites[0] || sites[0];

  // Add a task from Work Order Master Quick Pick
  const handleAddMasterTaskToWizard = (item: WorkOrderMasterItem) => {
    const nextTaskNum = wizardTasks.length + 1;
    const newTask: WorkOrderJobTask = {
      taskNumber: nextTaskNum,
      jobNumber: `${4051718 + nextTaskNum}`,
      workType: item.workType,
      workRequest: item.workRequest,
      durationDays: item.durationDays,
      durationHours: item.durationHours,
      durationMins: item.durationMins,
      durationLabel: `${item.durationDays}d ${item.durationHours}h ${item.durationMins}m`,
      qty: 1,
      preferredDate: woPreferredDate,
      preferredSlot: woPreferredSlot
    };
    setWizardTasks(prev => [...prev, newTask]);

    setWizardPricing(prev => [
      ...prev,
      {
        id: `WPR-${Date.now()}`,
        description: item.workRequest,
        chargeTo: 'Customer & Technician',
        taskNumber: nextTaskNum,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: item.priceToCustomer,
        discount: 0,
        subTotal: item.priceToCustomer
      }
    ]);

    setWizardVendorCosts(prev => [
      ...prev,
      {
        id: `WVC-${Date.now()}`,
        description: item.workRequest,
        unit: 'Each',
        qty: 1,
        vendorCost: item.technicianCost,
        adjustment: 0,
        remarks: '',
        vendorCostAfterAdjustment: item.technicianCost
      }
    ]);
    setQuickPickSearch('');
  };

  // Submit 4-Step Wizard or Quick Work Order
  const handleSubmitNewWorkOrder = async () => {
    const totalPrice = wizardPricing.reduce((sum, p) => sum + p.subTotal, 0);
    const totalDurationMins = wizardTasks.reduce(
      (sum, t) => sum + t.durationHours * 60 + t.durationMins,
      0
    );

    const { workOrder } = await onCreateWorkOrder({
      title: `${wizardTasks[0]?.workRequest || 'Service Request'} for ${
        selectedCustomer?.companyName || 'Customer'
      }`,
      description: woServiceNotes || 'Created via FieldPlus Grid Work Order Wizard',
      category: woCategory,
      workType: wizardTasks[0]?.workType || 'AC System Installation',
      workRequest: wizardTasks[0]?.workRequest || 'AC System Installation',
      customerId: selectedCustomer?.id || 1,
      siteId: activeSite?.id || 1,
      priority: woPriority,
      requiredSkill: wizardTasks[0]?.workType || 'AC System Installation',
      estimatedDurationMinutes: totalDurationMins || 90,
      baseLaborPrice: totalPrice || 250,
      referenceNumber: woRefNumber || `REF-${Date.now().toString().slice(-4)}`,
      projectName: woProjectName,
      vendorName: woVendor,
      preferredDate: woPreferredDate,
      preferredSlot: woPreferredSlot,
      autoSchedule: woAutoSchedule,
      skipEquipment,
      selectedEquipmentIds,
      tasks: wizardTasks,
      pricingItems: wizardPricing,
      vendorCostItems: wizardVendorCosts,
      specialInstructions: woSpecialInstructions,
      serviceNotes: woServiceNotes
    });

    setSelectedWorkOrderId(workOrder.id);
    setCreatedSuccessWo(workOrder);
  };

  // Save Edit Job Drawer (min_18.jpg)
  const handleSaveEditJobDrawer = async () => {
    if (!activeWo) return;
    const updatedTasks =
      activeWo.tasks && activeWo.tasks.length > 0
        ? activeWo.tasks.map(t =>
            t.taskNumber === editJobData.taskNumber
              ? {
                  ...editJobData,
                  durationLabel: `${editJobData.durationDays}d ${editJobData.durationHours}h ${editJobData.durationMins}m`
                }
              : t
          )
        : [editJobData];

    await onUpdateWorkOrder(activeWo.id, {
      workType: editJobData.workType,
      workRequest: editJobData.workRequest,
      preferredDate: editJobData.preferredDate,
      preferredSlot: editJobData.preferredSlot,
      estimatedDurationMinutes:
        editJobData.durationHours * 60 + editJobData.durationMins,
      tasks: updatedTasks
    });
    setActiveDrawer('NONE');
  };

  // Confirm Schedule Appointment Drawer (min_16.jpg)
  const handleConfirmScheduleAppointment = async () => {
    if (!activeWo) return;
    const durHours = Math.max(1, Math.round(activeWo.estimatedDurationMinutes / 60));
    const res = await onScheduleDispatch(
      activeWo.id,
      selectedCandidateTechId,
      schedStartHour,
      durHours
    );
    if (res.success) {
      setSchedFeedback('Appointment Scheduled Successfully!');
      setTimeout(() => {
        setSchedFeedback(null);
        setActiveDrawer('NONE');
      }, 900);
    } else {
      setSchedFeedback(res.error || 'Conflict detected');
    }
  };

  // Confirm Vendor Payment Adjustment Drawer (min_13.jpg)
  const handleConfirmVendorAdjustment = async () => {
    if (!adjustingVendorLine) return;
    const afterAdj =
      adjustingVendorLine.vendorCost + Number(adjustingVendorLine.adjustment || 0);

    if (adjustingVendorLine.isWizard) {
      setWizardVendorCosts(prev =>
        prev.map(vc =>
          vc.id === adjustingVendorLine.lineId
            ? {
                ...vc,
                adjustment: Number(adjustingVendorLine.adjustment),
                remarks: adjustingVendorLine.remarks,
                vendorCostAfterAdjustment: afterAdj
              }
            : vc
        )
      );
    } else if (activeWo) {
      const updatedVc = (activeWo.vendorCostItems || []).map(vc =>
        vc.id === adjustingVendorLine.lineId
          ? {
              ...vc,
              adjustment: Number(adjustingVendorLine.adjustment),
              remarks: adjustingVendorLine.remarks,
              vendorCostAfterAdjustment: afterAdj
            }
          : vc
      );
      await onUpdateWorkOrder(activeWo.id, { vendorCostItems: updatedVc });
    }
    setAdjustingVendorLine(null);
    setActiveDrawer('NONE');
  };

  // Confirm Add Pricing Drawer (min_32.jpg)
  const handleConfirmAddPricing = async () => {
    if (!activeWo) return;
    const subTotal = Number(newPricingForm.qty) * Number(newPricingForm.unitPrice);
    const newLine: WorkOrderPricingLine = {
      id: `PR-${Date.now()}`,
      description: newPricingForm.description || 'Additional Charges',
      chargeTo: newPricingForm.chargeTo,
      taskNumber: newPricingForm.taskNumber,
      warranty: newPricingForm.warranty,
      unit: newPricingForm.unit,
      qty: Number(newPricingForm.qty),
      unitPrice: Number(newPricingForm.unitPrice),
      discount: 0,
      subTotal
    };
    const updatedPricing = [...(activeWo.pricingItems || []), newLine];
    const newTotal = updatedPricing.reduce((sum, p) => sum + p.subTotal, 0);
    await onUpdateWorkOrder(activeWo.id, {
      pricingItems: updatedPricing,
      baseLaborPrice: newTotal
    });
    setActiveDrawer('NONE');
  };

  return (
    <div className="relative space-y-4">
      {/* Phase 1 Sub-Navigation Bar (Video Screens Switcher) */}
      <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-2xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {phase1Tabs.map(tab => {
            const isActive = subRoute === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubRoute(tab.id)}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#283891] text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#283891]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          {onOpenReports && (
            <button
              onClick={() =>
                onOpenReports(
                  subRoute === 'TECHNICIAN_JOBS' ? 'TECHNICIAN_REPORTS' : 'WORK_ORDER_REPORTS',
                  subRoute
                )
              }
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Screen Report &amp; Export CSV</span>
            </button>
          )}
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
          <span>Phase 1 Video Specification Active</span>
        </div>
      </div>

      {/* =====================================================================
          SCREEN 1: SETUP -> WORK ORDER MASTER (min_08.jpg & min_35.jpg)
         ===================================================================== */}
      {subRoute === 'WORK_ORDER_MASTER' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-5 space-y-4">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <span>Home</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>Setup</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>Work Order</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-700">
              {editingMasterItem ? 'Work Request Details' : 'Work Order Master'}
            </span>
          </div>

          {!editingMasterItem ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <h2 className="text-lg font-bold text-[#283891]">Work Order Master</h2>
                {canAdd && (
                  <button
                    onClick={() =>
                      setEditingMasterItem({
                        category: 'Installation',
                        workType: 'AC System Installation',
                        workRequest: '',
                        workGroup: 'Field Technician',
                        priceToCustomer: 155,
                        technicianCost: 45,
                        pricingUnit: 'Each',
                        durationDays: 0,
                        durationHours: 1,
                        durationMins: 15,
                        scheduling: 'Automatic',
                        autoAccept: true,
                        addDriveTime: true,
                        isCrewJob: false,
                        status: 'Active'
                      })
                    }
                    className="px-4 py-2 bg-[#283891] hover:bg-[#1e2a6e] text-white text-xs font-semibold rounded shadow-2xs cursor-pointer"
                  >
                    Add Work Request
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-72">
                  <input
                    type="text"
                    value={masterSearch}
                    onChange={e => setMasterSearch(e.target.value)}
                    placeholder="Search"
                    className="w-full pl-3 pr-8 py-1.5 border border-slate-300 rounded text-xs focus:outline-none focus:border-[#283891]"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2" />
                </div>
                <div className="text-xs font-semibold text-slate-600">
                  Total Number of Records : {workOrderMaster.length}
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Work Type</th>
                      <th className="py-2.5 px-3">Work Request</th>
                      <th className="py-2.5 px-3">Work Group</th>
                      <th className="py-2.5 px-3">Price to Customer (AED)</th>
                      <th className="py-2.5 px-3">Duration</th>
                      <th className="py-2.5 px-3">Scheduling</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {workOrderMaster
                      .filter(
                        m =>
                          !masterSearch ||
                          m.workRequest.toLowerCase().includes(masterSearch.toLowerCase()) ||
                          m.category.toLowerCase().includes(masterSearch.toLowerCase()) ||
                          m.workType.toLowerCase().includes(masterSearch.toLowerCase())
                      )
                      .map(item => (
                        <tr key={item.id} className="hover:bg-blue-50/40">
                          <td className="py-2.5 px-3 text-slate-700">{item.category}</td>
                          <td className="py-2.5 px-3 text-slate-700">{item.workType}</td>
                          <td className="py-2.5 px-3">
                            <button
                              onClick={() => setEditingMasterItem(item)}
                              className="text-[#283891] hover:underline font-medium cursor-pointer text-left"
                            >
                              {item.workRequest}
                            </button>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{item.workGroup}</td>
                          <td className="py-2.5 px-3 font-medium text-slate-800">
                            {item.priceToCustomer.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{item.durationLabel}</td>
                          <td className="py-2.5 px-3 text-slate-600">{item.scheduling}</td>
                          <td className="py-2.5 px-3">
                            <span className="text-emerald-700 font-semibold">{item.status}</span>
                          </td>
                          <td className="py-2.5 px-3 text-right space-x-2">
                            <button
                              onClick={() => setEditingMasterItem(item)}
                              className="text-slate-500 hover:text-[#283891] cursor-pointer"
                              title="Edit Work Request"
                            >
                              <Edit2 className="w-3.5 h-3.5 inline" />
                            </button>
                            {canDelete && (
                              <button
                                onClick={() => onDeleteWorkOrderMaster(item.id)}
                                className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5 inline" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            /* Work Request Details Editor (min_35.jpg) */
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-[#283891]">
                  Work Request Details — {editingMasterItem.workRequest || 'New Work Request'}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingMasterItem(null)}
                    className="px-4 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    onClick={async () => {
                      if (editingMasterItem.id) {
                        await onUpdateWorkOrderMaster(editingMasterItem.id, editingMasterItem);
                      } else {
                        await onCreateWorkOrderMaster(editingMasterItem);
                      }
                      setEditingMasterItem(null);
                    }}
                    className="px-4 py-1.5 bg-[#283891] text-white rounded text-xs font-semibold hover:bg-[#1e2a6e] cursor-pointer"
                  >
                    Save Work Request
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Summary Panel */}
                <div className="lg:col-span-4 border border-slate-200 rounded p-4 space-y-3 bg-slate-50/50">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-bold text-[#283891]">Work Request Details</span>
                    <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Category *</label>
                    <input
                      type="text"
                      value={editingMasterItem.category || ''}
                      onChange={e =>
                        setEditingMasterItem({ ...editingMasterItem, category: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Work Type *</label>
                    <input
                      type="text"
                      value={editingMasterItem.workType || ''}
                      onChange={e =>
                        setEditingMasterItem({ ...editingMasterItem, workType: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Work Request *</label>
                    <input
                      type="text"
                      value={editingMasterItem.workRequest || ''}
                      onChange={e =>
                        setEditingMasterItem({ ...editingMasterItem, workRequest: e.target.value })
                      }
                      placeholder="e.g., Network Security Audit"
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white font-semibold"
                    />
                  </div>
                </div>

                {/* Right Scheduling and Pricing Accordion (min_35.jpg) */}
                <div className="lg:col-span-8 border border-slate-200 rounded overflow-hidden">
                  <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 text-xs font-bold text-[#283891]">
                    ^ Scheduling and Pricing
                  </div>
                  <div className="p-4 space-y-5 text-xs">
                    <div>
                      <h4 className="font-bold text-[#283891] mb-3">Scheduling</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Default Work Group
                          </label>
                          <select
                            value={editingMasterItem.workGroup || 'Field Technician'}
                            onChange={e =>
                              setEditingMasterItem({
                                ...editingMasterItem,
                                workGroup: e.target.value as any
                              })
                            }
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
                          >
                            <option value="Field Technician">Field Technician</option>
                            <option value="In House Technician">In House Technician</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">Scheduling</label>
                          <div className="flex items-center gap-4 pt-1.5">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                checked={editingMasterItem.scheduling === 'Automatic'}
                                onChange={() =>
                                  setEditingMasterItem({
                                    ...editingMasterItem,
                                    scheduling: 'Automatic'
                                  })
                                }
                              />
                              <span>Auto</span>
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                checked={editingMasterItem.scheduling === 'Manual'}
                                onChange={() =>
                                  setEditingMasterItem({
                                    ...editingMasterItem,
                                    scheduling: 'Manual'
                                  })
                                }
                              />
                              <span>Manual</span>
                            </label>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">Auto Accept</label>
                          <div className="flex items-center gap-4 pt-1.5">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                checked={Boolean(editingMasterItem.autoAccept)}
                                onChange={() =>
                                  setEditingMasterItem({ ...editingMasterItem, autoAccept: true })
                                }
                              />
                              <span>Yes</span>
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                checked={!editingMasterItem.autoAccept}
                                onChange={() =>
                                  setEditingMasterItem({ ...editingMasterItem, autoAccept: false })
                                }
                              />
                              <span>No</span>
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">Duration</label>
                          <div className="grid grid-cols-3 gap-2">
                            <select
                              value={editingMasterItem.durationDays || 0}
                              onChange={e =>
                                setEditingMasterItem({
                                  ...editingMasterItem,
                                  durationDays: Number(e.target.value)
                                })
                              }
                              className="px-2 py-1.5 border border-slate-300 rounded"
                            >
                              <option value={0}>0 day</option>
                              <option value={1}>1 day</option>
                            </select>
                            <select
                              value={editingMasterItem.durationHours || 1}
                              onChange={e =>
                                setEditingMasterItem({
                                  ...editingMasterItem,
                                  durationHours: Number(e.target.value)
                                })
                              }
                              className="px-2 py-1.5 border border-slate-300 rounded"
                            >
                              {[0, 1, 2, 3, 4, 6, 8].map(h => (
                                <option key={h} value={h}>
                                  {h} hr
                                </option>
                              ))}
                            </select>
                            <select
                              value={editingMasterItem.durationMins || 15}
                              onChange={e =>
                                setEditingMasterItem({
                                  ...editingMasterItem,
                                  durationMins: Number(e.target.value)
                                })
                              }
                              className="px-2 py-1.5 border border-slate-300 rounded"
                            >
                              {[0, 15, 30, 45].map(m => (
                                <option key={m} value={m}>
                                  {m} Mins
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Add Drive Time
                          </label>
                          <div className="flex items-center gap-4 pt-1.5">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                checked={Boolean(editingMasterItem.addDriveTime)}
                                onChange={() =>
                                  setEditingMasterItem({ ...editingMasterItem, addDriveTime: true })
                                }
                              />
                              <span>Yes</span>
                            </label>
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                checked={!editingMasterItem.addDriveTime}
                                onChange={() =>
                                  setEditingMasterItem({
                                    ...editingMasterItem,
                                    addDriveTime: false
                                  })
                                }
                              />
                              <span>No</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <h4 className="font-bold text-[#283891] mb-2">Crew</h4>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingMasterItem.isCrewJob)}
                          onChange={e =>
                            setEditingMasterItem({
                              ...editingMasterItem,
                              isCrewJob: e.target.checked
                            })
                          }
                        />
                        <span>Is Crew Job</span>
                      </label>
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <h4 className="font-bold text-[#283891] mb-3">Pricing</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Pricing Unit
                          </label>
                          <select
                            value={editingMasterItem.pricingUnit || 'Each'}
                            onChange={e =>
                              setEditingMasterItem({
                                ...editingMasterItem,
                                pricingUnit: e.target.value as any
                              })
                            }
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                          >
                            <option value="Each">Each</option>
                            <option value="Hourly">Hourly</option>
                            <option value="Flat">Flat</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Technician Cost (AED)
                          </label>
                          <input
                            type="number"
                            value={editingMasterItem.technicianCost ?? 45}
                            onChange={e =>
                              setEditingMasterItem({
                                ...editingMasterItem,
                                technicianCost: Number(e.target.value)
                              })
                            }
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Customer Price (AED)
                          </label>
                          <input
                            type="number"
                            value={editingMasterItem.priceToCustomer ?? 155}
                            onChange={e =>
                              setEditingMasterItem({
                                ...editingMasterItem,
                                priceToCustomer: Number(e.target.value)
                              })
                            }
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SCREEN 2: QUICK WORK ORDER (/quickworkorder - min_10.jpg)
         ===================================================================== */}
      {subRoute === 'QUICK_WORK_ORDER' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <div className="text-xs text-slate-500 flex items-center gap-1">
                <span>Home</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Work Order</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="font-semibold text-slate-700">Quick Work Order</span>
              </div>
              <h2 className="text-lg font-bold text-[#283891] mt-1">Quick Work Order</h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-xs text-slate-600 flex items-center gap-1.5">
                <span>Project Name:</span>
                {isEditingProjectName ? (
                  <input
                    type="text"
                    value={woProjectName}
                    onChange={e => setWoProjectName(e.target.value)}
                    onBlur={() => setIsEditingProjectName(false)}
                    className="px-2 py-0.5 border border-[#283891] rounded text-xs font-bold text-[#283891]"
                    autoFocus
                  />
                ) : (
                  <strong>{woProjectName}</strong>
                )}
                <button
                  type="button"
                  onClick={() => setIsEditingProjectName(prev => !prev)}
                  className="text-[#283891] hover:underline cursor-pointer"
                  title="Edit Project Name"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                onClick={() => setSubRoute('MANAGE_WORK_ORDERS')}
                className="px-4 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitNewWorkOrder}
                className="px-5 py-1.5 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded text-xs font-semibold shadow-2xs cursor-pointer"
              >
                Submit Work Order
              </button>
            </div>
          </div>

          {/* Top Fields Row (min_10.jpg) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-500 mb-1">Customer</label>
              <select
                value={selectedCustomerId}
                onChange={e => setSelectedCustomerId(Number(e.target.value))}
                className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white font-medium"
              >
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.companyName} (ID: {c.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Category</label>
              <select
                value={woCategory}
                onChange={e => setWoCategory(e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="Installation">Installation</option>
                <option value="Audit">Audit</option>
                <option value="Configuration">Configuration</option>
                <option value="Connectivity Services">Connectivity Services</option>
                <option value="Customer Service">Customer Service</option>
                <option value="Inspection">Inspection</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Priority</label>
              <select
                value={woPriority}
                onChange={e => setWoPriority(e.target.value as PriorityLevel)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Vendor</label>
              <select
                value={woVendor}
                onChange={e => setWoVendor(e.target.value)}
                className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="FieldPlus Tech">FieldPlus Tech</option>
                <option value="In-House Operations">In-House Operations</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs items-end">
            <div>
              <label className="block text-slate-500 mb-1">Appointment Preferred Date</label>
              <input
                type="date"
                value={woPreferredDate}
                onChange={e => setWoPreferredDate(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
              />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    checked={woSlotMode === 'SLOT'}
                    onChange={() => setWoSlotMode('SLOT')}
                  />
                  <span>Preferred Slot</span>
                </label>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    checked={woSlotMode === 'ARRIVAL'}
                    onChange={() => setWoSlotMode('ARRIVAL')}
                  />
                  <span>Preferred Arrival Time</span>
                </label>
              </div>
              <select
                value={woPreferredSlot}
                onChange={e => setWoPreferredSlot(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
              >
                <option value="09:00 AM - 12:00 PM">09:00 AM - 12:00 PM</option>
                <option value="12:30 PM - 02:00 PM">12:30 PM - 02:00 PM</option>
                <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM</option>
                <option value="Anytime">Anytime</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Reference #</label>
              <input
                type="text"
                value={woRefNumber}
                onChange={e => setWoRefNumber(e.target.value)}
                placeholder="Optional Reference #"
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
              />
            </div>
            <div className="pb-1.5">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={woAutoSchedule}
                  onChange={e => setWoAutoSchedule(e.target.checked)}
                />
                <span>Auto Schedule Work Order</span>
              </label>
            </div>
          </div>

          {/* Enterprise PO #, Caller Name, Caller Phone & NTE Limit Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs bg-slate-50/70 p-3 rounded border border-slate-200">
            <div>
              <label className="block text-slate-500 mb-1">Customer PO #</label>
              <input
                type="text"
                value={woPoNumber}
                onChange={e => setWoPoNumber(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Caller / Requester Name</label>
              <input
                type="text"
                value={woCallerName}
                onChange={e => setWoCallerName(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Caller Phone</label>
              <input
                type="text"
                value={woCallerPhone}
                onChange={e => setWoCallerPhone(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">NTE (Not-To-Exceed) Limit (AED)</label>
              <input
                type="number"
                value={woNteLimitAed}
                onChange={e => setWoNteLimitAed(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-semibold"
              />
            </div>
          </div>

          {/* Job Details Quick Pick Section (min_10.jpg) */}
          <div className="border border-slate-200 rounded overflow-hidden">
            <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
              <span className="text-xs font-bold text-[#283891]">^ Job Details</span>
              <span className="w-5 h-5 rounded-full bg-[#283891] text-white text-[11px] font-bold flex items-center justify-center">
                {wizardTasks.length}
              </span>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Quick Pick (from Work Order Master)
                </label>
                <div className="flex flex-wrap gap-2">
                  {workOrderMaster.slice(0, 6).map(m => (
                    <button
                      key={m.id}
                      onClick={() => handleAddMasterTaskToWizard(m)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-[#283891] hover:text-white text-slate-700 rounded text-xs font-medium transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      {m.workRequest} (AED {m.priceToCustomer})
                    </button>
                  ))}
                </div>
              </div>

              <table className="w-full text-left border-collapse text-xs border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                    <th className="py-2 px-3">Task #</th>
                    <th className="py-2 px-3">Work Type</th>
                    <th className="py-2 px-3">Work Request</th>
                    <th className="py-2 px-3">Duration</th>
                    <th className="py-2 px-3 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {wizardTasks.map((t, i) => (
                    <tr key={i}>
                      <td className="py-2 px-3 font-semibold">{t.taskNumber}</td>
                      <td className="py-2 px-3">{t.workType}</td>
                      <td className="py-2 px-3 text-[#283891] font-medium">{t.workRequest}</td>
                      <td className="py-2 px-3">{t.durationLabel}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          onClick={() =>
                            setWizardTasks(prev => prev.filter((_, idx) => idx !== i))
                          }
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SCREEN 3: CREATE WORK ORDER — 4-STEP WIZARD (min_11, 12, 13, 14)
         ===================================================================== */}
      {subRoute === 'CREATE_WORK_ORDER' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-5 space-y-5">
          {/* Top Breadcrumb & 4-Step Progress Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="text-xs text-slate-500 flex items-center gap-1">
                <span>Home</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Work Order</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="font-semibold text-slate-700">Create Work Order</span>
              </div>
              <h2 className="text-lg font-bold text-[#283891] mt-1">Create Work Order</h2>
            </div>

            {/* 4-Step Horizontal Stepper (Customer -> Equipment -> Job -> Review) */}
            <div className="flex items-center gap-3">
              {[
                { step: 1, label: 'Customer' },
                { step: 2, label: 'Equipment' },
                { step: 3, label: 'Job' },
                { step: 4, label: 'Review' }
              ].map((s, idx) => {
                const isDone = wizardStep > s.step;
                const isCurrent = wizardStep === s.step;
                return (
                  <div key={s.step} className="flex items-center gap-2">
                    <button
                      onClick={() => setWizardStep(s.step as any)}
                      className="flex flex-col items-center cursor-pointer group"
                    >
                      <span
                        className={`text-[11px] font-semibold mb-1 ${
                          isCurrent || isDone ? 'text-[#283891]' : 'text-slate-400'
                        }`}
                      >
                        {s.label}
                      </span>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                          isDone
                            ? 'bg-[#283891] border-[#283891] text-white'
                            : isCurrent
                            ? 'bg-white border-[#283891] text-[#283891]'
                            : 'bg-slate-100 border-slate-300 text-slate-400'
                        }`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5" /> : s.step}
                      </div>
                    </button>
                    {idx < 3 && (
                      <div
                        className={`w-10 h-0.5 mt-4 ${
                          wizardStep > s.step ? 'bg-[#283891]' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Top-Right Stepper Controls (Skip Equipment | Back | Step X of 4 | Cancel | Next/Submit) */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-1.5 mr-2 text-slate-700 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={skipEquipment}
                  onChange={e => setSkipEquipment(e.target.checked)}
                />
                <span>Skip Equipment</span>
              </label>
              {wizardStep > 1 && (
                <button
                  onClick={() =>
                    setWizardStep(prev =>
                      prev === 3 && skipEquipment ? 1 : ((prev - 1) as any)
                    )
                  }
                  className="px-3.5 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                >
                  Back
                </button>
              )}
              <span className="text-slate-500 px-2">Step {wizardStep} of 4</span>
              <button
                onClick={() => setSubRoute('MANAGE_WORK_ORDERS')}
                className="px-3.5 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
              >
                Cancel
              </button>
              {wizardStep < 4 ? (
                <button
                  onClick={() =>
                    setWizardStep(prev =>
                      prev === 1 && skipEquipment ? 3 : ((prev + 1) as any)
                    )
                  }
                  className="px-4 py-1.5 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded font-semibold cursor-pointer"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmitNewWorkOrder}
                  className="px-5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold cursor-pointer shadow-xs"
                >
                  Submit
                </button>
              )}
            </div>
          </div>

          {/* STEP 1: CUSTOMER (min_11.jpg) */}
          {wizardStep === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Search Customer (Type in a Customer Name / Work Phone / Customer ID or Project)
                </label>
                <div className="flex flex-wrap gap-2 items-center">
                  <div className="relative flex-1 min-w-[260px]">
                    <input
                      type="text"
                      value={customerSearchQuery}
                      onChange={e => setCustomerSearchQuery(e.target.value)}
                      placeholder="Type in a Customer Name / Work Phone / Customer Type # or Project..."
                      className="w-full pl-3 pr-9 py-2 border border-slate-300 rounded text-xs"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {customers
                      .filter(
                        c =>
                          !customerSearchQuery ||
                          c.companyName
                            .toLowerCase()
                            .includes(customerSearchQuery.toLowerCase()) ||
                          c.code.includes(customerSearchQuery)
                      )
                      .map(c => (
                        <button
                          key={c.id}
                          onClick={() => {
                            setSelectedCustomerId(c.id);
                            setWoProjectName(
                              c.projectName || 'RAK Infrastructure & HVAC Modernization'
                            );
                          }}
                          className={`px-3 py-1.5 rounded text-xs font-semibold border cursor-pointer ${
                            selectedCustomerId === c.id
                              ? 'bg-[#283891] text-white border-[#283891]'
                              : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {c.companyName} ({c.code})
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              {selectedCustomer && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Customer Info Column (min_11.jpg) */}
                  <div className="lg:col-span-4 border-r border-slate-200 pr-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <h3 className="font-bold text-[#283891] text-sm">Customer</h3>
                      <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <div className="grid grid-cols-2 py-1 border-b border-slate-100">
                      <span className="text-slate-500">Customer Name</span>
                      <span className="font-bold text-slate-800">
                        {selectedCustomer.companyName}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 py-1 border-b border-slate-100">
                      <span className="text-slate-500">Customer ID</span>
                      <span className="font-semibold text-slate-800">{selectedCustomer.code}</span>
                    </div>
                    <div className="grid grid-cols-2 py-1 border-b border-slate-100">
                      <span className="text-slate-500">Project Name</span>
                      <span className="text-slate-700">{selectedCustomer.projectName || '-'}</span>
                    </div>
                    <div className="grid grid-cols-2 py-1 border-b border-slate-100">
                      <span className="text-slate-500">Customer Type</span>
                      <span className="text-slate-700">
                        {selectedCustomer.customerType || 'Business'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 py-1 border-b border-slate-100">
                      <span className="text-slate-500">Status</span>
                      <span className="text-emerald-700 font-semibold">Active</span>
                    </div>
                    <div className="grid grid-cols-2 py-1 border-b border-slate-100">
                      <span className="text-slate-500">Preferred Contact</span>
                      <span className="text-slate-700">
                        {selectedCustomer.preferredContact || 'Email'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 py-1 border-b border-slate-100">
                      <span className="text-slate-500">Work Phone</span>
                      <span className="text-slate-700">{selectedCustomer.phone}</span>
                    </div>
                    <div className="grid grid-cols-2 py-1 border-b border-slate-100">
                      <span className="text-slate-500">Mobile Phone</span>
                      <span className="text-slate-700">
                        {selectedCustomer.mobilePhone || selectedCustomer.phone}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 py-1 border-b border-slate-100">
                      <span className="text-slate-500">Email</span>
                      <span className="text-slate-700">{selectedCustomer.email}</span>
                    </div>
                    <div className="grid grid-cols-2 py-1">
                      <span className="text-slate-500">SLA Name</span>
                      <span className="text-slate-700">
                        {selectedCustomer.slaName || 'Standard Enterprise SLA'}
                      </span>
                    </div>
                  </div>

                  {/* Right Service Address & Contact + Billing Account (min_11.jpg) */}
                  <div className="lg:col-span-8 space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-[#283891] text-sm">
                            Service Address & Contact
                          </h3>
                          <span className="px-2 py-0.5 bg-[#283891] text-white rounded-full text-[11px] font-bold">
                            1/{Math.max(customerSites.length, 1)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border-2 border-[#283891] rounded-lg p-4 bg-blue-50/20 relative space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-700 flex items-center gap-1.5">
                              <input type="radio" checked readOnly />
                              Address
                            </span>
                            <span className="w-5 h-5 rounded-full bg-[#283891] text-white text-[10px] font-bold flex items-center justify-center">
                              P
                            </span>
                          </div>
                          <p className="text-slate-700 font-medium pl-5">
                            {activeSite?.address}, {activeSite?.city}, {activeSite?.country || 'AE'}
                          </p>
                          <p className="text-slate-500 pl-5 text-[11px]">
                            Region: <strong>{activeSite?.region || 'RAK'}</strong> | Zone:{' '}
                            <strong>{activeSite?.zone || 'Z01'}</strong>
                          </p>
                          <div className="border-t border-slate-200 pt-2 mt-2 pl-5 space-y-1">
                            <div className="font-bold text-slate-700">Contact</div>
                            <div className="flex items-center gap-2 text-slate-600">
                              <UserIcon className="w-3.5 h-3.5" />
                              <span>{selectedCustomer.companyName}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600">
                              <Phone className="w-3.5 h-3.5" />
                              <span>{selectedCustomer.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600">
                              <Mail className="w-3.5 h-3.5" />
                              <span>{selectedCustomer.email}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <h3 className="font-bold text-[#283891] text-sm mb-3">Billing Account</h3>
                      <div className="border border-slate-200 rounded-lg p-4 max-w-md space-y-2 text-xs bg-slate-50/50">
                        <div className="font-bold text-slate-700">Address</div>
                        <p className="text-slate-600">
                          {activeSite?.address}, {activeSite?.city}, {activeSite?.country || 'AE'}
                        </p>
                        <div className="font-bold text-slate-700 pt-1">Contact</div>
                        <div className="text-slate-600">
                          {selectedCustomer.companyName} · {selectedCustomer.phone} ·{' '}
                          {selectedCustomer.email}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: EQUIPMENT */}
          {wizardStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#283891]">
                  Select Customer Equipment for {selectedCustomer?.companyName}
                </h3>
                <span className="text-xs text-slate-500">
                  Selected: {selectedEquipmentIds.length} item(s)
                </span>
              </div>
              {selectedCustomer?.equipments && selectedCustomer.equipments.length > 0 ? (
                <div className="overflow-x-auto border border-slate-200 rounded">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                        <th className="py-2.5 px-3">Select</th>
                        <th className="py-2.5 px-3">Equipment Name</th>
                        <th className="py-2.5 px-3">Brand</th>
                        <th className="py-2.5 px-3">Model</th>
                        <th className="py-2.5 px-3">Serial #</th>
                        <th className="py-2.5 px-3">Tag #</th>
                        <th className="py-2.5 px-3">Warranty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {selectedCustomer.equipments.map(eq => {
                        const checked = selectedEquipmentIds.includes(eq.id);
                        return (
                          <tr key={eq.id} className="hover:bg-blue-50/30">
                            <td className="py-2.5 px-3">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={e => {
                                  if (e.target.checked) {
                                    setSelectedEquipmentIds(prev => [...prev, eq.id]);
                                  } else {
                                    setSelectedEquipmentIds(prev =>
                                      prev.filter(id => id !== eq.id)
                                    );
                                  }
                                }}
                              />
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-[#283891]">{eq.name}</td>
                            <td className="py-2.5 px-3">{eq.brand}</td>
                            <td className="py-2.5 px-3">{eq.model}</td>
                            <td className="py-2.5 px-3 font-mono">{eq.serialNumber}</td>
                            <td className="py-2.5 px-3 font-mono">{eq.tagNumber}</td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                                {eq.warrantyStatus}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center border border-dashed border-slate-300 rounded text-xs text-slate-500">
                  No registered equipment found for this customer. You can proceed to Step 3 (Job).
                </div>
              )}
            </div>
          )}

          {/* STEP 3: JOB (min_12.jpg & min_13.jpg) */}
          {wizardStep === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Summary Column */}
              <div className="lg:col-span-3 border-r border-slate-200 pr-4 space-y-4 text-xs">
                <div>
                  <h4 className="font-bold text-[#283891] mb-2">Customer Details</h4>
                  <div className="space-y-1 text-slate-600">
                    <div>
                      Customer Name:{' '}
                      <strong className="text-slate-800">{selectedCustomer?.companyName}</strong>
                    </div>
                    <div>
                      Customer ID:{' '}
                      <strong className="text-slate-800">{selectedCustomer?.code}</strong>
                    </div>
                    <div>Region: {selectedCustomer?.region || 'RAK'}</div>
                    <div>Zone: {selectedCustomer?.zone || 'Z01'}</div>
                  </div>
                </div>
                <div className="border-t border-slate-200 pt-3">
                  <h4 className="font-bold text-[#283891] mb-1">Service Address</h4>
                  <p className="text-slate-600">
                    {activeSite?.address}, {activeSite?.city}, {activeSite?.country || 'AE'}
                  </p>
                </div>
                <div className="border-t border-slate-200 pt-3">
                  <h4 className="font-bold text-[#283891] mb-1">Service Contact</h4>
                  <p className="text-slate-600">
                    {selectedCustomer?.companyName} · {selectedCustomer?.phone}
                  </p>
                </div>
              </div>

              {/* Right Job Configuration Accordions (min_12 & min_13) */}
              <div className="lg:col-span-9 space-y-4">
                {/* Top Job Metadata */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded border border-slate-200">
                  <div>
                    <label className="block text-slate-500 mb-1">Category *</label>
                    <select
                      value={woCategory}
                      onChange={e => setWoCategory(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    >
                      <option value="Installation">Installation</option>
                      <option value="Audit">Audit</option>
                      <option value="Configuration">Configuration</option>
                      <option value="Connectivity Services">Connectivity Services</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Priority</label>
                    <select
                      value={woPriority}
                      onChange={e => setWoPriority(e.target.value as PriorityLevel)}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Vendor</label>
                    <select
                      value={woVendor}
                      onChange={e => setWoVendor(e.target.value)}
                      className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    >
                      <option value="FieldPlus Tech">FieldPlus Tech</option>
                    </select>
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={woAutoSchedule}
                        onChange={e => setWoAutoSchedule(e.target.checked)}
                      />
                      <span>Auto Schedule Work Order</span>
                    </label>
                  </div>
                </div>

                {/* Job Details Table */}
                <div className="border border-slate-200 rounded overflow-hidden">
                  <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#283891]">^ Job Details</span>
                      <span className="w-5 h-5 rounded-full bg-[#283891] text-white text-[11px] font-bold flex items-center justify-center">
                        {wizardTasks.length}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={quickPickSearch}
                        onChange={e => {
                          const found = workOrderMaster.find(
                            m => m.id === Number(e.target.value)
                          );
                          if (found) handleAddMasterTaskToWizard(found);
                        }}
                        className="px-2 py-1 border border-slate-300 rounded text-xs bg-white"
                      >
                        <option value="">+ Add Task from Work Order Master...</option>
                        {workOrderMaster.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.workType} — {m.workRequest} (AED {m.priceToCustomer})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                        <th className="py-2 px-3">Task #</th>
                        <th className="py-2 px-3">Work Type</th>
                        <th className="py-2 px-3">Work Request</th>
                        <th className="py-2 px-3">Duration</th>
                        <th className="py-2 px-3">Appt Preferred</th>
                        <th className="py-2 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {wizardTasks.map((t, idx) => (
                        <tr key={idx}>
                          <td className="py-2 px-3 font-semibold">{t.taskNumber}</td>
                          <td className="py-2 px-3">{t.workType}</td>
                          <td className="py-2 px-3 text-[#283891] font-medium">{t.workRequest}</td>
                          <td className="py-2 px-3">{t.durationLabel}</td>
                          <td className="py-2 px-3">
                            {t.preferredDate} ({t.preferredSlot})
                          </td>
                          <td className="py-2 px-3 text-right">
                            <button
                              onClick={() =>
                                setWizardTasks(prev => prev.filter((_, i) => i !== idx))
                              }
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5 inline" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Map Accordion (min_12.jpg) */}
                <div className="border border-slate-200 rounded overflow-hidden">
                  <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#283891]">^ Map</span>
                    <div className="inline-flex rounded border border-slate-300 overflow-hidden text-[11px]">
                      <button
                        onClick={() => setMapMode('MAP')}
                        className={`px-2.5 py-0.5 cursor-pointer ${
                          mapMode === 'MAP'
                            ? 'bg-white font-bold text-slate-900'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Map
                      </button>
                      <button
                        onClick={() => setMapMode('SATELLITE')}
                        className={`px-2.5 py-0.5 cursor-pointer ${
                          mapMode === 'SATELLITE'
                            ? 'bg-white font-bold text-slate-900'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Satellite
                      </button>
                    </div>
                  </div>
                  <div
                    className={`h-44 relative flex items-center justify-center ${
                      mapMode === 'SATELLITE'
                        ? 'bg-slate-800 text-white'
                        : 'bg-[#e8eef5] text-slate-800'
                    }`}
                  >
                    <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#283891_1px,transparent_1px)] [background-size:16px_16px]" />
                    <div className="relative z-10 flex flex-col items-center">
                      <MapPin className="w-8 h-8 text-rose-600 fill-rose-500 animate-bounce" />
                      <div className="bg-white text-slate-900 px-3 py-1 rounded shadow-md text-xs font-bold border border-slate-200 mt-1">
                        {selectedCustomer?.companyName} — {activeSite?.address} (25.7895° N,
                        55.9432° E)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pricing Accordion (min_12.jpg & min_13.jpg) */}
                <div className="border border-slate-200 rounded overflow-hidden">
                  <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-xs font-bold text-[#283891]">^ Pricing</span>
                    <span className="w-5 h-5 rounded-full bg-[#283891] text-white text-[11px] font-bold flex items-center justify-center">
                      {wizardPricing.length}
                    </span>
                  </div>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                        <th className="py-2 px-3">Description</th>
                        <th className="py-2 px-3">Unit</th>
                        <th className="py-2 px-3">Qty / Duration</th>
                        <th className="py-2 px-3">Unit Price</th>
                        <th className="py-2 px-3">Sub Total</th>
                        <th className="py-2 px-3">Discount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {wizardPricing.map(p => (
                        <tr key={p.id}>
                          <td className="py-2 px-3 text-[#283891] font-medium">{p.description}</td>
                          <td className="py-2 px-3">{p.unit}</td>
                          <td className="py-2 px-3">{p.qty}</td>
                          <td className="py-2 px-3">AED {p.unitPrice.toFixed(2)}</td>
                          <td className="py-2 px-3 font-semibold">AED {p.subTotal.toFixed(2)}</td>
                          <td className="py-2 px-3">AED {p.discount.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Vendor Cost Accordion with Vendor Payment Adjustment Drawer trigger (min_13.jpg) */}
                <div className="border border-slate-200 rounded overflow-hidden">
                  <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-xs font-bold text-[#283891]">^ Vendor Cost</span>
                    <span className="w-5 h-5 rounded-full bg-[#283891] text-white text-[11px] font-bold flex items-center justify-center">
                      {wizardVendorCosts.length}
                    </span>
                  </div>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                        <th className="py-2 px-3">Description</th>
                        <th className="py-2 px-3">Unit</th>
                        <th className="py-2 px-3">Vendor Cost</th>
                        <th className="py-2 px-3">Adjustment</th>
                        <th className="py-2 px-3">Remarks</th>
                        <th className="py-2 px-3">Vendor Cost After Adjustment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {wizardVendorCosts.map(vc => (
                        <tr key={vc.id}>
                          <td className="py-2 px-3 text-[#283891] font-medium flex items-center gap-2">
                            <span>{vc.description}</span>
                            <button
                              onClick={() => {
                                setAdjustingVendorLine({
                                  isWizard: true,
                                  lineId: vc.id,
                                  adjustmentType: 'Price',
                                  vendorCost: vc.vendorCost,
                                  adjustment: vc.adjustment,
                                  remarks: vc.remarks
                                });
                                setActiveDrawer('VENDOR_ADJUSTMENT');
                              }}
                              className="text-slate-400 hover:text-[#283891] cursor-pointer"
                              title="Open Vendor Payment - Adjustment Drawer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                          <td className="py-2 px-3">{vc.unit}</td>
                          <td className="py-2 px-3">AED {vc.vendorCost.toFixed(2)}</td>
                          <td className="py-2 px-3">AED {vc.adjustment.toFixed(2)}</td>
                          <td className="py-2 px-3 text-slate-500">{vc.remarks || '-'}</td>
                          <td className="py-2 px-3 font-bold">
                            AED {vc.vendorCostAfterAdjustment.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Special Instructions & Service Notes (min_13.jpg) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded p-3">
                    <label className="block text-xs font-bold text-[#283891] mb-1.5">
                      Special Instructions
                    </label>
                    <textarea
                      rows={2}
                      value={woSpecialInstructions}
                      onChange={e => setWoSpecialInstructions(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded text-xs"
                    />
                  </div>
                  <div className="border border-slate-200 rounded p-3">
                    <label className="block text-xs font-bold text-[#283891] mb-1.5">
                      Service Notes
                    </label>
                    <textarea
                      rows={2}
                      value={woServiceNotes}
                      onChange={e => setWoServiceNotes(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW & SUBMIT (min_14.jpg) */}
          {wizardStep === 4 && (
            <div className="space-y-4 text-xs">
              <div className="bg-blue-50/60 border border-blue-200 rounded p-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-[#283891]">
                    Review Work Order Before Submission
                  </h3>
                  <p className="text-slate-600 mt-0.5">
                    Customer: <strong>{selectedCustomer?.companyName}</strong> (ID:{' '}
                    {selectedCustomer?.code}) · Address: <strong>{activeSite?.address}</strong> ·
                    Auto-Schedule: <strong>{woAutoSchedule ? 'Yes (Mark)' : 'No'}</strong>
                  </p>
                </div>
                <button
                  onClick={handleSubmitNewWorkOrder}
                  className="px-6 py-2 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded font-bold shadow-sm cursor-pointer"
                >
                  Confirm & Submit Work Order
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded p-4 space-y-2">
                  <h4 className="font-bold text-[#283891]">Job Tasks ({wizardTasks.length})</h4>
                  {wizardTasks.map(t => (
                    <div
                      key={t.taskNumber}
                      className="flex items-center justify-between py-1.5 border-b border-slate-100"
                    >
                      <span>
                        Task #{t.taskNumber}: <strong>{t.workRequest}</strong> ({t.workType})
                      </span>
                      <span className="text-slate-500">{t.durationLabel}</span>
                    </div>
                  ))}
                </div>
                <div className="border border-slate-200 rounded p-4 space-y-2">
                  <h4 className="font-bold text-[#283891]">
                    Pricing Summary (Total: AED{' '}
                    {wizardPricing.reduce((s, p) => s + p.subTotal, 0).toFixed(2)})
                  </h4>
                  {wizardPricing.map(p => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between py-1.5 border-b border-slate-100"
                    >
                      <span>{p.description}</span>
                      <span className="font-semibold">AED {p.subTotal.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SCREEN 4: MANAGE WORK ORDERS GRID (min_15.jpg)
         ===================================================================== */}
      {subRoute === 'MANAGE_WORK_ORDERS' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="text-xs text-slate-500 flex items-center gap-1">
                <span>Home</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Work Order</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="font-semibold text-slate-700">Manage Work Orders</span>
              </div>
              <h2 className="text-lg font-bold text-[#283891] mt-1">Manage Work Orders</h2>
            </div>
            <div className="flex items-center gap-2">
              {canAdd && (
                <>
                  <button
                    onClick={() => setSubRoute('QUICK_WORK_ORDER')}
                    className="px-3.5 py-1.5 border border-[#283891] text-[#283891] hover:bg-blue-50 rounded text-xs font-semibold cursor-pointer"
                  >
                    + Quick Work Order
                  </button>
                  <button
                    onClick={() => {
                      setWizardStep(1);
                      setSubRoute('CREATE_WORK_ORDER');
                    }}
                    className="px-4 py-1.5 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded text-xs font-semibold cursor-pointer"
                  >
                    + Create Work Order
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>Click any Work Order # or Job # to open full Work Order Details & Drawers</span>
            <span className="font-semibold">Total Number of Records : {workOrders.length}</span>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">WO #</th>
                  <th className="py-2.5 px-3">Job #</th>
                  <th className="py-2.5 px-3">Customer Name</th>
                  <th className="py-2.5 px-3">Customer ID</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Work Request</th>
                  <th className="py-2.5 px-3">Technician</th>
                  <th className="py-2.5 px-3">Region / Zone</th>
                  <th className="py-2.5 px-3">Total (AED)</th>
                  <th className="py-2.5 px-3">WO Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {workOrders.map(wo => {
                  const cust = customers.find(c => c.id === wo.customerId);
                  const tech = technicians.find(t => t.id === wo.assignedTechnicianId);
                  return (
                    <tr key={wo.id} className="hover:bg-blue-50/40">
                      <td className="py-2.5 px-3">
                        <button
                          onClick={() => {
                            setSelectedWorkOrderId(wo.id);
                            setSubRoute('WORK_ORDER_DETAILS');
                          }}
                          className="font-bold text-[#283891] hover:underline cursor-pointer"
                        >
                          {wo.orderNumber}
                        </button>
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          onClick={() => {
                            setSelectedWorkOrderId(wo.id);
                            setSubRoute('TECHNICIAN_JOBS');
                          }}
                          className="font-mono text-blue-700 hover:underline cursor-pointer"
                        >
                          {wo.jobNumber || `405170${wo.id}`}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-800">
                        {cust?.companyName || 'KEO'}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{cust?.code || '91770'}</td>
                      <td className="py-2.5 px-3 text-slate-600">{wo.category}</td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {wo.workRequest || wo.title}
                      </td>
                      <td className="py-2.5 px-3">
                        {tech ? (
                          <span className="font-semibold text-slate-800">{tech.displayName}</span>
                        ) : (
                          <span className="text-amber-700 font-medium">Awaiting Schedule</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {wo.region || 'RAK'} / {wo.zone || 'Z01'}
                      </td>
                      <td className="py-2.5 px-3 font-semibold">
                        AED {wo.baseLaborPrice.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            wo.status === 'RESOLVED' || wo.status === 'CLOSED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : wo.status === 'IN_PROGRESS' || wo.status === 'ON_SITE'
                              ? 'bg-blue-100 text-blue-800'
                              : wo.status === 'SCHEDULED'
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {wo.status === 'NEW' ? 'Awaiting Schedule' : wo.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right space-x-1.5">
                        <button
                          onClick={() => {
                            setSelectedWorkOrderId(wo.id);
                            setSubRoute('WORK_ORDER_DETAILS');
                            setActiveDrawer('SCHEDULE_APPOINTMENT');
                          }}
                          className="px-2 py-1 bg-[#283891] text-white rounded text-[11px] font-semibold hover:bg-[#1e2a6e] cursor-pointer"
                        >
                          Schedule
                        </button>
                        <button
                          onClick={() => {
                            setSelectedWorkOrderId(wo.id);
                            setSubRoute('WORK_ORDER_DETAILS');
                          }}
                          className="px-2 py-1 border border-slate-300 rounded text-[11px] text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          Details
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

      {/* =====================================================================
          SCREEN 5: WORK ORDER DETAILS + SLIDE-OVER DRAWERS (min_16 & min_18)
         ===================================================================== */}
      {subRoute === 'WORK_ORDER_DETAILS' && activeWo && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-5 space-y-5">
          {(() => {
            const cust = customers.find(c => c.id === activeWo.customerId) || customers[0];
            const site = sites.find(s => s.id === activeWo.siteId) || sites[0];
            const assignedTech = technicians.find(t => t.id === activeWo.assignedTechnicianId);
            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <span>Home</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span>Work Order</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                      <button
                        onClick={() => setSubRoute('MANAGE_WORK_ORDERS')}
                        className="hover:underline cursor-pointer"
                      >
                        Manage Work Orders
                      </button>
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span className="font-semibold text-slate-700">Work Order Details</span>
                    </div>
                    <h2 className="text-lg font-bold text-[#283891] mt-1">
                      Work Order {activeWo.orderNumber} for {cust?.companyName}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={activeWo.id}
                      onChange={e => setSelectedWorkOrderId(Number(e.target.value))}
                      className="px-2.5 py-1.5 border border-slate-300 rounded text-xs font-semibold text-slate-700 bg-slate-50"
                    >
                      {workOrders.map(w => (
                        <option key={w.id} value={w.id}>
                          Switch WO: {w.orderNumber} ({w.workRequest || w.title})
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        const firstTask = activeWo.tasks?.[0] || {
                          taskNumber: 1,
                          jobNumber: activeWo.jobNumber || '4051714',
                          workType: activeWo.workType || 'AC System Installation',
                          workRequest: activeWo.workRequest || 'Vent hood',
                          durationDays: 0,
                          durationHours: 1,
                          durationMins: 30,
                          durationLabel: '0d 1h 30m',
                          qty: 1,
                          preferredDate: activeWo.preferredDate || '2026-10-25',
                          preferredSlot: activeWo.preferredSlot || '12:30 PM - 02:00 PM'
                        };
                        setEditJobData(firstTask);
                        setActiveDrawer('EDIT_JOB');
                      }}
                      className="px-3.5 py-1.5 border border-[#283891] text-[#283891] hover:bg-blue-50 rounded text-xs font-semibold cursor-pointer"
                    >
                      Edit Job Drawer
                    </button>
                    <button
                      onClick={() => setActiveDrawer('SCHEDULE_APPOINTMENT')}
                      className="px-4 py-1.5 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded text-xs font-semibold cursor-pointer"
                    >
                      Schedule Appointment Drawer
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Sidebar: Customer Details, Service Address, Contact, Billing (min_18.jpg) */}
                  <div className="lg:col-span-3 border-r border-slate-200 pr-4 space-y-4 text-xs">
                    <div>
                      <h3 className="font-bold text-[#283891] text-sm mb-2">Customer Details</h3>
                      <div className="space-y-1.5">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Customer Name</span>
                          <span className="font-bold text-slate-800">{cust?.companyName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Customer ID</span>
                          <span className="font-semibold text-slate-800">{cust?.code}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Customer Type</span>
                          <span className="text-slate-700">{cust?.customerType || 'Business'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Status</span>
                          <span className="text-emerald-700 font-semibold">Active</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Region</span>
                          <span className="text-slate-700">{activeWo.region || 'RAK'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Zone</span>
                          <span className="text-slate-700">{activeWo.zone || 'Z01'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Time Zone</span>
                          <span className="text-slate-700">Gulf Standard Time</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-3">
                      <h4 className="font-bold text-[#283891] mb-1">Service Address</h4>
                      <p className="text-slate-600">
                        {site?.address}, {site?.city}, {site?.country || 'AE'}
                      </p>
                    </div>

                    <div className="border-t border-slate-200 pt-3">
                      <h4 className="font-bold text-[#283891] mb-1">Service Contact</h4>
                      <div className="space-y-1 text-slate-600">
                        <div>{cust?.companyName}</div>
                        <div>{cust?.phone}</div>
                        <div>{cust?.email}</div>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-3">
                      <h4 className="font-bold text-[#283891] mb-1">Billing Account</h4>
                      <p className="text-slate-600">
                        {site?.address}, {site?.city}, {site?.country || 'AE'}
                      </p>
                    </div>
                  </div>

                  {/* Right Main Area: Accordions (min_18.jpg) */}
                  <div className="lg:col-span-9 space-y-4 text-xs">
                    {/* Work Order Details Accordion */}
                    <div className="border border-slate-200 rounded overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 font-bold text-[#283891] flex items-center justify-between">
                        <span>^ Work Order Details</span>
                        <span className="text-slate-600">
                          Assigned Technician:{' '}
                          <strong className="text-[#283891]">
                            {assignedTech ? assignedTech.displayName : 'Unassigned'}
                          </strong>
                        </span>
                      </div>
                      <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                          <span className="block text-slate-500 mb-1">Category</span>
                          <span className="font-semibold text-slate-800">{activeWo.category}</span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Reference # / PO #</span>
                          <span className="font-semibold text-slate-800 font-mono">
                            {activeWo.referenceNumber || 'REF-KEO-10071'} / {woPoNumber}
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Priority</span>
                          <span className="font-semibold text-slate-800">{activeWo.priority}</span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Vendor</span>
                          <span className="font-semibold text-slate-800">
                            {activeWo.vendorName || 'FieldPlus Tech'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Preferred Date &amp; Slot</span>
                          <span className="font-semibold text-slate-800">
                            {activeWo.preferredDate || '2026-10-25'} (
                            {activeWo.preferredSlot || '12:30 PM - 02:00 PM'})
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Caller / Requester</span>
                          <span className="font-semibold text-slate-800">
                            {woCallerName} ({woCallerPhone})
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">NTE Limit (AED)</span>
                          <span className="font-semibold text-[#283891] tabular-nums">
                            AED {woNteLimitAed.toFixed(2)}
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Authorization Status</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                            {activeWo.authorizationStatus || 'AUTHORIZED'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Project Details Accordion (from Video) */}
                    <div className="border border-slate-200 rounded overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 font-bold text-[#283891] flex items-center justify-between">
                        <span>^ Project Details</span>
                        <span className="text-slate-600 font-mono text-[11px]">
                          PRJ-RAK-2026-01
                        </span>
                      </div>
                      <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                          <span className="block text-slate-500 mb-1">Project Name</span>
                          <span className="font-semibold text-[#283891]">
                            {activeWo.projectName || woProjectName}
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Project Manager</span>
                          <span className="font-semibold text-slate-800">Admin FieldPlus</span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Contract Billing Model</span>
                          <span className="font-semibold text-slate-800">
                            Fixed Price + Rate Card
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Project Phase</span>
                          <span className="font-semibold text-emerald-700">
                            Phase 2 — Field Execution
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Job Details Accordion (min_18.jpg) */}
                    <div className="border border-slate-200 rounded overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#283891]">^ Job Details</span>
                          <span className="w-5 h-5 rounded-full bg-[#283891] text-white text-[11px] font-bold flex items-center justify-center">
                            {activeWo.tasks?.length || 1}
                          </span>
                        </div>
                        <span className="text-slate-600 font-semibold">
                          Job # {activeWo.jobNumber || '4051714'} (
                          {activeWo.status === 'NEW' ? 'Awaiting Schedule' : activeWo.status})
                        </span>
                      </div>
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                            <th className="py-2 px-3">Task #</th>
                            <th className="py-2 px-3">Work Type</th>
                            <th className="py-2 px-3">Work Request</th>
                            <th className="py-2 px-3">Duration</th>
                            <th className="py-2 px-3">Appt Preferred</th>
                            <th className="py-2 px-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {(
                            activeWo.tasks || [
                              {
                                taskNumber: 1,
                                jobNumber: activeWo.jobNumber || '4051714',
                                workType: activeWo.workType || 'AC System Installation',
                                workRequest: activeWo.workRequest || activeWo.title,
                                durationDays: 0,
                                durationHours: 1,
                                durationMins: 30,
                                durationLabel: '0d 1h 30m',
                                qty: 1,
                                preferredDate: activeWo.preferredDate || '2026-10-25',
                                preferredSlot: activeWo.preferredSlot || '12:30 PM - 02:00 PM'
                              }
                            ]
                          ).map(task => (
                            <tr key={task.taskNumber}>
                              <td className="py-2.5 px-3 font-semibold">{task.taskNumber}</td>
                              <td className="py-2.5 px-3">{task.workType}</td>
                              <td className="py-2.5 px-3 text-[#283891] font-medium">
                                {task.workRequest}
                              </td>
                              <td className="py-2.5 px-3">{task.durationLabel}</td>
                              <td className="py-2.5 px-3">
                                {task.preferredDate} ({task.preferredSlot})
                              </td>
                              <td className="py-2.5 px-3 text-right space-x-2">
                                <button
                                  onClick={() => {
                                    setEditJobData(task);
                                    setActiveDrawer('EDIT_JOB');
                                  }}
                                  className="px-2 py-1 border border-slate-300 rounded text-[11px] hover:bg-slate-100 cursor-pointer"
                                >
                                  Edit Job
                                </button>
                                <button
                                  onClick={() => setActiveDrawer('SCHEDULE_APPOINTMENT')}
                                  className="px-2 py-1 bg-[#283891] text-white rounded text-[11px] hover:bg-[#1e2a6e] cursor-pointer"
                                >
                                  Schedule
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Pricing Accordion */}
                    <div className="border border-slate-200 rounded overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#283891]">^ Customer Price / Pricing</span>
                          <span className="w-5 h-5 rounded-full bg-[#283891] text-white text-[11px] font-bold flex items-center justify-center">
                            {activeWo.pricingItems?.length || 1}
                          </span>
                        </div>
                        <button
                          onClick={() => setActiveDrawer('ADD_PRICING')}
                          className="px-2.5 py-1 bg-[#283891] text-white rounded text-[11px] font-semibold cursor-pointer"
                        >
                          + Add Pricing
                        </button>
                      </div>
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                            <th className="py-2 px-3">Description</th>
                            <th className="py-2 px-3">Unit</th>
                            <th className="py-2 px-3">Qty / Duration</th>
                            <th className="py-2 px-3">Unit Price</th>
                            <th className="py-2 px-3">Sub Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {(activeWo.pricingItems || []).map(p => (
                            <tr key={p.id}>
                              <td className="py-2 px-3 text-[#283891] font-medium">
                                {p.description}
                              </td>
                              <td className="py-2 px-3">{p.unit}</td>
                              <td className="py-2 px-3">{p.qty}</td>
                              <td className="py-2 px-3">AED {p.unitPrice.toFixed(2)}</td>
                              <td className="py-2 px-3 font-semibold">
                                AED {p.subTotal.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Vendor Cost Accordion */}
                    <div className="border border-slate-200 rounded overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                        <span className="font-bold text-[#283891]">^ Vendor Cost</span>
                        <span className="w-5 h-5 rounded-full bg-[#283891] text-white text-[11px] font-bold flex items-center justify-center">
                          {activeWo.vendorCostItems?.length || 1}
                        </span>
                      </div>
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                            <th className="py-2 px-3">Description</th>
                            <th className="py-2 px-3">Unit</th>
                            <th className="py-2 px-3">Vendor Cost</th>
                            <th className="py-2 px-3">Adjustment</th>
                            <th className="py-2 px-3">Remarks</th>
                            <th className="py-2 px-3">Vendor Cost After Adjustment</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {(activeWo.vendorCostItems || []).map(vc => (
                            <tr key={vc.id}>
                              <td className="py-2 px-3 text-[#283891] font-medium flex items-center gap-2">
                                <span>{vc.description}</span>
                                <button
                                  onClick={() => {
                                    setAdjustingVendorLine({
                                      isWizard: false,
                                      lineId: vc.id,
                                      adjustmentType: 'Price',
                                      vendorCost: vc.vendorCost,
                                      adjustment: vc.adjustment,
                                      remarks: vc.remarks
                                    });
                                    setActiveDrawer('VENDOR_ADJUSTMENT');
                                  }}
                                  className="text-slate-400 hover:text-[#283891] cursor-pointer"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                              <td className="py-2 px-3">{vc.unit}</td>
                              <td className="py-2 px-3">AED {vc.vendorCost.toFixed(2)}</td>
                              <td className="py-2 px-3">AED {vc.adjustment.toFixed(2)}</td>
                              <td className="py-2 px-3 text-slate-500">{vc.remarks || '-'}</td>
                              <td className="py-2 px-3 font-bold">
                                AED {vc.vendorCostAfterAdjustment.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* SLA Details Accordion */}
                    <div className="border border-slate-200 rounded overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 font-bold text-[#283891] flex items-center justify-between">
                        <span>^ SLA Details</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          Within SLA Target
                        </span>
                      </div>
                      <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
                        <div>
                          <span className="block text-slate-500 mb-1">SLA Policy Name</span>
                          <span className="font-semibold text-slate-800">
                            {cust?.slaName || '24x7 Enterprise Gold SLA'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Response Target</span>
                          <span className="font-semibold text-slate-800">
                            {activeWo.slaResponseHours} Hours ( Countdown: {respTimer.hrs}h{' '}
                            {respTimer.mins}m )
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Resolution Target</span>
                          <span className="font-semibold text-slate-800">
                            {activeWo.slaResolutionHours} Hours ( Countdown: {resoTimer.hrs}h{' '}
                            {resoTimer.mins}m )
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-500 mb-1">Arrival Security PIN</span>
                          <span className="font-mono font-bold text-[#283891]">
                            {activeWo.arrivalSecurityPin || '4829'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Notes & Special Instructions Accordion */}
                    <div className="border border-slate-200 rounded overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 font-bold text-[#283891] flex items-center justify-between">
                        <span>^ Notes &amp; Special Instructions ({woNotesList.length})</span>
                      </div>
                      <div className="p-4 space-y-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={woNoteDraft}
                            onChange={e => setWoNoteDraft(e.target.value)}
                            placeholder="Add a dispatch or engineering service note..."
                            className="flex-1 px-3 py-1.5 border border-slate-300 rounded text-xs"
                          />
                          <button
                            onClick={() => {
                              if (!woNoteDraft.trim()) return;
                              setWoNotesList(prev => [
                                {
                                  id: `NT-${Date.now()}`,
                                  author: 'Admin FieldPlus',
                                  role: 'Super Admin',
                                  text: woNoteDraft.trim(),
                                  createdAt: new Date().toLocaleString()
                                },
                                ...prev
                              ]);
                              setWoNoteDraft('');
                            }}
                            className="px-3.5 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                          >
                            + Add Note
                          </button>
                        </div>
                        <div className="space-y-2">
                          {woNotesList.map(n => (
                            <div
                              key={n.id}
                              className="p-2.5 rounded bg-slate-50 border border-slate-200 flex items-start justify-between gap-2"
                            >
                              <div>
                                <div className="font-bold text-slate-800">
                                  {n.author}{' '}
                                  <span className="text-[10px] font-normal text-slate-500">
                                    ({n.role})
                                  </span>
                                </div>
                                <p className="text-slate-600 mt-0.5">{n.text}</p>
                              </div>
                              <span className="text-[10px] text-slate-400 shrink-0">
                                {n.createdAt}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Attachments & Audit Logs Accordions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="border border-slate-200 rounded overflow-hidden">
                        <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 font-bold text-[#283891]">
                          ^ Attachments ({(activeWo.attachments?.length || 0) + 2})
                        </div>
                        <div className="p-3 space-y-2">
                          {[
                            {
                              fileName: 'KEO_RAK_Rooftop_Duct_Schematic_v2.pdf',
                              size: '480 KB',
                              by: 'Admin FieldPlus'
                            },
                            {
                              fileName: 'Before_Installation_Site_Photo_01.jpg',
                              size: '1,120 KB',
                              by: 'Jack Smith'
                            },
                            ...(activeWo.attachments || []).map(a => ({
                              fileName: a.fileName,
                              size: `${a.sizeKb} KB`,
                              by: a.uploadedBy
                            }))
                          ].map((att, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200"
                            >
                              <span className="font-medium text-[#283891] flex items-center gap-1.5">
                                <Paperclip className="w-3.5 h-3.5" />
                                {att.fileName}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                {att.size} · {att.by}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded overflow-hidden">
                        <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 font-bold text-[#283891]">
                          ^ Work Order Audit Logs (3)
                        </div>
                        <div className="p-3 space-y-2 text-[11px]">
                          <div className="p-2 rounded bg-slate-50 border border-slate-200">
                            <span className="font-bold text-[#283891]">14/06/2024 02:35 PM</span> —
                            Technician <strong>Jack Smith</strong> updated status to{' '}
                            <strong>On Site</strong> (GPS Verified).
                          </div>
                          <div className="p-2 rounded bg-slate-50 border border-slate-200">
                            <span className="font-bold text-[#283891]">14/06/2024 11:20 AM</span> —
                            Auto-Scheduled to <strong>Jack Smith</strong> via Distance &amp; Skill
                            Optimization.
                          </div>
                          <div className="p-2 rounded bg-slate-50 border border-slate-200">
                            <span className="font-bold text-[#283891]">14/06/2024 09:45 AM</span> —
                            Work Order created by <strong>Admin FieldPlus</strong>.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* =====================================================================
          SCREEN 6: AUTHORIZE CUSTOMER WORK ORDERS (min_17.jpg)
         ===================================================================== */}
      {subRoute === 'AUTHORIZE_WORK_ORDERS' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="text-xs text-slate-500 flex items-center gap-1">
                <span>Home</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>Work Order</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="font-semibold text-slate-700">
                  Authorize Customer Work Orders
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#283891] mt-1">
                Authorize Customer Work Orders
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onAuthorizeWorkOrders(selectedAuthWoIds, 'AUTHORIZED')}
                disabled={selectedAuthWoIds.length === 0}
                className="px-4 py-1.5 bg-[#283891] hover:bg-[#1e2a6e] disabled:opacity-50 text-white rounded text-xs font-semibold cursor-pointer"
              >
                Authorize
              </button>
              <button
                onClick={() => onAuthorizeWorkOrders(selectedAuthWoIds, 'DECLINED')}
                disabled={selectedAuthWoIds.length === 0}
                className="px-4 py-1.5 bg-[#283891] hover:bg-rose-700 disabled:opacity-50 text-white rounded text-xs font-semibold cursor-pointer"
              >
                Decline
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="relative w-72">
              <input
                type="text"
                value={authSearch}
                onChange={e => setAuthSearch(e.target.value)}
                placeholder="Search"
                className="w-full pl-3 pr-8 py-1.5 border border-slate-300 rounded"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2" />
            </div>
            <div className="font-semibold text-slate-600">
              Total Number of Records : {workOrders.length}
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3 w-10">
                    <input
                      type="checkbox"
                      checked={selectedAuthWoIds.length === workOrders.length}
                      onChange={e =>
                        setSelectedAuthWoIds(
                          e.target.checked ? workOrders.map(w => w.id) : []
                        )
                      }
                    />
                  </th>
                  <th className="py-2.5 px-3">WO #</th>
                  <th className="py-2.5 px-3">Customer Name</th>
                  <th className="py-2.5 px-3">Customer ID/CLLI Code</th>
                  <th className="py-2.5 px-3">Customer Type</th>
                  <th className="py-2.5 px-3">Region</th>
                  <th className="py-2.5 px-3">Zone</th>
                  <th className="py-2.5 px-3">Created On</th>
                  <th className="py-2.5 px-3">WO Status</th>
                  <th className="py-2.5 px-3">Authorization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {workOrders
                  .filter(
                    w =>
                      !authSearch ||
                      w.orderNumber.toLowerCase().includes(authSearch.toLowerCase())
                  )
                  .map(wo => {
                    const cust = customers.find(c => c.id === wo.customerId);
                    const checked = selectedAuthWoIds.includes(wo.id);
                    return (
                      <tr key={wo.id} className="hover:bg-blue-50/40">
                        <td className="py-2.5 px-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={e => {
                              if (e.target.checked) {
                                setSelectedAuthWoIds(prev => [...prev, wo.id]);
                              } else {
                                setSelectedAuthWoIds(prev => prev.filter(id => id !== wo.id));
                              }
                            }}
                          />
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#283891]">{wo.orderNumber}</td>
                        <td className="py-2.5 px-3">{cust?.companyName || 'KEO'}</td>
                        <td className="py-2.5 px-3">{cust?.code || '91770'}</td>
                        <td className="py-2.5 px-3">{cust?.customerType || 'Business'}</td>
                        <td className="py-2.5 px-3">{wo.region || 'RAK'}</td>
                        <td className="py-2.5 px-3">{wo.zone || 'Z01'}</td>
                        <td className="py-2.5 px-3">
                          {new Date(wo.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-2.5 px-3">
                          {wo.status === 'NEW' ? 'Awaiting Schedule' : wo.status}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              wo.authorizationStatus === 'AUTHORIZED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : wo.authorizationStatus === 'DECLINED'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {wo.authorizationStatus || 'PENDING'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          SCREEN 7: BULK UPLOAD ATTACHMENTS (min_19.jpg)
         ===================================================================== */}
      {subRoute === 'BULK_UPLOAD_ATTACHMENTS' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-5 space-y-5">
          <div>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <span>Home</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span>Work Order</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold text-slate-700">Bulk Upload Attachments</span>
            </div>
            <h2 className="text-lg font-bold text-[#283891] mt-1">Bulk Upload Attachments</h2>
          </div>

          <div className="border border-slate-200 rounded p-4 space-y-4 text-xs">
            <h3 className="font-bold text-[#283891]">
              Select Jobs to Apply (All 8 Video Filter Criteria)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-slate-500 mb-1">1. Work Category</label>
                <select
                  value={bulkFilterCategory}
                  onChange={e => setBulkFilterCategory(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="ALL">Select All Categories</option>
                  <option value="Installation">Installation</option>
                  <option value="Configuration">Configuration</option>
                  <option value="Audit">Audit</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">2. Job Status</label>
                <select
                  value={bulkFilterStatus}
                  onChange={e => setBulkFilterStatus(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="ALL">Select All Statuses</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="NEW">Awaiting Schedule</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">3. Brand</label>
                <select
                  value={bulkFilterBrand}
                  onChange={e => setBulkFilterBrand(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="ALL">All Brands (Daikin / Carrier / Cisco)</option>
                  <option value="Carrier">Carrier</option>
                  <option value="Daikin">Daikin</option>
                  <option value="Cisco">Cisco</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">4. Work Type</label>
                <select
                  value={bulkFilterWorkType}
                  onChange={e => setBulkFilterWorkType(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="ALL">All Work Types</option>
                  <option value="AC System Installation">AC System Installation</option>
                  <option value="Ventilator Unit Installation">Ventilator Unit Installation</option>
                  <option value="Network Configuration">Network Configuration</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">5. Customer Type</label>
                <select
                  value={bulkFilterCustType}
                  onChange={e => setBulkFilterCustType(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="ALL">All Customer Types</option>
                  <option value="Business">Business</option>
                  <option value="Individual">Individual</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">6. Equipment Model</label>
                <select
                  value={bulkFilterModel}
                  onChange={e => setBulkFilterModel(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="ALL">All Models (VH-900X / VRV-IV-500)</option>
                  <option value="VH-900X">VH-900X</option>
                  <option value="VRV-IV-500">VRV-IV-500</option>
                  <option value="Meraki-MX250">Meraki-MX250</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">7. Project Name</label>
                <select
                  value={bulkFilterProject}
                  onChange={e => setBulkFilterProject(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="ALL">All Projects</option>
                  <option value="RAK Infrastructure & HVAC Modernization">
                    RAK Infrastructure &amp; HVAC Modernization
                  </option>
                  <option value="Al Nuaimi Commercial Towers">
                    Al Nuaimi Commercial Towers
                  </option>
                  <option value="Pharma Cleanroom HVAC & Telemetry">
                    Pharma Cleanroom HVAC &amp; Telemetry
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">8. Created From / To Date</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="date"
                    value={bulkFilterDateFrom}
                    onChange={e => setBulkFilterDateFrom(e.target.value)}
                    className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                  />
                  <input
                    type="date"
                    value={bulkFilterDateTo}
                    onChange={e => setBulkFilterDateTo(e.target.value)}
                    className="px-2 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded p-4 space-y-4 text-xs">
            <h3 className="font-bold text-[#283891]">Select Item to Upload</h3>
            <div className="flex flex-wrap items-end gap-4">
              <div className="w-56">
                <label className="block text-slate-500 mb-1">Type</label>
                <select className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white">
                  <option value="Attachment">Attachment</option>
                  <option value="Checklist">Checklist Template</option>
                  <option value="SafetyManual">Safety Manual</option>
                </select>
              </div>
              <div className="flex-1 min-w-[220px]">
                <label className="block text-slate-500 mb-1">Attachment File Name</label>
                <input
                  type="text"
                  value={bulkFileName}
                  onChange={e => setBulkFileName(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                />
              </div>
              <button
                onClick={async () => {
                  const targetIds = workOrders.map(w => w.id);
                  await onBulkUploadAttachments({
                    workOrderIds: targetIds,
                    fileName: bulkFileName,
                    fileType: 'application/pdf',
                    sizeKb: 480
                  });
                  setUploadHistory(prev => [
                    {
                      id: `UP-${Date.now().toString().slice(-3)}`,
                      fileName: bulkFileName,
                      jobCount: targetIds.length,
                      uploadedAt: new Date().toLocaleString()
                    },
                    ...prev
                  ]);
                }}
                className="px-5 py-1.5 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded font-semibold cursor-pointer"
              >
                Upload to {workOrders.length} Matching Jobs
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200">
              <h4 className="font-bold text-[#283891] mb-2">Upload History</h4>
              <div className="space-y-1.5">
                {uploadHistory.map(h => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded border border-slate-200"
                  >
                    <span className="font-medium text-slate-700 flex items-center gap-2">
                      <Paperclip className="w-3.5 h-3.5 text-[#283891]" />
                      {h.fileName}
                    </span>
                    <span className="text-slate-500">
                      Applied to <strong>{h.jobCount} jobs</strong> · {h.uploadedAt}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SCREEN 8: TECHNICIAN JOB DETAILS WITH SLA TIMERS & STATUS CARDS (min_30 & min_32)
         ===================================================================== */}
      {subRoute === 'TECHNICIAN_JOBS' && activeWo && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-5 space-y-5">
          {(() => {
            const cust = customers.find(c => c.id === activeWo.customerId) || customers[0];
            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <div className="text-xs text-slate-500 flex items-center gap-1">
                      <span>Home</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span>Technician</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span>Manage Technician Jobs</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                      <span className="font-semibold text-slate-700">Job Details</span>
                    </div>
                    <h2 className="text-lg font-bold text-[#283891] mt-1">
                      Job # {activeWo.jobNumber || '4051694'} ({activeWo.orderNumber}) for{' '}
                      {cust?.companyName}
                    </h2>
                  </div>

                  {/* Live Digital SLA Countdown Clocks (min_30.jpg) */}
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="text-center">
                      <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1 mb-1">
                        <Clock className="w-3 h-3 text-emerald-600" />
                        <span>Time to Response</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-mono">
                        {[
                          { v: respTimer.days, l: 'Days' },
                          { v: respTimer.hrs, l: 'Hrs' },
                          { v: respTimer.mins, l: 'Mins' },
                          { v: respTimer.secs, l: 'Secs' }
                        ].map((b, i) => (
                          <div
                            key={i}
                            className="bg-slate-200 px-2 py-1 rounded text-center min-w-[38px]"
                          >
                            <div className="font-bold text-slate-800">{b.v}</div>
                            <div className="text-[9px] text-slate-500">{b.l}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1 mb-1">
                        <Clock className="w-3 h-3 text-emerald-600" />
                        <span>Time to Resolution</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-mono">
                        {[
                          { v: resoTimer.days, l: 'Days' },
                          { v: resoTimer.hrs, l: 'Hrs' },
                          { v: resoTimer.mins, l: 'Mins' },
                          { v: resoTimer.secs, l: 'Secs' }
                        ].map((b, i) => (
                          <div
                            key={i}
                            className="bg-slate-200 px-2 py-1 rounded text-center min-w-[38px]"
                          >
                            <div className="font-bold text-slate-800">{b.v}</div>
                            <div className="text-[9px] text-slate-500">{b.l}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-2 border-[#283891] text-[#283891] px-3 py-2 rounded font-bold text-xs flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>
                        {activeWo.status === 'RESOLVED' ? 'Job Submitted' : activeWo.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Update Status Section with 4 Visual Cards (En Route, On Site, Completed, Unresolved - min_30.jpg) */}
                <div className="border border-slate-200 rounded overflow-hidden">
                  <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#283891]">^ Update Status</span>
                    <button
                      onClick={() =>
                        onTransitionStatus(
                          activeWo.id,
                          techStatusSelection,
                          techRemarks || techReason,
                          activeWo.assignedTechnicianId
                        )
                      }
                      className="px-5 py-1.5 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded text-xs font-semibold cursor-pointer"
                    >
                      Update
                    </button>
                  </div>

                  <div className="p-5 space-y-5 text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        {
                          key: 'EN_ROUTE' as const,
                          label: 'En Route',
                          time: activeWo.enRouteAt || '14/06/2024 02:35 PM',
                          done: Boolean(activeWo.enRouteAt)
                        },
                        {
                          key: 'ON_SITE' as const,
                          label: 'On Site',
                          time: activeWo.onSiteAt || '14/06/2024 02:35 PM',
                          done: Boolean(activeWo.onSiteAt)
                        },
                        {
                          key: 'RESOLVED' as const,
                          label: 'Completed',
                          time: activeWo.resolvedAt || '14/06/2024 03:10 PM',
                          done: activeWo.status === 'RESOLVED'
                        },
                        {
                          key: 'ON_HOLD' as const,
                          label: 'Unresolved',
                          time: activeWo.holdReason || '-',
                          done: activeWo.status === 'ON_HOLD'
                        }
                      ].map(card => {
                        const selected = techStatusSelection === card.key;
                        return (
                          <div
                            key={card.key}
                            onClick={() => setTechStatusSelection(card.key)}
                            className={`border-2 rounded-lg p-4 text-center cursor-pointer transition-all relative ${
                              selected
                                ? 'border-[#283891] bg-blue-50/30 shadow-xs'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="w-10 h-10 rounded-full bg-blue-100 text-[#283891] mx-auto flex items-center justify-center mb-2">
                              {card.key === 'EN_ROUTE' && <Navigation className="w-5 h-5" />}
                              {card.key === 'ON_SITE' && <MapPin className="w-5 h-5" />}
                              {card.key === 'RESOLVED' && <Wrench className="w-5 h-5" />}
                              {card.key === 'ON_HOLD' && <AlertCircle className="w-5 h-5" />}
                            </div>
                            <div className="font-bold text-slate-800">{card.label}</div>
                            <div className="text-[11px] text-slate-500 mt-1">{card.time}</div>
                            {card.done && (
                              <span className="w-5 h-5 rounded-full bg-[#283891] text-white flex items-center justify-center mx-auto mt-2">
                                <Check className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-500 mb-1">Reason</label>
                        <select
                          value={techReason}
                          onChange={e => setTechReason(e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                        >
                          <option value="">Select</option>
                          <option value="Standard Completion">Standard Completion</option>
                          <option value="Customer Requested Reschedule">
                            Customer Requested Reschedule
                          </option>
                          <option value="Spare Part Required">Spare Part Required</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Remarks</label>
                        <input
                          type="text"
                          value={techRemarks}
                          onChange={e => setTechRemarks(e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                      <div>
                        <span className="block text-slate-500 mb-1">Planned Duration</span>
                        <span className="font-bold text-slate-800">0d 1h 30m</span>
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Actual Travel (Miles)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={actualTravelMiles}
                          onChange={e => setActualTravelMiles(Number(e.target.value))}
                          className="w-36 px-2.5 py-1 border border-slate-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Actual Worked Duration</label>
                        <div className="flex items-center gap-2">
                          <select
                            value={actualWorkedHrs}
                            onChange={e => setActualWorkedHrs(Number(e.target.value))}
                            className="px-2 py-1 border border-slate-300 rounded"
                          >
                            {[0, 1, 2, 3, 4].map(h => (
                              <option key={h} value={h}>
                                {h} hr
                              </option>
                            ))}
                          </select>
                          <select
                            value={actualWorkedMins}
                            onChange={e => setActualWorkedMins(Number(e.target.value))}
                            className="px-2 py-1 border border-slate-300 rounded"
                          >
                            {[0, 15, 30, 45].map(m => (
                              <option key={m} value={m}>
                                {m} min
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pricing Accordion with Add Pricing Drawer button (min_32.jpg) */}
                <div className="border border-slate-200 rounded overflow-hidden text-xs">
                  <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#283891]">^ Pricing</span>
                      <span className="w-5 h-5 rounded-full bg-[#283891] text-white text-[11px] font-bold flex items-center justify-center">
                        {activeWo.pricingItems?.length || 0}
                      </span>
                    </div>
                    <button
                      onClick={() => setActiveDrawer('ADD_PRICING')}
                      className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                    >
                      + Add Pricing
                    </button>
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                        <th className="py-2 px-3">Description</th>
                        <th className="py-2 px-3">Unit</th>
                        <th className="py-2 px-3">Qty / Duration</th>
                        <th className="py-2 px-3">Unit Price</th>
                        <th className="py-2 px-3">Sub Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(activeWo.pricingItems || []).map(p => (
                        <tr key={p.id}>
                          <td className="py-2 px-3 text-[#283891] font-medium">{p.description}</td>
                          <td className="py-2 px-3">{p.unit}</td>
                          <td className="py-2 px-3">{p.qty}</td>
                          <td className="py-2 px-3">AED {p.unitPrice.toFixed(2)}</td>
                          <td className="py-2 px-3 font-semibold">AED {p.subTotal.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* 8 Bottom Execution Tabs from Video (min_30.jpg & min_32.jpg): Check List | Forms | Parts | Additional Charges | Previous Jobs | Serial # | Tag # | Logs */}
                <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                  <div className="bg-slate-100 border-b border-slate-200 px-3 py-2 flex flex-wrap gap-1.5">
                    {[
                      { id: 'CHECK_LIST' as const, label: 'Check List (4)' },
                      { id: 'FORMS' as const, label: 'Forms (2)' },
                      { id: 'PARTS' as const, label: 'Parts (2)' },
                      { id: 'ADDITIONAL_CHARGES' as const, label: 'Additional Charges' },
                      { id: 'PREVIOUS_JOBS' as const, label: 'Previous Jobs (3)' },
                      { id: 'SERIAL_NO' as const, label: 'Serial #' },
                      { id: 'TAG_NO' as const, label: 'Tag #' },
                      { id: 'LOGS' as const, label: 'Logs (4)' }
                    ].map(t => (
                      <button
                        key={t.id}
                        onClick={() => setTechBottomTab(t.id)}
                        className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${
                          techBottomTab === t.id
                            ? 'bg-[#283891] text-white'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="p-4 bg-white">
                    {techBottomTab === 'CHECK_LIST' && (
                      <div className="space-y-2.5">
                        {techChecklistItems.map(item => (
                          <label
                            key={item.id}
                            className="flex items-center justify-between p-2.5 rounded border border-slate-200 hover:bg-blue-50/30 cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={item.passed}
                                onChange={e =>
                                  setTechChecklistItems(prev =>
                                    prev.map(c =>
                                      c.id === item.id ? { ...c, passed: e.target.checked } : c
                                    )
                                  )
                                }
                              />
                              <span className="font-semibold text-slate-800">{item.step}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                              {item.category} · {item.passed ? 'Passed' : 'Pending'}
                            </span>
                          </label>
                        ))}
                      </div>
                    )}

                    {techBottomTab === 'FORMS' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-3 rounded border border-slate-200 bg-slate-50 flex items-center justify-between">
                          <div>
                            <div className="font-bold text-[#283891]">
                              HVAC Static Pressure &amp; Airflow Commissioning Form
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Submitted by Jack Smith · Static Pressure: 450 Pa · CFM: 2,400
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            Completed
                          </span>
                        </div>
                        <div className="p-3 rounded border border-slate-200 bg-slate-50 flex items-center justify-between">
                          <div>
                            <div className="font-bold text-[#283891]">
                              Customer Site Sign-Off &amp; Safety Clearance Form
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Signed by Tariq Al Qasimi · Security PIN Verified: 4829
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            Signed
                          </span>
                        </div>
                      </div>
                    )}

                    {techBottomTab === 'PARTS' && (
                      <table className="w-full text-left border-collapse border border-slate-200">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 font-bold">
                            <th className="py-2 px-3">Part #</th>
                            <th className="py-2 px-3">Part Name</th>
                            <th className="py-2 px-3">Warehouse / Bin</th>
                            <th className="py-2 px-3">Qty Used</th>
                            <th className="py-2 px-3">Unit Price (AED)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          <tr>
                            <td className="py-2 px-3 font-mono font-bold text-[#283891]">
                              PRT-AC-001
                            </td>
                            <td className="py-2 px-3">Commercial Exhaust Vent Hood Assembly</td>
                            <td className="py-2 px-3">RAK Central Warehouse Z01 · BIN-A01</td>
                            <td className="py-2 px-3 font-semibold">1</td>
                            <td className="py-2 px-3 font-semibold">AED 450.00</td>
                          </tr>
                          <tr>
                            <td className="py-2 px-3 font-mono font-bold text-[#283891]">
                              PRT-AC-002
                            </td>
                            <td className="py-2 px-3">Daikin VRV-IV Inverter Control PCB</td>
                            <td className="py-2 px-3">RAK Central Warehouse Z01 · BIN-B04</td>
                            <td className="py-2 px-3 font-semibold">1</td>
                            <td className="py-2 px-3 font-semibold">AED 820.00</td>
                          </tr>
                        </tbody>
                      </table>
                    )}

                    {techBottomTab === 'ADDITIONAL_CHARGES' && (
                      <div className="flex items-center justify-between p-3 rounded bg-slate-50 border border-slate-200">
                        <div>
                          <div className="font-bold text-slate-800">
                            Rooftop Crane Hoist &amp; Gate Permit Charge
                          </div>
                          <div className="text-slate-500 text-[11px]">
                            Charge To: Customer &amp; Technician · Approved by Dispatch
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-[#283891]">AED 120.00</span>
                          <button
                            onClick={() => setActiveDrawer('ADD_PRICING')}
                            className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                          >
                            + Add Charge
                          </button>
                        </div>
                      </div>
                    )}

                    {techBottomTab === 'PREVIOUS_JOBS' && (
                      <div className="space-y-2">
                        {[
                          {
                            job: '4051688',
                            wo: 'WO10064',
                            date: '02/05/2024',
                            desc: 'Initial Site Survey & Rooftop Curb Measurement',
                            tech: 'Jack Smith'
                          },
                          {
                            job: '4051691',
                            wo: 'WO10068',
                            date: '21/05/2024',
                            desc: 'Electrical 400V Isolator & Conduit Pre-Wiring',
                            tech: 'Mark'
                          }
                        ].map(pj => (
                          <div
                            key={pj.job}
                            className="p-2.5 rounded border border-slate-200 flex items-center justify-between"
                          >
                            <div>
                              <span className="font-bold text-[#283891]">
                                Job # {pj.job} ({pj.wo})
                              </span>{' '}
                              — <span className="font-medium text-slate-800">{pj.desc}</span>
                            </div>
                            <span className="text-slate-500">
                              {pj.date} · Tech: <strong>{pj.tech}</strong>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {techBottomTab === 'SERIAL_NO' && (
                      <div className="p-3 rounded border border-slate-200 bg-slate-50 flex items-center justify-between">
                        <div>
                          <span className="text-slate-500">Verified Equipment Serial #: </span>
                          <strong className="font-mono text-[#283891]">SN-RAK-99012</strong> (Carrier
                          VH-900X Rooftop Vent Hood)
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          Barcode Scanned
                        </span>
                      </div>
                    )}

                    {techBottomTab === 'TAG_NO' && (
                      <div className="p-3 rounded border border-slate-200 bg-slate-50 flex items-center justify-between">
                        <div>
                          <span className="text-slate-500">Customer Asset Tag #: </span>
                          <strong className="font-mono text-[#283891]">TAG-KEO-001</strong> (Location:
                          Al Nakheel Tower A Rooftop)
                        </div>
                        <span className="px-2 py-0.5 rounded bg-blue-100 text-[#283891] font-bold text-[10px]">
                          RFID / QR Verified
                        </span>
                      </div>
                    )}

                    {techBottomTab === 'LOGS' && (
                      <div className="space-y-1.5 text-[11px]">
                        <div className="p-2 rounded bg-slate-50 border border-slate-200">
                          <strong>14/06/2024 03:10 PM</strong> — Checklist &amp; Actual Worked
                          Duration (1h 30m) logged by <strong>Jack Smith</strong>.
                        </div>
                        <div className="p-2 rounded bg-slate-50 border border-slate-200">
                          <strong>14/06/2024 02:35 PM</strong> — Status updated to{' '}
                          <strong>On Site</strong> (GPS: 25.7895° N, 55.9432° E · Travel: 1.56
                          Miles).
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* =====================================================================
          MODAL: WORK ORDER CREATED SUCCESSFULLY (min_14.jpg)
         ===================================================================== */}
      {createdSuccessWo && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full p-6 text-center space-y-4 border border-slate-200">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <Check className="w-7 h-7 stroke-[2.5]" />
            </div>
            <h3 className="text-lg font-bold text-[#283891]">
              Work Order Created Successfully
            </h3>
            <div className="text-sm font-bold text-slate-800">
              Work Order #:{' '}
              <span className="text-[#283891] underline">{createdSuccessWo.orderNumber}</span>
            </div>
            <p className="text-xs text-slate-600">
              {selectedCustomer?.companyName}, {activeSite?.address}, {activeSite?.city},{' '}
              {activeSite?.country || 'AE'}
            </p>
            <p className="text-xs font-semibold text-slate-700">
              {createdSuccessWo.assignedTechnicianId
                ? `Job 'Scheduled' to ${
                    technicians.find(t => t.id === createdSuccessWo.assignedTechnicianId)
                      ?.displayName || 'Mark'
                  } on ${createdSuccessWo.preferredDate} (${createdSuccessWo.preferredSlot})`
                : `Job 'Awaiting Schedule'`}
            </p>

            <div className="flex items-center justify-center gap-3 pt-3">
              <button
                onClick={() => {
                  setSelectedWorkOrderId(createdSuccessWo.id);
                  setCreatedSuccessWo(null);
                  setSubRoute('WORK_ORDER_DETAILS');
                  setActiveDrawer('SCHEDULE_APPOINTMENT');
                }}
                className="px-4 py-2 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded text-xs font-semibold cursor-pointer"
              >
                Schedule Appointment
              </button>
              <button
                onClick={() => {
                  setSelectedWorkOrderId(createdSuccessWo.id);
                  setCreatedSuccessWo(null);
                  setSubRoute('WORK_ORDER_DETAILS');
                }}
                className="px-4 py-2 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded text-xs font-semibold cursor-pointer"
              >
                Continue
              </button>
              <button
                onClick={() => {
                  setCreatedSuccessWo(null);
                  setSubRoute('MANAGE_WORK_ORDERS');
                }}
                className="px-4 py-2 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          RIGHT SLIDE-OVER DRAWERS (Edit Job, Schedule Appointment, Vendor Adjustment, Add Pricing)
         ===================================================================== */}
      {activeDrawer !== 'NONE' && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
          {/* 1. EDIT JOB DRAWER (min_18.jpg) */}
          {activeDrawer === 'EDIT_JOB' && (
            <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col">
              <div className="bg-[#283891] text-white px-5 py-3.5 flex items-center justify-between">
                <h3 className="font-bold text-sm">Edit Job</h3>
              </div>
              <div className="flex items-center justify-end gap-2 px-5 py-2.5 border-b border-slate-200">
                <button
                  onClick={handleSaveEditJobDrawer}
                  className="w-7 h-7 rounded-full border border-slate-400 flex items-center justify-center text-slate-700 hover:bg-emerald-50 hover:border-emerald-600 hover:text-emerald-700 cursor-pointer"
                  title="Save"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveDrawer('NONE')}
                  className="w-7 h-7 rounded-full border border-slate-400 flex items-center justify-center text-slate-700 hover:bg-rose-50 hover:border-rose-600 hover:text-rose-700 cursor-pointer"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
                <div>
                  <span className="text-slate-500 block">Job #</span>
                  <span className="font-bold text-slate-800 text-sm">{editJobData.jobNumber}</span>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Work Type</label>
                  <select
                    value={editJobData.workType}
                    onChange={e =>
                      setEditJobData({ ...editJobData, workType: e.target.value })
                    }
                    className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="AC System Installation">AC System Installation</option>
                    <option value="Ventilator Unit Installation">
                      Ventilator Unit Installation
                    </option>
                    <option value="Network Audit">Network Audit</option>
                    <option value="Network Configuration">Network Configuration</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Work Request</label>
                  <select
                    value={editJobData.workRequest}
                    onChange={e =>
                      setEditJobData({ ...editJobData, workRequest: e.target.value })
                    }
                    className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
                  >
                    {workOrderMaster.map(m => (
                      <option key={m.id} value={m.workRequest}>
                        {m.workRequest}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Planned Duration</label>
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={editJobData.durationDays}
                      onChange={e =>
                        setEditJobData({ ...editJobData, durationDays: Number(e.target.value) })
                      }
                      className="px-2 py-1.5 border border-slate-300 rounded"
                    >
                      <option value={0}>0 day</option>
                      <option value={1}>1 day</option>
                    </select>
                    <select
                      value={editJobData.durationHours}
                      onChange={e =>
                        setEditJobData({ ...editJobData, durationHours: Number(e.target.value) })
                      }
                      className="px-2 py-1.5 border border-slate-300 rounded"
                    >
                      {[0, 1, 2, 3, 4].map(h => (
                        <option key={h} value={h}>
                          {h} hr
                        </option>
                      ))}
                    </select>
                    <select
                      value={editJobData.durationMins}
                      onChange={e =>
                        setEditJobData({ ...editJobData, durationMins: Number(e.target.value) })
                      }
                      className="px-2 py-1.5 border border-slate-300 rounded"
                    >
                      {[0, 15, 30, 45].map(m => (
                        <option key={m} value={m}>
                          {m} min
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Qty</label>
                  <input
                    type="number"
                    value={editJobData.qty}
                    onChange={e =>
                      setEditJobData({ ...editJobData, qty: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={editJobData.preferredDate}
                    onChange={e =>
                      setEditJobData({ ...editJobData, preferredDate: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Preferred Slot</label>
                  <select
                    value={editJobData.preferredSlot}
                    onChange={e =>
                      setEditJobData({ ...editJobData, preferredSlot: e.target.value })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="09:00 AM - 12:00 PM">09:00 AM - 12:00 PM</option>
                    <option value="12:30 PM - 02:00 PM">12:30 PM - 02:00 PM</option>
                    <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Work Request Custom Field</label>
                  <input
                    type="text"
                    value={editJobData.customField || ''}
                    onChange={e =>
                      setEditJobData({ ...editJobData, customField: e.target.value })
                    }
                    placeholder="Enter custom field notes"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 2. SCHEDULE APPOINTMENT DRAWER (min_16.jpg) */}
          {activeDrawer === 'SCHEDULE_APPOINTMENT' && activeWo && (
            <div className="bg-white w-full max-w-3xl h-full shadow-2xl flex flex-col">
              <div className="bg-[#283891] text-white px-5 py-3.5 flex items-center justify-between">
                <h3 className="font-bold text-sm">
                  Schedule Appointment ({activeWo.orderNumber} / Job #{' '}
                  {activeWo.jobNumber || '4051714'})
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleConfirmScheduleAppointment}
                    className="w-7 h-7 rounded-full border border-white/80 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                    title="Confirm Schedule"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveDrawer('NONE')}
                    className="w-7 h-7 rounded-full border border-white/80 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
                {schedFeedback && (
                  <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                    {schedFeedback}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded border border-slate-200">
                  <div>
                    <span className="text-slate-500">Customer: </span>
                    <strong className="text-slate-800">
                      {customers.find(c => c.id === activeWo.customerId)?.companyName || 'KEO'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Job Duration: </span>
                    <strong className="text-slate-800">1Hr 30Mins</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Address: </span>
                    <strong className="text-slate-800">
                      al street, Ras Al Khaimah, Ras Al Khaimah, AE
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Preferred Slot: </span>
                    <strong className="text-slate-800">
                      {activeWo.preferredSlot || '12:30 PM - 02:00 PM'}
                    </strong>
                  </div>
                </div>

                {/* Scheduling Preferences Checkboxes (min_16.jpg) */}
                <div className="border border-slate-200 rounded p-3.5 space-y-2">
                  <div className="font-bold text-[#283891]">^ Scheduling Preferences</div>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    {[
                      { k: 'skill', label: 'Skill' },
                      { k: 'region', label: 'Region' },
                      { k: 'workType', label: 'Work Type' },
                      { k: 'certification', label: 'Certification' },
                      { k: 'overtimeSlots', label: 'Overtime slots' },
                      { k: 'capacity', label: 'Capacity' },
                      { k: 'crew', label: 'Crew' }
                    ].map(pref => (
                      <label key={pref.k} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(schedPrefs as any)[pref.k]}
                          onChange={e =>
                            setSchedPrefs({ ...schedPrefs, [pref.k]: e.target.checked })
                          }
                        />
                        <span>{pref.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Filter Results (min_16.jpg) */}
                <div className="border border-slate-200 rounded p-3.5 space-y-3">
                  <div className="font-bold text-[#283891]">^ Filter Results</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                    <div>
                      <label className="block text-slate-500 mb-1">Vendor</label>
                      <select className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white">
                        <option>FieldPlus Tech</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">
                        Show Technicians Around Km(s)
                      </label>
                      <input
                        type="number"
                        value={schedRadiusKm}
                        onChange={e => setSchedRadiusKm(Number(e.target.value))}
                        className="w-full px-2 py-1.5 border border-slate-300 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Sort By</label>
                      <select
                        value={schedSortBy}
                        onChange={e => setSchedSortBy(e.target.value as any)}
                        className="w-full px-2 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="Travel Time">Travel Time</option>
                        <option value="Distance">Distance</option>
                        <option value="Rating">Rating</option>
                      </select>
                    </div>
                    <div>
                      <button className="px-4 py-1.5 bg-[#283891] text-white rounded font-bold cursor-pointer">
                        GO
                      </button>
                    </div>
                  </div>
                </div>

                {/* Candidate Technicians Table (Jack Smith, Mark, Thomas, Tahir - min_16.jpg) */}
                <div className="border border-slate-200 rounded overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                        <th className="py-2 px-3">Select</th>
                        <th className="py-2 px-3">Technician</th>
                        <th className="py-2 px-3">Distance (Miles)</th>
                        <th className="py-2 px-3">Travel (Mins)</th>
                        <th className="py-2 px-3">Rating</th>
                        <th className="py-2 px-3">Vendor</th>
                        <th className="py-2 px-3">Region</th>
                        <th className="py-2 px-3">Available Hrs</th>
                        <th className="py-2 px-3">Allocated Hrs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {technicians.map((tech, idx) => {
                        const isSelected = selectedCandidateTechId === tech.id;
                        const dist = idx === 0 ? 1.56 : 0.0;
                        return (
                          <tr
                            key={tech.id}
                            onClick={() => setSelectedCandidateTechId(tech.id)}
                            className={`cursor-pointer ${
                              isSelected ? 'bg-blue-50/70 font-semibold' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-2.5 px-3">
                              <input type="radio" checked={isSelected} readOnly />
                            </td>
                            <td className="py-2.5 px-3 text-[#283891] font-bold">
                              {tech.displayName}
                            </td>
                            <td className="py-2.5 px-3">{dist}</td>
                            <td className="py-2.5 px-3">15</td>
                            <td className="py-2.5 px-3">{tech.ratingAverage}</td>
                            <td className="py-2.5 px-3">{tech.vendorName || 'FieldPlus Tech'}</td>
                            <td className="py-2.5 px-3">{tech.region || 'RAK'}</td>
                            <td className="py-2.5 px-3">
                              {(tech.maxDailyHours - tech.currentWorkloadHours).toFixed(1)} Hrs
                            </td>
                            <td className="py-2.5 px-3">{tech.currentWorkloadHours} Hrs</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. VENDOR PAYMENT - ADJUSTMENT DRAWER (min_13.jpg) */}
          {activeDrawer === 'VENDOR_ADJUSTMENT' && adjustingVendorLine && (
            <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col">
              <div className="bg-[#283891] text-white px-5 py-3.5 flex items-center justify-between">
                <h3 className="font-bold text-sm">Vendor Payment - Adjustment</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleConfirmVendorAdjustment}
                    className="w-7 h-7 rounded-full border border-white/80 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveDrawer('NONE')}
                    className="w-7 h-7 rounded-full border border-white/80 flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-5 space-y-4 text-xs">
                <div>
                  <span className="text-slate-500 block mb-1">Adjustment Type</span>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={adjustingVendorLine.adjustmentType === 'Price'}
                        onChange={() =>
                          setAdjustingVendorLine({
                            ...adjustingVendorLine,
                            adjustmentType: 'Price'
                          })
                        }
                      />
                      <span>Price</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={adjustingVendorLine.adjustmentType === 'Flat'}
                        onChange={() =>
                          setAdjustingVendorLine({
                            ...adjustingVendorLine,
                            adjustmentType: 'Flat'
                          })
                        }
                      />
                      <span>Flat</span>
                    </label>
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 block">Vendor Cost</span>
                  <span className="font-bold text-slate-800 text-sm">
                    AED {adjustingVendorLine.vendorCost.toFixed(2)}
                  </span>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Adjustment (AED)</label>
                  <input
                    type="number"
                    value={adjustingVendorLine.adjustment}
                    onChange={e =>
                      setAdjustingVendorLine({
                        ...adjustingVendorLine,
                        adjustment: Number(e.target.value)
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <span className="text-slate-500 block">Adjusted Cost</span>
                  <span className="font-bold text-[#283891] text-sm">
                    AED{' '}
                    {(
                      adjustingVendorLine.vendorCost + Number(adjustingVendorLine.adjustment || 0)
                    ).toFixed(2)}
                  </span>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Remarks *</label>
                  <textarea
                    rows={3}
                    value={adjustingVendorLine.remarks}
                    onChange={e =>
                      setAdjustingVendorLine({
                        ...adjustingVendorLine,
                        remarks: e.target.value
                      })
                    }
                    className="w-full p-2 border border-slate-300 rounded"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 4. ADD PRICING DRAWER (min_32.jpg) */}
          {activeDrawer === 'ADD_PRICING' && (
            <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col">
              <div className="bg-[#283891] text-white px-5 py-3.5 flex items-center justify-between">
                <h3 className="font-bold text-sm">Add Pricing</h3>
              </div>
              <div className="flex items-center justify-end gap-2 px-5 py-2.5 border-b border-slate-200">
                <button
                  onClick={handleConfirmAddPricing}
                  className="w-7 h-7 rounded-full border border-slate-400 flex items-center justify-center text-slate-700 hover:bg-emerald-50 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveDrawer('NONE')}
                  className="w-7 h-7 rounded-full border border-slate-400 flex items-center justify-center text-slate-700 hover:bg-rose-50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1">Charge To</label>
                  <select
                    value={newPricingForm.chargeTo}
                    onChange={e =>
                      setNewPricingForm({ ...newPricingForm, chargeTo: e.target.value as any })
                    }
                    className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="Customer & Technician">Customer & Technician</option>
                    <option value="Customer Only">Customer Only</option>
                    <option value="Warranty">Warranty</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={newPricingForm.description}
                    onChange={e =>
                      setNewPricingForm({ ...newPricingForm, description: e.target.value })
                    }
                    className="w-full p-2 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Unit</label>
                  <select
                    value={newPricingForm.unit}
                    onChange={e =>
                      setNewPricingForm({ ...newPricingForm, unit: e.target.value as any })
                    }
                    className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="Each">Each</option>
                    <option value="Hour">Hour</option>
                    <option value="Lot">Lot</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Qty</label>
                  <input
                    type="number"
                    value={newPricingForm.qty}
                    onChange={e =>
                      setNewPricingForm({ ...newPricingForm, qty: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Unit Price (AED)</label>
                  <input
                    type="number"
                    value={newPricingForm.unitPrice}
                    onChange={e =>
                      setNewPricingForm({ ...newPricingForm, unitPrice: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
