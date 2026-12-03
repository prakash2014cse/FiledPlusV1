import React, { useState } from 'react';
import {
  WorkOrder,
  Customer,
  Site,
  Technician,
  WorkOrderStatus,
  CustomerEquipment
} from '../types/fsm';
import {
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Upload,
  Download,
  CheckCircle2,
  MapPin,
  Search,
  Plus,
  Calendar,
  Clock,
  Wrench,
  Box,
  FileText,
  Briefcase,
  FileCheck,
  Users,
  Sliders,
  Navigation,
  Phone,
  Mail,
  MessageSquare,
  Edit2,
  Trash2,
  X,
  Check,
  AlertTriangle,
  Shield,
  BookOpen,
  Truck,
  ArrowRightLeft,
  Radio
} from 'lucide-react';

export interface VideoMenuTarget {
  category:
    | 'CUSTOMER'
    | 'QUOTE'
    | 'WORK_ORDER'
    | 'PM'
    | 'DISPATCH'
    | 'TECHNICIAN'
    | 'LIVE_MAP'
    | 'INVENTORY'
    | 'PROJECT'
    | 'CONTRACT'
    | 'FSM_ASSIST'
    | 'ADMINISTRATION'
    | 'SETUP';
  subGroup?: string;
  item: string;
}

interface VideoEnterpriseModulesHubProps {
  target: VideoMenuTarget;
  onSelectTarget: (target: VideoMenuTarget) => void;
  workOrders: WorkOrder[];
  customers: Customer[];
  sites: Site[];
  technicians: Technician[];
  onCreateWorkOrder: (payload: any) => Promise<{ workOrder: WorkOrder }>;
  onTransitionStatus: (
    woId: number,
    newStatus: WorkOrderStatus,
    reason?: string,
    techId?: number
  ) => Promise<void>;
  onOpenWorkOrderDetails: (woId: number) => void;
  onCreateCustomer?: (cust: Partial<Customer>, site: Partial<Site>) => Promise<void>;
  onOpenRolePrivileges?: () => void;
  onOpenWorkOrderMaster?: () => void;
  onNewAppointmentForCustomer?: (customerId: number) => void;
  onOpenReports?: (category?: string, subReport?: string) => void;
}

export const VideoEnterpriseModulesHub: React.FC<VideoEnterpriseModulesHubProps> = ({
  target,
  onSelectTarget,
  workOrders,
  customers,
  sites,
  technicians,
  onCreateWorkOrder,
  onTransitionStatus,
  onOpenWorkOrderDetails,
  onCreateCustomer,
  onOpenRolePrivileges,
  onOpenWorkOrderMaster,
  onNewAppointmentForCustomer,
  onOpenReports
}) => {
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const showBanner = (msg: string) => {
    setActionBanner(msg);
    setTimeout(() => setActionBanner(null), 4000);
  };

  // =========================================================================
  // 1. CUSTOMER MODULE STATE (frame_011 - frame_014 & menu_08)
  // =========================================================================
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerAccordions, setCustomerAccordions] = useState<Record<string, boolean>>({
    addresses: true,
    billing: true,
    contacts: true,
    equipment: true,
    vendors: true,
    workOrders: true,
    quotes: true
  });
  const [showAddMultipleEquipModal, setShowAddMultipleEquipModal] = useState(false);
  const [extraEquipments, setExtraEquipments] = useState<CustomerEquipment[]>([
    {
      id: 'EQ-KEO-01',
      name: 'Rooftop Centrifugal Exhaust Vent Hood',
      brand: 'Carrier',
      model: 'VH-900X',
      serialNumber: 'SN-RAK-99012',
      tagNumber: 'TAG-KEO-001',
      warrantyStatus: 'In Warranty',
      installedDate: '2024-01-15'
    },
    {
      id: 'EQ-KEO-02',
      name: 'Package Chiller HVAC Unit 50TR',
      brand: 'Daikin',
      model: 'VRV-IV-500',
      serialNumber: 'SN-RAK-99013',
      tagNumber: 'TAG-KEO-002',
      warrantyStatus: 'In Warranty',
      installedDate: '2024-02-10'
    },
    {
      id: 'EQ-KEO-03',
      name: 'Industrial Fresh Air Handling Unit (FAHU)',
      brand: 'York',
      model: 'YORK-FAHU-12',
      serialNumber: 'SN-RAK-99014',
      tagNumber: 'TAG-KEO-003',
      warrantyStatus: 'In Warranty',
      installedDate: '2024-03-04'
    },
    {
      id: 'EQ-KEO-04',
      name: 'Cleanroom Differential Pressure Controller',
      brand: 'Honeywell',
      model: 'DP-PRO-400',
      serialNumber: 'SN-RAK-99015',
      tagNumber: 'TAG-KEO-004',
      warrantyStatus: 'Out of Warranty',
      installedDate: '2022-08-19'
    },
    {
      id: 'EQ-KEO-05',
      name: 'Precision Server Room CRAC Unit 30TR',
      brand: 'Stulz',
      model: 'CYBERAIR-3PRO',
      serialNumber: 'SN-RAK-99018',
      tagNumber: 'TAG-KEO-005',
      warrantyStatus: 'In Warranty',
      installedDate: '2024-04-02'
    },
    {
      id: 'EQ-KEO-06',
      name: 'Automated BMS BACnet IP Gateway',
      brand: 'Siemens',
      model: 'PXG3-BACNET',
      serialNumber: 'SN-RAK-99021',
      tagNumber: 'TAG-KEO-006',
      warrantyStatus: 'In Warranty',
      installedDate: '2024-05-14'
    }
  ]);

  // Create Customer Form
  const [newCustForm, setNewCustForm] = useState({
    companyName: '',
    code: `918${Math.floor(10 + Math.random() * 89)}`,
    customerType: 'Business' as 'Business' | 'Individual',
    contactName: '',
    phone: '+971-50-',
    email: '',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time (GST)',
    preferredContact: 'Email' as 'SMS' | 'Email' | 'Phone',
    address: 'Al Nakheel Engineering District, Sector 4',
    city: 'Ras Al Khaimah',
    vendorName: 'FieldPlus Tech',
    billingAccount: 'BA-CORP-91800',
    trnNumber: '100492817400003',
    creditLimitAed: 150000,
    paymentTerms: 'Net 30 Days',
    slaName: '24x7 Enterprise Gold SLA'
  });

  // Transfer Equipments State
  const [transferSourceCustId, setTransferSourceCustId] = useState<number>(customers[0]?.id || 1);
  const [transferTargetCustId, setTransferTargetCustId] = useState<number>(customers[1]?.id || 2);
  const [selectedTransferEqIds, setSelectedTransferEqIds] = useState<string[]>(['EQ-KEO-01']);

  // =========================================================================
  // 2. QUOTE MODULE STATE (menu_09)
  // =========================================================================
  const [quotes, setQuotes] = useState([
    {
      id: 'QT-10041',
      customerName: 'KEO',
      customerId: '91770',
      project: 'RAK Infrastructure & HVAC Modernization',
      workRequest: 'AC System & Vent Hood Installation',
      amountAed: 2600.0,
      validUntil: '2026-11-30',
      status: 'Approved'
    },
    {
      id: 'QT-10042',
      customerName: 'Al Nuaimi Group',
      customerId: '91806',
      project: 'Al Nuaimi Commercial Towers',
      workRequest: 'Wireless Local Area Network (WLAN)',
      amountAed: 4850.0,
      validUntil: '2026-11-15',
      status: 'Pending Customer Approval'
    },
    {
      id: 'QT-10043',
      customerName: 'Julphar Gulf Pharma',
      customerId: '91660',
      project: 'Pharma Cleanroom HVAC & Telemetry',
      workRequest: 'SD-WAN Router Configuration',
      amountAed: 3200.0,
      validUntil: '2026-12-01',
      status: 'Approved'
    },
    {
      id: 'QT-10044',
      customerName: 'RAK Ceramics HQ',
      customerId: '91815',
      project: 'Kiln Exhaust & Plant Chiller Upgrade',
      workRequest: '120TR Centrifugal Chiller Overhaul & Scrubbing Hood',
      amountAed: 14500.0,
      validUntil: '2026-12-15',
      status: 'Approved'
    },
    {
      id: 'QT-10045',
      customerName: 'Emaar Facilities Management',
      customerId: '91822',
      project: 'Marjan Island Resort HVAC & BMS',
      workRequest: 'District Cooling ETS Valve & BACnet BMS Upgrade',
      amountAed: 8900.0,
      validUntil: '2026-12-20',
      status: 'Pending Customer Approval'
    },
    {
      id: 'QT-10046',
      customerName: 'DP World Logistics Hub',
      customerId: '91834',
      project: 'Saqr Port Automated Crane & Fiber Telemetry',
      workRequest: 'Quay Crane Optical Fiber & Cisco Catalyst IE9300 Redundancy',
      amountAed: 11200.0,
      validUntil: '2026-12-10',
      status: 'Approved'
    },
    {
      id: 'QT-10047',
      customerName: 'ADNOC Distribution',
      customerId: '91849',
      project: 'Smart Service Station HVAC & EV Supercharger Grid',
      workRequest: 'Oasis Retail 25TR Package AC & EV Load Balancer',
      amountAed: 6400.0,
      validUntil: '2026-12-28',
      status: 'Approved'
    },
    {
      id: 'QT-10048',
      customerName: 'Almarai',
      customerId: '91592',
      project: 'Cold Chain Distribution Hub',
      workRequest: 'Cold Storage Ammonia Evaporator Coil Replacement',
      amountAed: 7350.0,
      validUntil: '2026-11-25',
      status: 'Pending Customer Approval'
    }
  ]);
  const [newQuoteForm, setNewQuoteForm] = useState({
    customerName: 'KEO',
    customerId: '91770',
    project: 'RAK Infrastructure & HVAC Modernization',
    workRequest: 'AC System Installation',
    amountAed: 1850,
    validUntil: '2026-12-31'
  });

  // =========================================================================
  // 3. PREVENTIVE MAINTENANCE (PM) STATE (frame_039 - frame_040 & menu_11)
  // =========================================================================
  const [pmSchedules, setPmSchedules] = useState([
    {
      id: 'PM-000142',
      title: 'Quarterly Rooftop AC & Vent Hood PM',
      customerName: 'KEO',
      customerId: '91770',
      customerType: 'Business',
      frequency: 'Weekly',
      serviceAddress: 'Al Nakheel Tower A, Ras Al Khaimah, RAK Z01',
      billingAccount: 'BA-KEO-91770',
      pattern: 'Weekly (Every 1 Week on Monday, Thursday)',
      slot: '09:00 AM - 12:00 PM',
      schedulingMode: 'Automatic',
      workType: 'AC System Installation',
      workRequest: 'Vent hood',
      nextRunDate: '2026-11-01',
      assignedVendor: 'FieldPlus Tech',
      assignedTech: 'Jack Smith',
      status: 'Active'
    },
    {
      id: 'PM-000143',
      title: 'Monthly Cleanroom HEPA & Differential Pressure PM',
      customerName: 'Julphar Gulf Pharma',
      customerId: '91660',
      customerType: 'Business',
      frequency: 'Monthly',
      serviceAddress: 'Julphar Airport Road Campus, Ras Al Khaimah, RAK Z01',
      billingAccount: 'BA-JUL-91660',
      pattern: 'Monthly (Day 1 of every 1 Month)',
      slot: '12:30 PM - 02:00 PM',
      schedulingMode: 'Automatic',
      workType: 'Maintenance',
      workRequest: 'Equipment Maintenance',
      nextRunDate: '2026-11-05',
      assignedVendor: 'FieldPlus Tech',
      assignedTech: 'Mark',
      status: 'Active'
    },
    {
      id: 'PM-000144',
      title: 'Bi-Weekly Kiln Scrubbing Hood & Chiller Vibration PM',
      customerName: 'RAK Ceramics HQ',
      customerId: '91815',
      customerType: 'Business',
      frequency: 'Weekly',
      serviceAddress: 'Plant 4 — Al Jazeera Al Hamra, Ras Al Khaimah, RAK Z01',
      billingAccount: 'BA-RAKC-91815',
      pattern: 'Weekly (Every 2 Weeks on Tuesday)',
      slot: '08:00 AM - 11:00 AM',
      schedulingMode: 'Automatic',
      workType: 'AC System Installation',
      workRequest: 'AC System Installation',
      nextRunDate: '2026-11-03',
      assignedVendor: 'FieldPlus Tech',
      assignedTech: 'Khalid Al-Mansoor',
      status: 'Active'
    },
    {
      id: 'PM-000145',
      title: 'Monthly District Cooling ETS & Chilled Water Valve PM',
      customerName: 'Emaar Facilities Management',
      customerId: '91822',
      customerType: 'Business',
      frequency: 'Monthly',
      serviceAddress: 'Address Marjan Island Resort, Ras Al Khaimah, RAK Z01',
      billingAccount: 'BA-EMR-91822',
      pattern: 'Monthly (Day 15 of every 1 Month)',
      slot: '02:00 PM - 05:00 PM',
      schedulingMode: 'Automatic',
      workType: 'Ventilator Unit Installation',
      workRequest: 'Ventilator Unit Installation',
      nextRunDate: '2026-11-15',
      assignedVendor: 'FieldPlus Tech',
      assignedTech: 'Rajesh Nair',
      status: 'Active'
    },
    {
      id: 'PM-000146',
      title: 'Weekly Cold Storage Blast Freezer Defrost & Coil PM',
      customerName: 'Almarai',
      customerId: '91592',
      customerType: 'Business',
      frequency: 'Weekly',
      serviceAddress: 'Industrial Area 2 Logistics Depot, Ras Al Khaimah, RAK Z01',
      billingAccount: 'BA-ALM-91592',
      pattern: 'Weekly (Every 1 Week on Wednesday)',
      slot: '09:00 AM - 12:00 PM',
      schedulingMode: 'Automatic',
      workType: 'Maintenance',
      workRequest: 'Equipment Maintenance',
      nextRunDate: '2026-11-04',
      assignedVendor: 'FieldPlus Tech',
      assignedTech: 'Tahir',
      status: 'Active'
    },
    {
      id: 'PM-000147',
      title: 'Monthly Port Crane Optical Switch & UPS Telemetry PM',
      customerName: 'DP World Logistics Hub',
      customerId: '91834',
      customerType: 'Business',
      frequency: 'Monthly',
      serviceAddress: 'Saqr Port Container Terminal, Khor Khwair, RAK Z01',
      billingAccount: 'BA-DPW-91834',
      pattern: 'Monthly (Day 10 of every 1 Month)',
      slot: '10:00 AM - 01:00 PM',
      schedulingMode: 'Automatic',
      workType: 'Network Configuration',
      workRequest: 'Network Switch Configuration',
      nextRunDate: '2026-11-10',
      assignedVendor: 'FieldPlus Tech',
      assignedTech: 'Saeed Al-Qasimi',
      status: 'Active'
    }
  ]);
  const [selectedPmId, setSelectedPmId] = useState<string | null>(null);
  const [showPmPopupModal, setShowPmPopupModal] = useState(false);
  const [pmPatternType, setPmPatternType] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly');
  const [pmRecurWeeks, setPmRecurWeeks] = useState(1);
  const [pmSelectedDays, setPmSelectedDays] = useState<string[]>(['Mon', 'Thu']);
  const [pmPreferredSlot, setPmPreferredSlot] = useState('09:00 AM - 12:00 PM');
  const [pmSchedMode, setPmSchedMode] = useState<'Automatic' | 'Manual'>('Automatic');

  // =========================================================================
  // 4. DISPATCH QUEUES STATE (frame_047 - frame_056 & menu_12 - menu_13)
  // =========================================================================
  const [selectedIds, setSelectedIds] = useState<number[]>(
    workOrders.slice(0, 2).map(w => w.id)
  );
  const [bulkScheduleMode, setBulkScheduleMode] = useState<'VENDOR' | 'TECHNICIAN'>('TECHNICIAN');
  const [bulkSelectedTechId, setBulkSelectedTechId] = useState<number>(technicians[0]?.id || 1);
  const [bulkSelectedVendor, setBulkSelectedVendor] = useState<string>('FieldPlus Tech');
  const [showBulkCompleteModal, setShowBulkCompleteModal] = useState(false);
  const [bulkCompleteOtp, setBulkCompleteOtp] = useState('4829');
  const [bulkCompleteRemarks, setBulkCompleteRemarks] = useState(
    'All tasks verified and signed off in field batch.'
  );
  const [showBulkCancelModal, setShowBulkCancelModal] = useState(false);
  const [bulkCancelReason, setBulkCancelReason] = useState('Customer Requested Reschedule');
  const [approvalSubTab, setApprovalSubTab] = useState<'VENDOR' | 'PUNCH_LIST'>('VENDOR');
  const [approveDrawerWo, setApproveDrawerWo] = useState<WorkOrder | null>(null);
  const [approveAdjustedAmount, setApproveAdjustedAmount] = useState<number>(250);
  const [approveRemarks, setApproveRemarks] = useState<string>(
    'Verified against Fixed Price Model & SLA terms.'
  );
  const [showTemplateLookupModal, setShowTemplateLookupModal] = useState(false);

  // =========================================================================
  // 5. TECHNICIAN SUB-MENUS STATE (frame_073 - frame_075 & menu_14)
  // =========================================================================
  const [kbArticles, setKbArticles] = useState([
    {
      id: 'KB-01',
      category: 'Installation',
      workType: 'AC System Installation',
      title: 'Commercial Vent Hood & Rooftop Duct Static Pressure SOP',
      description:
        'Step-by-step guide for calibrating airflow CFM, verifying LOTO electrical isolation, and sealing exhaust hoods.',
      attachment: 'VentHood_Calibration_SOP_v3.pdf',
      videoUrl: 'https://video.fieldplusgrid.io/hvac-vent-hood',
      updatedAt: '14/06/2024'
    },
    {
      id: 'KB-02',
      category: 'Configuration',
      workType: 'Network Configuration',
      title: 'SD-WAN Router Zero-Touch Provisioning & Failover Test',
      description:
        'Standard operating procedure for WAN1/LTE failover verification and BGP tunnel check.',
      attachment: 'SDWAN_Router_Config_Manual.pdf',
      videoUrl: 'https://video.fieldplusgrid.io/sdwan-setup',
      updatedAt: '12/06/2024'
    },
    {
      id: 'KB-03',
      category: 'Installation',
      workType: 'Ventilator Unit Installation',
      title: 'Pharma Cleanroom HEPA Filter Integrity & DOP/PAO Aerosol Testing',
      description:
        'Mandatory ISO Class 5/7 cleanroom differential pressure and laminar airflow velocity certification.',
      attachment: 'Cleanroom_HEPA_Validation_SOP.pdf',
      videoUrl: 'https://video.fieldplusgrid.io/cleanroom-hepa',
      updatedAt: '10/06/2024'
    },
    {
      id: 'KB-04',
      category: 'Audit',
      workType: 'Network Audit',
      title: 'Enterprise OT/BMS Firewall & VLAN Segmentation Security Audit',
      description:
        'Checklist for BACnet/IP device isolation, port security verification, and firmware vulnerability patching.',
      attachment: 'BMS_Network_Audit_Checklist.pdf',
      videoUrl: 'https://video.fieldplusgrid.io/bms-audit',
      updatedAt: '08/06/2024'
    },
    {
      id: 'KB-05',
      category: 'Installation',
      workType: 'AC System Installation',
      title: 'Daikin VRV-IV Inverter Compressor & Refrigerant Superheat Diagnostics',
      description:
        'Troubleshooting inverter PCB fault codes (U4, E7, L5), electronic expansion valve calibration, and R-410A charge recovery.',
      attachment: 'Daikin_VRV_IV_Field_Service_Guide.pdf',
      videoUrl: 'https://video.fieldplusgrid.io/daikin-vrv4',
      updatedAt: '05/06/2024'
    }
  ]);
  const [editingArticle, setEditingArticle] = useState<any | null>(null);
  const [availTechId, setAvailTechId] = useState<number>(technicians[0]?.id || 1);
  const [availFromTime, setAvailFromTime] = useState('08:00 AM');
  const [availToTime, setAvailToTime] = useState('05:00 PM');
  const [availStatus, setAvailStatus] = useState<'Available' | 'Unavailable'>('Available');
  const [availWeekdays, setAvailWeekdays] = useState<string[]>([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri'
  ]);
  const [selectedCalendarDates, setSelectedCalendarDates] = useState<number[]>([
    14, 15, 17, 18, 19, 20, 21
  ]);
  const [timeOffRequests, setTimeOffRequests] = useState([
    {
      id: 'TO-101',
      technician: 'Jack Smith',
      type: 'Annual Leave',
      fromDate: '2026-11-10',
      toDate: '2026-11-12',
      reason: 'Family visit in Dubai',
      status: 'Pending Approval'
    },
    {
      id: 'TO-102',
      technician: 'Thomas',
      type: 'Medical / Sick Leave',
      fromDate: '2026-11-03',
      toDate: '2026-11-03',
      reason: 'Dental appointment',
      status: 'Approved'
    },
    {
      id: 'TO-103',
      technician: 'Khalid Al-Mansoor',
      type: 'Training & Certification Leave',
      fromDate: '2026-11-18',
      toDate: '2026-11-19',
      reason: 'ASHRAE Chiller Commissioning Certification in Abu Dhabi',
      status: 'Approved'
    },
    {
      id: 'TO-104',
      technician: 'Saeed Al-Qasimi',
      type: 'Annual Leave',
      fromDate: '2026-11-24',
      toDate: '2026-11-26',
      reason: 'Personal travel',
      status: 'Pending Approval'
    }
  ]);

  // =========================================================================
  // 6. LIVE MAP & INVENTORY STATE (frame_076 - frame_082 & menu_15 - menu_16)
  // =========================================================================
  const [mapMode, setMapMode] = useState<'MAP' | 'SATELLITE'>('MAP');
  const [parts, setParts] = useState([
    {
      partNo: 'PRT-AC-001',
      name: 'Commercial Exhaust Vent Hood Assembly',
      category: 'HVAC Equipment',
      brand: 'Carrier',
      model: 'VH-PRO-900',
      serialized: 'Yes',
      substitutePart: 'PRT-AC-001-ALT',
      minThreshold: 5,
      maxThreshold: 50,
      reorderQty: 15,
      onHandQty: 24,
      warehouse: 'RAK Central Warehouse Z01',
      location: 'Aisle 01',
      bin: 'BIN-A01',
      unitPriceAed: 450.0,
      status: 'Active'
    },
    {
      partNo: 'PRT-AC-002',
      name: 'Daikin VRV-IV Inverter Control PCB',
      category: 'Electronic Spares',
      brand: 'Daikin',
      model: 'VRV-IV-X200',
      serialized: 'Yes',
      substitutePart: 'PRT-AC-009',
      minThreshold: 4,
      maxThreshold: 30,
      reorderQty: 10,
      onHandQty: 18,
      warehouse: 'RAK Central Warehouse Z01',
      location: 'Aisle 02',
      bin: 'BIN-B04',
      unitPriceAed: 820.0,
      status: 'Active'
    },
    {
      partNo: 'PRT-NW-003',
      name: 'Cisco Meraki SD-WAN Security Appliance',
      category: 'Telecom & Network',
      brand: 'Cisco',
      model: 'Meraki-MX250',
      serialized: 'Yes',
      substitutePart: 'PRT-NW-004',
      minThreshold: 3,
      maxThreshold: 25,
      reorderQty: 8,
      onHandQty: 12,
      warehouse: 'RAK Central Warehouse Z01',
      location: 'Aisle 04',
      bin: 'BIN-D02',
      unitPriceAed: 1450.0,
      status: 'Active'
    },
    {
      partNo: 'PRT-CH-004',
      name: 'Trane Centrifugal Chiller Refrigerant Solenoid Valve',
      category: 'HVAC Equipment',
      brand: 'Trane',
      model: 'CVHF-SV-80',
      serialized: 'Yes',
      substitutePart: 'PRT-CH-005',
      minThreshold: 6,
      maxThreshold: 40,
      reorderQty: 12,
      onHandQty: 29,
      warehouse: 'RAK Central Warehouse Z01',
      location: 'Aisle 01',
      bin: 'BIN-A08',
      unitPriceAed: 610.0,
      status: 'Active'
    },
    {
      partNo: 'PRT-CLN-005',
      name: 'Cleanroom H14 HEPA Laminar Flow Filter Cartridge',
      category: 'Filtration & Cleanroom',
      brand: 'York',
      model: 'YK-HEPA-H14',
      serialized: 'No',
      substitutePart: 'PRT-CLN-006',
      minThreshold: 10,
      maxThreshold: 80,
      reorderQty: 25,
      onHandQty: 42,
      warehouse: 'RAK Central Warehouse Z01',
      location: 'Aisle 03',
      bin: 'BIN-C02',
      unitPriceAed: 340.0,
      status: 'Active'
    },
    {
      partNo: 'PRT-BMS-006',
      name: 'Honeywell Differential Pressure Transmitter (0-500 Pa)',
      category: 'Sensors & Telemetry',
      brand: 'Honeywell',
      model: 'DP-PRO-400',
      serialized: 'Yes',
      substitutePart: 'PRT-BMS-007',
      minThreshold: 5,
      maxThreshold: 35,
      reorderQty: 10,
      onHandQty: 16,
      warehouse: 'RAK Central Warehouse Z01',
      location: 'Aisle 02',
      bin: 'BIN-B11',
      unitPriceAed: 520.0,
      status: 'Active'
    }
  ]);
  const [selectedPartNo, setSelectedPartNo] = useState<string | null>(null);
  const [stockIssueDocs, setStockIssueDocs] = useState([
    {
      docNo: 'PRQ-2024-0089',
      docType: 'Part Request',
      workOrderNo: 'WO10071',
      jobNo: '4051714',
      technician: 'Jack Smith',
      warehouse: 'RAK Central Warehouse Z01',
      partNo: 'PRT-AC-001',
      qty: 1,
      status: 'Pending Issue'
    },
    {
      docNo: 'PRQ-2024-0090',
      docType: 'Part Request',
      workOrderNo: 'WO10076',
      jobNo: '4051718',
      technician: 'Mark',
      warehouse: 'RAK Central Warehouse Z01',
      partNo: 'PRT-AC-002',
      qty: 2,
      status: 'Issued'
    },
    {
      docNo: 'PRQ-2024-0091',
      docType: 'Part Request',
      workOrderNo: 'WO10045',
      jobNo: '4051687',
      technician: 'Thomas',
      warehouse: 'RAK Central Warehouse Z01',
      partNo: 'PRT-NW-003',
      qty: 1,
      status: 'Issued'
    },
    {
      docNo: 'PRQ-2024-0092',
      docType: 'Part Request',
      workOrderNo: 'WO10078',
      jobNo: '4051722',
      technician: 'Khalid Al-Mansoor',
      warehouse: 'RAK Central Warehouse Z01',
      partNo: 'PRT-CH-004',
      qty: 2,
      status: 'Pending Issue'
    },
    {
      docNo: 'PRQ-2024-0093',
      docType: 'Part Request',
      workOrderNo: 'WO10080',
      jobNo: '4051725',
      technician: 'Rajesh Nair',
      warehouse: 'RAK Central Warehouse Z01',
      partNo: 'PRT-CLN-005',
      qty: 4,
      status: 'Issued'
    }
  ]);
  const [deliveryNoteModalDoc, setDeliveryNoteModalDoc] = useState<any | null>(null);

  // =========================================================================
  // 7. ADMINISTRATION: SCHEDULING PREFERENCES & PRICING MODEL (frame_016 & frame_111)
  // =========================================================================
  const [schedOptionalParams, setSchedOptionalParams] = useState({
    technicianSkills: true,
    technicianCertifications: true,
    technicianWorkTypes: true,
    technicianRegion: true,
    gpsLocationOfTechnician: true,
    allowOvertimeSlots: false
  });
  const [schedVariablePref, setSchedVariablePref] = useState<'Labour Cost' | 'Distance' | 'Arrival'>(
    'Distance'
  );

  // Import Work Orders state
  const [importFileName, setImportFileName] = useState('RAK_WorkOrders_Batch_June2024.xlsx');

  const handleRunImportWorkOrders = async () => {
    const cust = customers[0];
    const site = sites[0];
    const { workOrder } = await onCreateWorkOrder({
      title: `Imported Batch Work Order — AC System Installation for ${cust?.companyName || 'KEO'}`,
      description: `Imported from ${importFileName}`,
      category: 'Installation',
      workType: 'AC System Installation',
      workRequest: 'AC System Installation',
      customerId: cust?.id || 1,
      siteId: site?.id || 1,
      priority: 'HIGH',
      requiredSkill: 'AC System Installation',
      estimatedDurationMinutes: 90,
      baseLaborPrice: 250,
      autoSchedule: true
    });
    showBanner(
      `Successfully imported ${workOrder.orderNumber} (Job # ${workOrder.jobNumber}) from ${importFileName}!`
    );
  };

  const activeCustomer =
    customers.find(c => c.id === selectedCustomerId) || customers[0] || null;
  const activePm = pmSchedules.find(p => p.id === selectedPmId) || pmSchedules[0];
  const activePart = parts.find(p => p.partNo === selectedPartNo) || parts[0];

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-2xs p-5 space-y-5 relative">
      {/* Feedback Toast Banner */}
      {actionBanner && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 text-xs font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionBanner}</span>
          </div>
          <button
            onClick={() => setActionBanner(null)}
            className="text-emerald-700 underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Breadcrumb Header matching Video */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <span>Home</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>{target.category.replace('_', ' ')}</span>
            {target.subGroup && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span>{target.subGroup}</span>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-[#283891]">{target.item}</span>
          </div>
          <h2 className="text-lg font-bold text-[#283891] mt-1">{target.item}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {onOpenReports && (
            <button
              onClick={() => {
                const catMap: Record<string, string> = {
                  CUSTOMER: 'CUSTOMER_REPORTS',
                  QUOTE: 'CUSTOMER_REPORTS',
                  WORK_ORDER: 'WORK_ORDER_REPORTS',
                  PM: 'PM_REPORTS',
                  DISPATCH: 'DISPATCH_REPORTS',
                  TECHNICIAN: 'TECHNICIAN_REPORTS',
                  LIVE_MAP: 'TECHNICIAN_REPORTS',
                  INVENTORY: 'INVENTORY_PROJECT_REPORTS',
                  PROJECT: 'INVENTORY_PROJECT_REPORTS',
                  ADMINISTRATION: 'ALL_SCREENS_DIRECTORY'
                };
                onOpenReports(catMap[target.category] || 'EXECUTIVE_SUMMARY', target.item);
              }}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Screen Report &amp; Export CSV</span>
            </button>
          )}
          <span className="px-2.5 py-1 rounded bg-blue-50 text-[#283891] font-semibold border border-blue-200">
            Region: RAK (Z01) · GST
          </span>
        </div>
      </div>

      {/* =====================================================================
          1. CUSTOMER MODULE: Create Customer | Manage Customers (with 5 Accordions) | Transfer Equipments
         ===================================================================== */}
      {target.category === 'CUSTOMER' && (
        <div className="space-y-4 text-xs">
          {target.item === 'Create Customer' && (
            <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/40 space-y-4">
              <h3 className="font-bold text-sm text-[#283891] border-b border-slate-200 pb-2">
                Create New Customer Profile &amp; Service Address
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={newCustForm.companyName}
                    onChange={e =>
                      setNewCustForm({ ...newCustForm, companyName: e.target.value })
                    }
                    placeholder="e.g. RAK Ceramics HQ"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Customer ID</label>
                  <input
                    type="text"
                    value={newCustForm.code}
                    onChange={e => setNewCustForm({ ...newCustForm, code: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Customer Type *
                  </label>
                  <select
                    value={newCustForm.customerType}
                    onChange={e =>
                      setNewCustForm({
                        ...newCustForm,
                        customerType: e.target.value as 'Business' | 'Individual'
                      })
                    }
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="Business">Business</option>
                    <option value="Individual">Individual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Primary Contact Name *
                  </label>
                  <input
                    type="text"
                    value={newCustForm.contactName}
                    onChange={e =>
                      setNewCustForm({ ...newCustForm, contactName: e.target.value })
                    }
                    placeholder="e.g. Tariq Al Qasimi"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Phone *</label>
                  <input
                    type="text"
                    value={newCustForm.phone}
                    onChange={e => setNewCustForm({ ...newCustForm, phone: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Email *</label>
                  <input
                    type="email"
                    value={newCustForm.email}
                    onChange={e => setNewCustForm({ ...newCustForm, email: e.target.value })}
                    placeholder="facilities@customer.ae"
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Region &amp; Zone</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newCustForm.region}
                      onChange={e => setNewCustForm({ ...newCustForm, region: e.target.value })}
                      className="px-3 py-1.5 border border-slate-300 rounded bg-white"
                    />
                    <input
                      type="text"
                      value={newCustForm.zone}
                      onChange={e => setNewCustForm({ ...newCustForm, zone: e.target.value })}
                      className="px-3 py-1.5 border border-slate-300 rounded bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Service Address *
                  </label>
                  <input
                    type="text"
                    value={newCustForm.address}
                    onChange={e => setNewCustForm({ ...newCustForm, address: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Preferred Notification
                  </label>
                  <select
                    value={newCustForm.preferredContact}
                    onChange={e =>
                      setNewCustForm({
                        ...newCustForm,
                        preferredContact: e.target.value as 'SMS' | 'Email' | 'Phone'
                      })
                    }
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="SMS">SMS</option>
                    <option value="Email">Email</option>
                    <option value="Phone">Phone</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Billing Account # &amp; UAE VAT TRN #
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newCustForm.billingAccount}
                      onChange={e =>
                        setNewCustForm({ ...newCustForm, billingAccount: e.target.value })
                      }
                      className="px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                    />
                    <input
                      type="text"
                      value={newCustForm.trnNumber}
                      onChange={e =>
                        setNewCustForm({ ...newCustForm, trnNumber: e.target.value })
                      }
                      className="px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Credit Limit (AED) &amp; Payment Terms
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={newCustForm.creditLimitAed}
                      onChange={e =>
                        setNewCustForm({
                          ...newCustForm,
                          creditLimitAed: Number(e.target.value)
                        })
                      }
                      className="px-2.5 py-1.5 border border-slate-300 rounded bg-white font-semibold"
                    />
                    <select
                      value={newCustForm.paymentTerms}
                      onChange={e =>
                        setNewCustForm({ ...newCustForm, paymentTerms: e.target.value })
                      }
                      className="px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    >
                      <option value="Net 30 Days">Net 30 Days</option>
                      <option value="Net 45 Days">Net 45 Days</option>
                      <option value="Net 60 Days">Net 60 Days</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Assigned SLA Policy &amp; Preferred Vendor
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newCustForm.slaName}
                      onChange={e => setNewCustForm({ ...newCustForm, slaName: e.target.value })}
                      className="px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    />
                    <input
                      type="text"
                      value={newCustForm.vendorName}
                      onChange={e =>
                        setNewCustForm({ ...newCustForm, vendorName: e.target.value })
                      }
                      className="px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  onClick={() =>
                    onSelectTarget({ category: 'CUSTOMER', item: 'Manage Customers' })
                  }
                  className="px-4 py-1.5 border border-slate-300 rounded text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    if (onCreateCustomer && newCustForm.companyName) {
                      await onCreateCustomer(
                        {
                          companyName: newCustForm.companyName,
                          code: newCustForm.code,
                          customerType: newCustForm.customerType,
                          contactName: newCustForm.contactName || 'Operations Manager',
                          phone: newCustForm.phone,
                          email: newCustForm.email || 'ops@customer.ae',
                          region: newCustForm.region,
                          zone: newCustForm.zone,
                          timeZone: newCustForm.timeZone,
                          preferredContact: newCustForm.preferredContact,
                          vendorName: newCustForm.vendorName
                        },
                        {
                          siteName: `${newCustForm.companyName} — Main Campus`,
                          address: newCustForm.address,
                          city: newCustForm.city,
                          region: newCustForm.region,
                          zone: newCustForm.zone
                        }
                      );
                    }
                    showBanner(`Customer "${newCustForm.companyName || 'New Customer'}" created!`);
                    onSelectTarget({ category: 'CUSTOMER', item: 'Manage Customers' });
                  }}
                  className="px-5 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                >
                  Save Customer
                </button>
              </div>
            </div>
          )}

          {target.item === 'Transfer Equipments' && (
            <div className="border border-slate-200 rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-bold text-sm text-[#283891]">
                    Transfer Customer Equipments Between Accounts / Service Addresses
                  </h3>
                  <p className="text-slate-500 text-[11px]">
                    Select source customer equipments and transfer ownership &amp; warranty history
                    to target customer site.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const src = customers.find(c => c.id === transferSourceCustId);
                    const dst = customers.find(c => c.id === transferTargetCustId);
                    showBanner(
                      `Transferred ${selectedTransferEqIds.length} equipment(s) from ${src?.companyName} to ${dst?.companyName}!`
                    );
                  }}
                  className="px-4 py-2 bg-[#283891] text-white rounded font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  <span>Transfer Selected ({selectedTransferEqIds.length})</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded border border-slate-200">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    From Source Customer *
                  </label>
                  <select
                    value={transferSourceCustId}
                    onChange={e => setTransferSourceCustId(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white font-semibold"
                  >
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.companyName} (ID: {c.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    To Target Customer &amp; Site *
                  </label>
                  <select
                    value={transferTargetCustId}
                    onChange={e => setTransferTargetCustId(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white font-semibold"
                  >
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.companyName} (ID: {c.code}) — {c.region || 'RAK'} {c.zone || 'Z01'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <table className="w-full text-left border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                    <th className="py-2 px-3 w-10">Select</th>
                    <th className="py-2 px-3">Equipment ID</th>
                    <th className="py-2 px-3">Equipment Name</th>
                    <th className="py-2 px-3">Brand / Model</th>
                    <th className="py-2 px-3">Serial #</th>
                    <th className="py-2 px-3">Tag #</th>
                    <th className="py-2 px-3">Warranty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {extraEquipments.map(eq => {
                    const checked = selectedTransferEqIds.includes(eq.id);
                    return (
                      <tr key={eq.id} className="hover:bg-blue-50/30">
                        <td className="py-2 px-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={e =>
                              setSelectedTransferEqIds(prev =>
                                e.target.checked
                                  ? [...prev, eq.id]
                                  : prev.filter(id => id !== eq.id)
                              )
                            }
                          />
                        </td>
                        <td className="py-2 px-3 font-bold text-[#283891]">{eq.id}</td>
                        <td className="py-2 px-3 font-medium">{eq.name}</td>
                        <td className="py-2 px-3">
                          {eq.brand} · {eq.model}
                        </td>
                        <td className="py-2 px-3 font-mono">{eq.serialNumber}</td>
                        <td className="py-2 px-3 font-mono">{eq.tagNumber}</td>
                        <td className="py-2 px-3">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            {eq.warrantyStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {target.item === 'Manage Customers' && (
            <>
              {!selectedCustomerId ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="relative w-72">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={customerSearch}
                        onChange={e => setCustomerSearch(e.target.value)}
                        placeholder="Search Customer Name or ID (e.g. KEO, 91770)..."
                        className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded"
                      />
                    </div>
                    <button
                      onClick={() =>
                        onSelectTarget({ category: 'CUSTOMER', item: 'Create Customer' })
                      }
                      className="px-4 py-1.5 bg-[#283891] text-white rounded font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Customer</span>
                    </button>
                  </div>

                  <table className="w-full text-left border-collapse border border-slate-200">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                        <th className="py-2.5 px-3">Customer ID</th>
                        <th className="py-2.5 px-3">Customer Name</th>
                        <th className="py-2.5 px-3">Customer Type</th>
                        <th className="py-2.5 px-3">Primary Contact</th>
                        <th className="py-2.5 px-3">Phone</th>
                        <th className="py-2.5 px-3">Email</th>
                        <th className="py-2.5 px-3">Region / Zone</th>
                        <th className="py-2.5 px-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {customers
                        .filter(
                          c =>
                            !customerSearch ||
                            c.companyName.toLowerCase().includes(customerSearch.toLowerCase()) ||
                            c.code.toLowerCase().includes(customerSearch.toLowerCase())
                        )
                        .map(cust => (
                          <tr key={cust.id} className="hover:bg-blue-50/40">
                            <td className="py-2.5 px-3">
                              <button
                                onClick={() => setSelectedCustomerId(cust.id)}
                                className="font-bold text-[#283891] hover:underline cursor-pointer"
                              >
                                {cust.code}
                              </button>
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-800">
                              <button
                                onClick={() => setSelectedCustomerId(cust.id)}
                                className="hover:text-[#283891] hover:underline cursor-pointer"
                              >
                                {cust.companyName}
                              </button>
                            </td>
                            <td className="py-2.5 px-3">{cust.customerType || 'Business'}</td>
                            <td className="py-2.5 px-3">{cust.contactName}</td>
                            <td className="py-2.5 px-3">{cust.phone}</td>
                            <td className="py-2.5 px-3">{cust.email}</td>
                            <td className="py-2.5 px-3">
                              {cust.region || 'RAK'} / {cust.zone || 'Z01'}
                            </td>
                            <td className="py-2.5 px-3">
                              <button
                                onClick={() => setSelectedCustomerId(cust.id)}
                                className="px-2.5 py-1 bg-blue-50 text-[#283891] border border-blue-200 rounded font-semibold cursor-pointer"
                              >
                                View Customer Details
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* EXACT VIDEO SCREEN: Customer Details (frame_012 - frame_014) */
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setSelectedCustomerId(null)}
                      className="text-xs font-semibold text-[#283891] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      ← Back to Manage Customers
                    </button>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
                      Active Account
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Customer Profile Card (frame_012.jpg) */}
                    <div className="lg:col-span-4 border border-slate-200 rounded-lg bg-white p-4 space-y-4 shadow-2xs">
                      <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-blue-100 text-[#283891] font-bold text-base flex items-center justify-center border border-blue-200">
                            {activeCustomer?.companyName.slice(0, 3).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-[#283891]">
                              {activeCustomer?.companyName}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              Customer ID:{' '}
                              <span className="font-mono font-bold text-slate-700">
                                {activeCustomer?.code}
                              </span>
                            </div>
                            <span className="inline-block mt-1 px-2 py-0.5 rounded bg-blue-50 text-[#283891] text-[10px] font-bold">
                              {activeCustomer?.customerType || 'Business'}
                            </span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">
                          GST
                        </span>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Primary Contact:</span>
                          <span className="font-semibold text-slate-800">
                            {activeCustomer?.contactName}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Phone:</span>
                          <span className="font-semibold text-slate-800">
                            {activeCustomer?.phone}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Email:</span>
                          <span className="font-semibold text-slate-800">
                            {activeCustomer?.email}
                          </span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Preferred Contact:</span>
                          <span className="font-bold text-[#283891]">SMS / Email / Phone</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Time Zone:</span>
                          <span className="font-semibold text-slate-800">
                            Gulf Standard Time (GST)
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (onNewAppointmentForCustomer && activeCustomer) {
                            onNewAppointmentForCustomer(activeCustomer.id);
                          }
                        }}
                        className="w-full py-2 bg-[#283891] hover:bg-[#1d2b73] text-white rounded font-bold text-xs cursor-pointer shadow-xs"
                      >
                        New Appointment
                      </button>
                    </div>

                    {/* Right 5 Expandable Accordions (frame_012 - frame_014) */}
                    <div className="lg:col-span-8 space-y-3">
                      {/* Accordion 1: Addresses (3) */}
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() =>
                            setCustomerAccordions(prev => ({
                              ...prev,
                              addresses: !prev.addresses
                            }))
                          }
                          className="w-full px-4 py-2.5 bg-slate-50 flex items-center justify-between font-bold text-[#283891] cursor-pointer"
                        >
                          <span>Addresses (3)</span>
                          {customerAccordions.addresses ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {customerAccordions.addresses && (
                          <div className="p-3 bg-white">
                            <table className="w-full text-left border-collapse border border-slate-200 text-[11px]">
                              <thead>
                                <tr className="bg-slate-100 text-slate-700">
                                  <th className="py-1.5 px-2.5">Address ID</th>
                                  <th className="py-1.5 px-2.5">Address Line</th>
                                  <th className="py-1.5 px-2.5">City / Emirate</th>
                                  <th className="py-1.5 px-2.5">Region / Zone</th>
                                  <th className="py-1.5 px-2.5">Primary</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                <tr>
                                  <td className="py-1.5 px-2.5 font-bold text-[#283891]">
                                    ADDR-01
                                  </td>
                                  <td className="py-1.5 px-2.5">
                                    Al Nakheel Engineering Tower A, Floor 4
                                  </td>
                                  <td className="py-1.5 px-2.5">Ras Al Khaimah</td>
                                  <td className="py-1.5 px-2.5">RAK / Z01</td>
                                  <td className="py-1.5 px-2.5 text-emerald-700 font-bold">Yes</td>
                                </tr>
                                <tr>
                                  <td className="py-1.5 px-2.5 font-bold text-[#283891]">
                                    ADDR-02
                                  </td>
                                  <td className="py-1.5 px-2.5">
                                    Al Hamra Industrial Zone Annex B
                                  </td>
                                  <td className="py-1.5 px-2.5">Ras Al Khaimah</td>
                                  <td className="py-1.5 px-2.5">RAK / Z01</td>
                                  <td className="py-1.5 px-2.5">No</td>
                                </tr>
                                <tr>
                                  <td className="py-1.5 px-2.5 font-bold text-[#283891]">
                                    ADDR-03
                                  </td>
                                  <td className="py-1.5 px-2.5">
                                    Mina Al Arab Facilities Plant 3
                                  </td>
                                  <td className="py-1.5 px-2.5">Ras Al Khaimah</td>
                                  <td className="py-1.5 px-2.5">RAK / Z01</td>
                                  <td className="py-1.5 px-2.5">No</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Accordion 2: Billing Account (1) */}
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() =>
                            setCustomerAccordions(prev => ({
                              ...prev,
                              billing: !prev.billing
                            }))
                          }
                          className="w-full px-4 py-2.5 bg-slate-50 flex items-center justify-between font-bold text-[#283891] cursor-pointer"
                        >
                          <span>Billing Account (1)</span>
                          {customerAccordions.billing ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {customerAccordions.billing && (
                          <div className="p-3 bg-white flex items-center justify-between text-[11px]">
                            <div>
                              <span className="font-bold text-[#283891]">
                                BA-{activeCustomer?.code || '91770'}
                              </span>{' '}
                              · Corporate Net-30 Billing Account (Currency: AED · Tax: UAE VAT 5%)
                            </div>
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                              Active
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Accordion 3: Contacts (2) */}
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() =>
                            setCustomerAccordions(prev => ({
                              ...prev,
                              contacts: !prev.contacts
                            }))
                          }
                          className="w-full px-4 py-2.5 bg-slate-50 flex items-center justify-between font-bold text-[#283891] cursor-pointer"
                        >
                          <span>Contacts (2)</span>
                          {customerAccordions.contacts ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {customerAccordions.contacts && (
                          <div className="p-3 bg-white grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                            <div className="border border-slate-200 rounded p-2.5">
                              <div className="font-bold text-slate-800">
                                {activeCustomer?.contactName} (Primary)
                              </div>
                              <div className="text-slate-500">
                                {activeCustomer?.phone} · {activeCustomer?.email}
                              </div>
                            </div>
                            <div className="border border-slate-200 rounded p-2.5">
                              <div className="font-bold text-slate-800">
                                Omar Al-Mansoor (Site Facilities)
                              </div>
                              <div className="text-slate-500">
                                +971-50-812-4490 · omar.facilities@keo.ae
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Accordion 4: Equipment (16) with Add Multiple (frame_013.jpg) */}
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <div className="px-4 py-2.5 bg-slate-50 flex items-center justify-between">
                          <button
                            onClick={() =>
                              setCustomerAccordions(prev => ({
                                ...prev,
                                equipment: !prev.equipment
                              }))
                            }
                            className="font-bold text-[#283891] flex items-center gap-2 cursor-pointer"
                          >
                            <span>Equipment ({extraEquipments.length + 12})</span>
                          </button>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setShowAddMultipleEquipModal(true)}
                              className="px-2.5 py-1 bg-[#283891] text-white rounded text-[11px] font-semibold cursor-pointer"
                            >
                              + Add Multiple
                            </button>
                          </div>
                        </div>
                        {customerAccordions.equipment && (
                          <div className="p-3 bg-white">
                            <table className="w-full text-left border-collapse border border-slate-200 text-[11px]">
                              <thead>
                                <tr className="bg-slate-100 text-slate-700">
                                  <th className="py-1.5 px-2.5">Equipment ID</th>
                                  <th className="py-1.5 px-2.5">Name</th>
                                  <th className="py-1.5 px-2.5">Brand / Model</th>
                                  <th className="py-1.5 px-2.5">Serial #</th>
                                  <th className="py-1.5 px-2.5">Tag #</th>
                                  <th className="py-1.5 px-2.5">Warranty</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {extraEquipments.map(eq => (
                                  <tr key={eq.id}>
                                    <td className="py-1.5 px-2.5 font-bold text-[#283891]">
                                      {eq.id}
                                    </td>
                                    <td className="py-1.5 px-2.5 font-medium">{eq.name}</td>
                                    <td className="py-1.5 px-2.5">
                                      {eq.brand} / {eq.model}
                                    </td>
                                    <td className="py-1.5 px-2.5 font-mono">{eq.serialNumber}</td>
                                    <td className="py-1.5 px-2.5 font-mono">{eq.tagNumber}</td>
                                    <td className="py-1.5 px-2.5 text-emerald-700 font-bold">
                                      {eq.warrantyStatus}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Accordion 5: Associated Vendors (1) (frame_014.jpg) */}
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() =>
                            setCustomerAccordions(prev => ({
                              ...prev,
                              vendors: !prev.vendors
                            }))
                          }
                          className="w-full px-4 py-2.5 bg-slate-50 flex items-center justify-between font-bold text-[#283891] cursor-pointer"
                        >
                          <span>Associated Vendors (1)</span>
                          {customerAccordions.vendors ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {customerAccordions.vendors && (
                          <div className="p-3 bg-white flex items-center justify-between text-[11px]">
                            <div>
                              <span className="font-bold text-[#283891]">FieldPlus Tech</span> ·
                              Primary Authorized Service Contractor (Region: RAK / Zone: Z01)
                            </div>
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-[#283891] font-bold">
                              Preferred Vendor
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Accordion 6: Customer Work Orders History */}
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() =>
                            setCustomerAccordions(prev => ({
                              ...prev,
                              workOrders: !prev.workOrders
                            }))
                          }
                          className="w-full px-4 py-2.5 bg-slate-50 flex items-center justify-between font-bold text-[#283891] cursor-pointer"
                        >
                          <span>
                            Work Orders (
                            {
                              workOrders.filter(
                                w => w.customerId === (activeCustomer?.id || 1)
                              ).length
                            }
                            )
                          </span>
                          {customerAccordions.workOrders ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {customerAccordions.workOrders && (
                          <div className="p-3 bg-white">
                            <table className="w-full text-left border-collapse border border-slate-200 text-[11px]">
                              <thead>
                                <tr className="bg-slate-100 text-slate-700 font-bold">
                                  <th className="py-1.5 px-2.5">WO #</th>
                                  <th className="py-1.5 px-2.5">Job #</th>
                                  <th className="py-1.5 px-2.5">Category / Work Request</th>
                                  <th className="py-1.5 px-2.5">Status</th>
                                  <th className="py-1.5 px-2.5 text-right">Amount (AED)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {workOrders
                                  .filter(w => w.customerId === (activeCustomer?.id || 1))
                                  .map(wo => (
                                    <tr key={wo.id} className="hover:bg-blue-50/40">
                                      <td className="py-1.5 px-2.5">
                                        <button
                                          onClick={() => onOpenWorkOrderDetails(wo.id)}
                                          className="font-bold text-[#283891] hover:underline cursor-pointer"
                                        >
                                          {wo.orderNumber}
                                        </button>
                                      </td>
                                      <td className="py-1.5 px-2.5 font-mono">
                                        {wo.jobNumber || `405170${wo.id}`}
                                      </td>
                                      <td className="py-1.5 px-2.5">
                                        {wo.category} — {wo.workRequest || wo.title}
                                      </td>
                                      <td className="py-1.5 px-2.5 font-semibold text-[#283891]">
                                        {wo.status}
                                      </td>
                                      <td className="py-1.5 px-2.5 text-right font-bold">
                                        AED {wo.baseLaborPrice.toFixed(2)}
                                      </td>
                                    </tr>
                                  ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Accordion 7: Customer Quotes History */}
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() =>
                            setCustomerAccordions(prev => ({
                              ...prev,
                              quotes: !prev.quotes
                            }))
                          }
                          className="w-full px-4 py-2.5 bg-slate-50 flex items-center justify-between font-bold text-[#283891] cursor-pointer"
                        >
                          <span>Quotes ({quotes.length})</span>
                          {customerAccordions.quotes ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {customerAccordions.quotes && (
                          <div className="p-3 bg-white">
                            <table className="w-full text-left border-collapse border border-slate-200 text-[11px]">
                              <thead>
                                <tr className="bg-slate-100 text-slate-700 font-bold">
                                  <th className="py-1.5 px-2.5">Quote #</th>
                                  <th className="py-1.5 px-2.5">Project</th>
                                  <th className="py-1.5 px-2.5">Work Request</th>
                                  <th className="py-1.5 px-2.5">Status</th>
                                  <th className="py-1.5 px-2.5 text-right">Amount (AED)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {quotes.map(q => (
                                  <tr key={q.id}>
                                    <td className="py-1.5 px-2.5 font-bold text-[#283891]">
                                      {q.id}
                                    </td>
                                    <td className="py-1.5 px-2.5">{q.project}</td>
                                    <td className="py-1.5 px-2.5">{q.workRequest}</td>
                                    <td className="py-1.5 px-2.5 text-emerald-700 font-bold">
                                      {q.status}
                                    </td>
                                    <td className="py-1.5 px-2.5 text-right font-bold">
                                      AED {q.amountAed.toFixed(2)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Add Multiple Equipment Modal */}
          {showAddMultipleEquipModal && (
            <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg max-w-lg w-full p-5 space-y-4 shadow-xl border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h3 className="font-bold text-sm text-[#283891]">
                    Add Multiple Equipments to {activeCustomer?.companyName}
                  </h3>
                  <button
                    onClick={() => setShowAddMultipleEquipModal(false)}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-slate-600">
                  Batch add serialized HVAC / Network equipment units to this customer site:
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowAddMultipleEquipModal(false)}
                    className="px-3 py-1.5 border border-slate-300 rounded cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      const nextNum = extraEquipments.length + 1;
                      setExtraEquipments(prev => [
                        ...prev,
                        {
                          id: `EQ-KEO-0${nextNum}`,
                          name: `Split AC Condenser Unit #${nextNum}`,
                          brand: 'Carrier',
                          model: 'CAR-SPLIT-24K',
                          serialNumber: `SN-RAK-9902${nextNum}`,
                          tagNumber: `TAG-KEO-00${nextNum}`,
                          warrantyStatus: 'In Warranty',
                          installedDate: '2026-10-25'
                        }
                      ]);
                      setShowAddMultipleEquipModal(false);
                      showBanner('Added new equipment unit to Customer Equipment list!');
                    }}
                    className="px-4 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                  >
                    Add Equipments
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          2. QUOTE MODULE: Create Quote | Manage Quotes (menu_09)
         ===================================================================== */}
      {target.category === 'QUOTE' && (
        <div className="space-y-4 text-xs">
          {target.item === 'Create Quote' ? (
            <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/40 space-y-4">
              <h3 className="font-bold text-sm text-[#283891] border-b border-slate-200 pb-2">
                Create Service Quotation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Customer *</label>
                  <select
                    value={newQuoteForm.customerName}
                    onChange={e =>
                      setNewQuoteForm({ ...newQuoteForm, customerName: e.target.value })
                    }
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    {customers.map(c => (
                      <option key={c.id} value={c.companyName}>
                        {c.companyName} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Project Name</label>
                  <input
                    type="text"
                    value={newQuoteForm.project}
                    onChange={e => setNewQuoteForm({ ...newQuoteForm, project: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Work Request *</label>
                  <input
                    type="text"
                    value={newQuoteForm.workRequest}
                    onChange={e =>
                      setNewQuoteForm({ ...newQuoteForm, workRequest: e.target.value })
                    }
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Estimated Amount (AED) *
                  </label>
                  <input
                    type="number"
                    value={newQuoteForm.amountAed}
                    onChange={e =>
                      setNewQuoteForm({ ...newQuoteForm, amountAed: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Valid Until *</label>
                  <input
                    type="date"
                    value={newQuoteForm.validUntil}
                    onChange={e =>
                      setNewQuoteForm({ ...newQuoteForm, validUntil: e.target.value })
                    }
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  onClick={() => onSelectTarget({ category: 'QUOTE', item: 'Manage Quotes' })}
                  className="px-4 py-1.5 border border-slate-300 rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const newId = `QT-${10044 + quotes.length}`;
                    setQuotes(prev => [
                      {
                        id: newId,
                        customerName: newQuoteForm.customerName,
                        customerId: '91770',
                        project: newQuoteForm.project,
                        workRequest: newQuoteForm.workRequest,
                        amountAed: newQuoteForm.amountAed,
                        validUntil: newQuoteForm.validUntil,
                        status: 'Approved'
                      },
                      ...prev
                    ]);
                    showBanner(`Quote ${newId} created and approved!`);
                    onSelectTarget({ category: 'QUOTE', item: 'Manage Quotes' });
                  }}
                  className="px-5 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                >
                  Save &amp; Generate Quote
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">
                  Manage Customer Quotations &amp; 1-Click Work Order Conversion
                </span>
                <button
                  onClick={() => onSelectTarget({ category: 'QUOTE', item: 'Create Quote' })}
                  className="px-4 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                >
                  + Create Quote
                </button>
              </div>
              <table className="w-full text-left border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                    <th className="py-2.5 px-3">Quote #</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Project</th>
                    <th className="py-2.5 px-3">Work Request</th>
                    <th className="py-2.5 px-3">Amount (AED)</th>
                    <th className="py-2.5 px-3">Valid Until</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {quotes.map(q => (
                    <tr key={q.id} className="hover:bg-blue-50/40">
                      <td className="py-2.5 px-3 font-bold text-[#283891]">{q.id}</td>
                      <td className="py-2.5 px-3 font-medium">
                        {q.customerName} ({q.customerId})
                      </td>
                      <td className="py-2.5 px-3">{q.project}</td>
                      <td className="py-2.5 px-3">{q.workRequest}</td>
                      <td className="py-2.5 px-3 font-semibold">AED {q.amountAed.toFixed(2)}</td>
                      <td className="py-2.5 px-3">{q.validUntil}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                          {q.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          onClick={async () => {
                            const { workOrder } = await onCreateWorkOrder({
                              title: `${q.workRequest} (Converted from ${q.id})`,
                              description: `Converted from approved quote ${q.id}`,
                              category: 'Installation',
                              workType: 'AC System Installation',
                              workRequest: q.workRequest,
                              customerId: customers[0]?.id || 1,
                              siteId: sites[0]?.id || 1,
                              priority: 'HIGH',
                              requiredSkill: 'AC System Installation',
                              estimatedDurationMinutes: 90,
                              baseLaborPrice: q.amountAed
                            });
                            showBanner(
                              `Converted ${q.id} to Work Order # ${workOrder.orderNumber}!`
                            );
                          }}
                          className="px-2.5 py-1 bg-[#283891] text-white rounded text-[11px] font-semibold cursor-pointer"
                        >
                          Convert to WO
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          3. IMPORT WORK ORDERS (Under Work Order Menu)
         ===================================================================== */}
      {target.item === 'Import Work Orders' && (
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded p-4 space-y-3 bg-slate-50/50">
              <h3 className="font-bold text-[#283891] text-sm">
                Step 1: Download Work Order Import Template
              </h3>
              <p className="text-slate-600">
                Download the standard FieldPlus Grid Excel/CSV template containing columns for
                Customer ID (`91770`), Region (`RAK`), Zone (`Z01`), Category, Work Type, Work
                Request, and Preferred Slot.
              </p>
              <button
                onClick={() => showBanner('Downloaded Work_Order_Import_Template.xlsx')}
                className="px-4 py-2 border border-[#283891] text-[#283891] rounded font-semibold flex items-center gap-1.5 hover:bg-blue-50 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Template (.xlsx)</span>
              </button>
            </div>

            <div className="border border-slate-200 rounded p-4 space-y-3 bg-slate-50/50">
              <h3 className="font-bold text-[#283891] text-sm">
                Step 2: Upload &amp; Validate Batch File
              </h3>
              <div>
                <label className="block text-slate-500 mb-1">Selected File</label>
                <input
                  type="text"
                  value={importFileName}
                  onChange={e => setImportFileName(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                />
              </div>
              <button
                onClick={handleRunImportWorkOrders}
                className="px-5 py-2 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Validate &amp; Import Work Orders</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          4. PREVENTIVE MAINTENANCE (PM) MODULE (frame_039 - frame_040 & menu_11)
             - Create PM Schedule
             - Manage PM Schedules (with PM Details & Add/Edit PM Schedule Popup)
             - Create Equipment PM Schedule
             - Manage Equipment PM Schedules
             - Manage PM Schedule Templates
         ===================================================================== */}
      {target.category === 'PM' && (
        <div className="space-y-4 text-xs">
          {/* Sub-menu switcher pill bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                'Create PM Schedule',
                'Manage PM Schedules',
                'Create Equipment PM Schedule',
                'Manage Equipment PM Schedules',
                'Manage PM Schedule Templates'
              ].map(sub => (
                <button
                  key={sub}
                  onClick={() => {
                    setSelectedPmId(null);
                    onSelectTarget({ category: 'PM', item: sub });
                  }}
                  className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${
                    target.item === sub
                      ? 'bg-[#283891] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowPmPopupModal(true)}
              className="px-4 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
            >
              + New PM Schedule Popup
            </button>
          </div>

          {selectedPmId ? (
            /* EXACT VIDEO SCREEN: PM Details (frame_040.jpg) */
            <div className="space-y-4 border border-slate-200 rounded-lg p-4 bg-slate-50/30">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <button
                  onClick={() => setSelectedPmId(null)}
                  className="text-[#283891] font-bold hover:underline cursor-pointer"
                >
                  ← Back to Manage PM Schedules
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowPmPopupModal(true)}
                    className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                  >
                    Edit PM Schedule Pattern
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-4 space-y-2.5">
                  <div className="text-sm font-bold text-[#283891]">{activePm.id}</div>
                  <div className="font-semibold text-slate-800">{activePm.title}</div>
                  <div className="text-slate-500 border-t border-slate-100 pt-2 space-y-1.5">
                    <div>
                      <strong>Customer:</strong> {activePm.customerName} ({activePm.customerId})
                    </div>
                    <div>
                      <strong>Service Address:</strong> {activePm.serviceAddress}
                    </div>
                    <div>
                      <strong>Billing Account:</strong> {activePm.billingAccount}
                    </div>
                    <div>
                      <strong>Frequency:</strong> {activePm.frequency}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8 space-y-3">
                  <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                    <div className="font-bold text-[#283891] mb-2">
                      PM Schedule &amp; Recurrence Pattern
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
                      <div>
                        <span className="text-slate-400 block">Pattern</span>
                        <span className="font-semibold">{activePm.pattern}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Preferred Slot</span>
                        <span className="font-semibold">{activePm.slot}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Scheduling</span>
                        <span className="font-semibold">{activePm.schedulingMode}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Next Run Date</span>
                        <span className="font-semibold text-emerald-700">
                          {activePm.nextRunDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                    <div className="font-bold text-[#283891] mb-2">
                      Job / Work Information &amp; Generated Work Orders
                    </div>
                    <table className="w-full text-left border-collapse border border-slate-200 text-[11px]">
                      <thead>
                        <tr className="bg-slate-100 text-slate-700">
                          <th className="py-1.5 px-2.5">Work Type</th>
                          <th className="py-1.5 px-2.5">Work Request</th>
                          <th className="py-1.5 px-2.5">Assigned Vendor</th>
                          <th className="py-1.5 px-2.5">Technician</th>
                          <th className="py-1.5 px-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="py-1.5 px-2.5 font-semibold">{activePm.workType}</td>
                          <td className="py-1.5 px-2.5">{activePm.workRequest}</td>
                          <td className="py-1.5 px-2.5">{activePm.assignedVendor}</td>
                          <td className="py-1.5 px-2.5">{activePm.assignedTech}</td>
                          <td className="py-1.5 px-2.5 text-emerald-700 font-bold">
                            {activePm.status}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <table className="w-full text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">PM #</th>
                  <th className="py-2.5 px-3">Customer Name</th>
                  <th className="py-2.5 px-3">Customer ID</th>
                  <th className="py-2.5 px-3">Customer Type</th>
                  <th className="py-2.5 px-3">Frequency</th>
                  <th className="py-2.5 px-3">Service Address</th>
                  <th className="py-2.5 px-3">Billing Account</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {pmSchedules.map(pm => (
                  <tr key={pm.id} className="hover:bg-blue-50/40">
                    <td className="py-2.5 px-3">
                      <button
                        onClick={() => setSelectedPmId(pm.id)}
                        className="font-bold text-[#283891] hover:underline cursor-pointer"
                      >
                        {pm.id}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 font-medium">{pm.customerName}</td>
                    <td className="py-2.5 px-3 font-mono">{pm.customerId}</td>
                    <td className="py-2.5 px-3">{pm.customerType}</td>
                    <td className="py-2.5 px-3">{pm.frequency}</td>
                    <td className="py-2.5 px-3">{pm.serviceAddress}</td>
                    <td className="py-2.5 px-3 font-mono">{pm.billingAccount}</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-bold">{pm.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Add/Edit PM Schedule Popup Modal (frame_040.jpg) */}
          {showPmPopupModal && (
            <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg max-w-2xl w-full p-5 space-y-4 shadow-xl border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h3 className="font-bold text-sm text-[#283891]">
                    Add/Edit PM Schedule Popup
                  </h3>
                  <button
                    onClick={() => setShowPmPopupModal(false)}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="font-bold text-slate-700">Schedule Pattern</div>
                  <div className="flex items-center gap-6">
                    {(['Daily', 'Weekly', 'Monthly'] as const).map(pat => (
                      <label key={pat} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          checked={pmPatternType === pat}
                          onChange={() => setPmPatternType(pat)}
                        />
                        <span className="font-semibold">{pat}</span>
                      </label>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-3 rounded border border-slate-200">
                    <span>Recur every</span>
                    <input
                      type="number"
                      value={pmRecurWeeks}
                      onChange={e => setPmRecurWeeks(Number(e.target.value))}
                      className="w-16 px-2 py-1 border border-slate-300 rounded bg-white text-center font-bold"
                    />
                    <span>week(s) on:</span>
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                      const active = pmSelectedDays.includes(day);
                      return (
                        <button
                          key={day}
                          onClick={() =>
                            setPmSelectedDays(prev =>
                              active ? prev.filter(d => d !== day) : [...prev, day]
                            )
                          }
                          className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                            active
                              ? 'bg-[#283891] text-white'
                              : 'bg-white border border-slate-300 text-slate-700'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        Preferred Slot
                      </label>
                      <select
                        value={pmPreferredSlot}
                        onChange={e => setPmPreferredSlot(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="09:00 AM - 12:00 PM">09:00 AM - 12:00 PM</option>
                        <option value="12:30 PM - 02:00 PM">12:30 PM - 02:00 PM</option>
                        <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        Scheduling Mode
                      </label>
                      <div className="flex items-center gap-4 pt-1.5">
                        {(['Automatic', 'Manual'] as const).map(m => (
                          <label key={m} className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="radio"
                              checked={pmSchedMode === m}
                              onChange={() => setPmSchedMode(m)}
                            />
                            <span className="font-semibold">{m}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    onClick={() => setShowPmPopupModal(false)}
                    className="px-4 py-1.5 border border-slate-300 rounded cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      const nextId = `PM-00014${pmSchedules.length + 2}`;
                      setPmSchedules(prev => [
                        ...prev,
                        {
                          id: nextId,
                          title: `${pmPatternType} HVAC & Vent Hood PM`,
                          customerName: 'KEO',
                          customerId: '91770',
                          customerType: 'Business',
                          frequency: pmPatternType,
                          serviceAddress: 'Al Nakheel Tower A, Ras Al Khaimah, RAK Z01',
                          billingAccount: 'BA-KEO-91770',
                          pattern: `${pmPatternType} (Every ${pmRecurWeeks} week on ${pmSelectedDays.join(', ')})`,
                          slot: pmPreferredSlot,
                          schedulingMode: pmSchedMode,
                          workType: 'AC System Installation',
                          workRequest: 'Vent hood',
                          nextRunDate: '2026-11-10',
                          assignedVendor: 'FieldPlus Tech',
                          assignedTech: 'Jack Smith',
                          status: 'Active'
                        }
                      ]);
                      setShowPmPopupModal(false);
                      showBanner(`Saved PM Schedule ${nextId} (${pmPatternType})!`);
                    }}
                    className="px-5 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                  >
                    Save PM Schedule
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          5. DISPATCH QUEUES (frame_047 - frame_056 & menu_12 - menu_13)
             - Bulk Scheduling Queue (Assign to Vendor / Schedule to Technician)
             - Email & SMS Broadcast
             - Approval Queue (Vendor Approval Queue & Punch List Approval Queue + Approve Drawer)
             - Invoice Queue
             - Field Status
             - Incident Approval Queue
             - Contractor Approval Queue
             - Bulk Cancellation Queue
             - Bulk Completion Queue (Confirm Bulk Job Completion Modal)
         ===================================================================== */}
      {target.category === 'DISPATCH' && (
        <div className="space-y-4 text-xs">
          {/* Sub-navigation bar matching exact 9 Dispatch Queue items */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
            {[
              'Bulk Scheduling Queue',
              'Email & SMS Broadcast',
              'Approval Queue',
              'Invoice Queue',
              'Field Status',
              'Incident Approval Queue',
              'Contractor Approval Queue',
              'Bulk Cancellation Queue',
              'Bulk Completion Queue'
            ].map(sub => (
              <button
                key={sub}
                onClick={() => onSelectTarget({ category: 'DISPATCH', item: sub })}
                className={`px-2.5 py-1.5 rounded font-semibold cursor-pointer ${
                  target.item === sub
                    ? 'bg-[#283891] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          {/* Bulk Scheduling Queue Controls (frame_047 - frame_048) */}
          {target.item === 'Bulk Scheduling Queue' && (
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    checked={bulkScheduleMode === 'VENDOR'}
                    onChange={() => setBulkScheduleMode('VENDOR')}
                  />
                  <span>Assign to Vendor</span>
                </label>
                <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    checked={bulkScheduleMode === 'TECHNICIAN'}
                    onChange={() => setBulkScheduleMode('TECHNICIAN')}
                  />
                  <span>Schedule to Technician</span>
                </label>

                {bulkScheduleMode === 'VENDOR' ? (
                  <select
                    value={bulkSelectedVendor}
                    onChange={e => setBulkSelectedVendor(e.target.value)}
                    className="px-3 py-1.5 border border-slate-300 rounded bg-white font-semibold"
                  >
                    <option value="FieldPlus Tech">FieldPlus Tech (Primary Contractor)</option>
                    <option value="RAK MEP Contractors">RAK MEP Contractors</option>
                  </select>
                ) : (
                  <select
                    value={bulkSelectedTechId}
                    onChange={e => setBulkSelectedTechId(Number(e.target.value))}
                    className="px-3 py-1.5 border border-slate-300 rounded bg-white font-semibold"
                  >
                    {technicians.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.displayName} ({t.region || 'RAK'} / {t.zone || 'Z01'})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <button
                onClick={async () => {
                  for (const id of selectedIds) {
                    await onTransitionStatus(
                      id,
                      'SCHEDULED',
                      `Bulk Scheduled via Dispatch Queue`,
                      bulkSelectedTechId
                    );
                  }
                  showBanner(
                    `Bulk ${
                      bulkScheduleMode === 'VENDOR' ? 'Assigned to Vendor' : 'Scheduled to Technician'
                    } for ${selectedIds.length} selected jobs!`
                  );
                }}
                className="px-4 py-1.5 bg-[#283891] text-white rounded font-bold cursor-pointer"
              >
                {bulkScheduleMode === 'VENDOR' ? 'Bulk Assign' : 'Bulk Schedule'} (
                {selectedIds.length})
              </button>
            </div>
          )}

          {/* Approval Queue Sub-tabs: Vendor Approval Queue | Punch List Approval Queue (frame_051 - frame_056) */}
          {target.item === 'Approval Queue' && (
            <div className="flex items-center justify-between bg-blue-50/50 p-3 rounded border border-blue-200">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setApprovalSubTab('VENDOR')}
                  className={`px-3 py-1 rounded font-bold cursor-pointer ${
                    approvalSubTab === 'VENDOR'
                      ? 'bg-[#283891] text-white'
                      : 'bg-white text-slate-700 border border-slate-300'
                  }`}
                >
                  Vendor Approval Queue
                </button>
                <button
                  onClick={() => setApprovalSubTab('PUNCH_LIST')}
                  className={`px-3 py-1 rounded font-bold cursor-pointer ${
                    approvalSubTab === 'PUNCH_LIST'
                      ? 'bg-[#283891] text-white'
                      : 'bg-white text-slate-700 border border-slate-300'
                  }`}
                >
                  Punch List Approval Queue
                </button>
              </div>
              <span className="text-slate-600 font-medium">
                Click &ldquo;Review &amp; Approve&rdquo; on any job row to open the right-hand
                Approval Drawer &amp; Template Lookup.
              </span>
            </div>
          )}

          {/* Action bar for Bulk Completion & Bulk Cancellation */}
          {(target.item === 'Bulk Completion Queue' ||
            target.item === 'Bulk Cancellation Queue') && (
            <div className="flex justify-end">
              {target.item === 'Bulk Completion Queue' ? (
                <button
                  onClick={() => setShowBulkCompleteModal(true)}
                  className="px-4 py-1.5 bg-emerald-700 text-white rounded font-bold cursor-pointer"
                >
                  Bulk Complete Selected Jobs ({selectedIds.length})
                </button>
              ) : (
                <button
                  onClick={() => setShowBulkCancelModal(true)}
                  className="px-4 py-1.5 bg-rose-700 text-white rounded font-bold cursor-pointer"
                >
                  Bulk Cancel Selected Jobs ({selectedIds.length})
                </button>
              )}
            </div>
          )}

          {/* Email & SMS Broadcast View */}
          {target.item === 'Email & SMS Broadcast' ? (
            <div className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/40">
              <h3 className="font-bold text-sm text-[#283891]">
                Send Operational Email &amp; SMS Broadcast (Region: RAK / Zone: Z01)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Recipient Group</label>
                  <select className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white">
                    <option>All Active Field Technicians (RAK Z01)</option>
                    <option>Customers with Scheduled Visits Today</option>
                    <option>Associated Contractors / Vendors</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Channel</label>
                  <select className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white">
                    <option>Both SMS &amp; Email</option>
                    <option>SMS Only</option>
                    <option>Email Only</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Template</label>
                  <select className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white">
                    <option>High Temperature / Safety Advisory — RAK</option>
                    <option>SLA Window Reminder</option>
                  </select>
                </div>
              </div>
              <button
                onClick={() =>
                  showBanner('Broadcast transmitted via SMS & Email to all selected recipients!')
                }
                className="px-4 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
              >
                Send Broadcast Now
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3 w-10">Select</th>
                  <th className="py-2.5 px-3">WO #</th>
                  <th className="py-2.5 px-3">Job #</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Work Request</th>
                  <th className="py-2.5 px-3">Technician / Vendor</th>
                  <th className="py-2.5 px-3">Amount (AED)</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {workOrders.map(wo => {
                  const cust = customers.find(c => c.id === wo.customerId);
                  const tech = technicians.find(t => t.id === wo.assignedTechnicianId);
                  const checked = selectedIds.includes(wo.id);
                  return (
                    <tr key={wo.id} className="hover:bg-blue-50/30">
                      <td className="py-2.5 px-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={e =>
                            setSelectedIds(prev =>
                              e.target.checked
                                ? [...prev, wo.id]
                                : prev.filter(id => id !== wo.id)
                            )
                          }
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          onClick={() => onOpenWorkOrderDetails(wo.id)}
                          className="font-bold text-[#283891] hover:underline cursor-pointer"
                        >
                          {wo.orderNumber}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 font-mono">{wo.jobNumber || `405171${wo.id}`}</td>
                      <td className="py-2.5 px-3">{cust?.companyName || 'KEO'}</td>
                      <td className="py-2.5 px-3">{wo.workRequest || wo.title}</td>
                      <td className="py-2.5 px-3">
                        {tech?.displayName || 'Jack Smith'} · FieldPlus Tech
                      </td>
                      <td className="py-2.5 px-3 font-semibold">
                        AED {wo.baseLaborPrice.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold">{wo.status}</td>
                      <td className="py-2.5 px-3">
                        <button
                          onClick={() => {
                            setApproveDrawerWo(wo);
                            setApproveAdjustedAmount(wo.baseLaborPrice);
                          }}
                          className="px-2.5 py-1 bg-blue-50 text-[#283891] border border-blue-200 rounded font-semibold cursor-pointer"
                        >
                          Review &amp; Approve
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* Right Slide-Over Approval Drawer (frame_052 & frame_056) */}
          {approveDrawerWo && (
            <div className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
              <div className="bg-white w-full max-w-md h-full p-5 shadow-2xl border-l border-slate-200 flex flex-col justify-between text-xs overflow-y-auto">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h3 className="font-bold text-sm text-[#283891]">
                      {approvalSubTab === 'PUNCH_LIST'
                        ? 'Punch List Approval'
                        : 'Vendor / Job Approval'}{' '}
                      — Job #{approveDrawerWo.jobNumber || '4051714'}
                    </h3>
                    <button
                      onClick={() => setApproveDrawerWo(null)}
                      className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-1.5">
                    <div>
                      <strong>Work Order #:</strong> {approveDrawerWo.orderNumber}
                    </div>
                    <div>
                      <strong>Work Request:</strong>{' '}
                      {approveDrawerWo.workRequest || approveDrawerWo.title}
                    </div>
                    <div>
                      <strong>Contractor / Vendor:</strong> FieldPlus Tech (Jack Smith)
                    </div>
                    <div>
                      <strong>Claimed Amount:</strong> AED{' '}
                      {approveDrawerWo.baseLaborPrice.toFixed(2)}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Approved / Adjusted Amount (AED)
                    </label>
                    <input
                      type="number"
                      value={approveAdjustedAmount}
                      onChange={e => setApproveAdjustedAmount(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-slate-700">Approval Remarks *</label>
                      <button
                        onClick={() => setShowTemplateLookupModal(true)}
                        className="text-[#283891] font-bold hover:underline cursor-pointer"
                      >
                        Template Lookup
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={approveRemarks}
                      onChange={e => setApproveRemarks(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => setApproveDrawerWo(null)}
                    className="px-4 py-1.5 border border-slate-300 rounded cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      showBanner(
                        `Approved Job #${approveDrawerWo.jobNumber || '4051714'} (AED ${approveAdjustedAmount.toFixed(2)})!`
                      );
                      setApproveDrawerWo(null);
                    }}
                    className="px-5 py-1.5 bg-emerald-700 text-white rounded font-bold cursor-pointer"
                  >
                    Approve
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Template Lookup Modal (frame_052.jpg) */}
          {showTemplateLookupModal && (
            <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg max-w-md w-full p-4 space-y-3 shadow-xl border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h4 className="font-bold text-[#283891]">Approval Remark Template Lookup</h4>
                  <button
                    onClick={() => setShowTemplateLookupModal(false)}
                    className="cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {[
                  'Approved as per Fixed Price Model contract rate.',
                  'Approved with additional rooftop duct material allowance.',
                  'Punch list checklist & before/after photos verified.'
                ].map(tpl => (
                  <button
                    key={tpl}
                    onClick={() => {
                      setApproveRemarks(tpl);
                      setShowTemplateLookupModal(false);
                    }}
                    className="w-full text-left p-2.5 rounded border border-slate-200 hover:bg-blue-50 cursor-pointer"
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Confirm Bulk Job Completion Modal (frame_049.jpg) */}
          {showBulkCompleteModal && (
            <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h3 className="font-bold text-sm text-[#283891]">
                    Confirm Bulk Job Completion ({selectedIds.length} Jobs)
                  </h3>
                  <button
                    onClick={() => setShowBulkCompleteModal(false)}
                    className="cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Customer Completion OTP (Optional Override)
                  </label>
                  <input
                    type="text"
                    value={bulkCompleteOtp}
                    onChange={e => setBulkCompleteOtp(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Completion Remarks *
                  </label>
                  <textarea
                    rows={3}
                    value={bulkCompleteRemarks}
                    onChange={e => setBulkCompleteRemarks(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowBulkCompleteModal(false)}
                    className="px-4 py-1.5 border border-slate-300 rounded cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      for (const id of selectedIds) {
                        await onTransitionStatus(id, 'RESOLVED', bulkCompleteRemarks);
                      }
                      setShowBulkCompleteModal(false);
                      showBanner(`Completed ${selectedIds.length} jobs in Bulk Completion Queue!`);
                    }}
                    className="px-5 py-1.5 bg-[#283891] text-white rounded font-bold cursor-pointer"
                  >
                    Confirm Completion
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Confirm Bulk Cancellation Modal (frame_050.jpg) */}
          {showBulkCancelModal && (
            <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg max-w-md w-full p-5 space-y-4 shadow-xl border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h3 className="font-bold text-sm text-rose-700">
                    Confirm Bulk Cancellation ({selectedIds.length} Jobs)
                  </h3>
                  <button
                    onClick={() => setShowBulkCancelModal(false)}
                    className="cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Cancellation Reason *
                  </label>
                  <select
                    value={bulkCancelReason}
                    onChange={e => setBulkCancelReason(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option>Customer Requested Reschedule</option>
                    <option>Duplicate Work Order</option>
                    <option>Site Access Denied</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowBulkCancelModal(false)}
                    className="px-4 py-1.5 border border-slate-300 rounded cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    onClick={async () => {
                      for (const id of selectedIds) {
                        await onTransitionStatus(id, 'CANCELLED', bulkCancelReason);
                      }
                      setShowBulkCancelModal(false);
                      showBanner(`Cancelled ${selectedIds.length} selected jobs!`);
                    }}
                    className="px-5 py-1.5 bg-rose-700 text-white rounded font-bold cursor-pointer"
                  >
                    Confirm Bulk Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          6. TECHNICIAN MODULE (frame_073 - frame_075 & menu_14)
             - In House Jobs Queue
             - Knowledge Centre (with Add/Edit Article right drawer)
             - Technician Availability
             - Shifts
             - Time Off Approval Queue
             - Quick Update Availability (Multi-month calendar + weekday pills)
         ===================================================================== */}
      {target.category === 'TECHNICIAN' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
            {[
              'In House Jobs Queue',
              'Knowledge Centre',
              'Technician Availability',
              'Shifts',
              'Time Off Approval Queue',
              'Quick Update Availability'
            ].map(sub => (
              <button
                key={sub}
                onClick={() => onSelectTarget({ category: 'TECHNICIAN', item: sub })}
                className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${
                  target.item === sub
                    ? 'bg-[#283891] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          {target.item === 'Knowledge Centre' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">
                  Field Service Technical SOPs, Manuals &amp; Troubleshooting Videos
                </span>
                <button
                  onClick={() =>
                    setEditingArticle({
                      id: `KB-0${kbArticles.length + 1}`,
                      category: 'Installation',
                      workType: 'AC System Installation',
                      title: '',
                      description: '',
                      attachment: 'Manual_Attachment.pdf',
                      videoUrl: 'https://video.fieldplusgrid.io/guide',
                      updatedAt: '25/10/2026'
                    })
                  }
                  className="px-4 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                >
                  + Add Article
                </button>
              </div>

              <table className="w-full text-left border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Work Type</th>
                    <th className="py-2.5 px-3">Title</th>
                    <th className="py-2.5 px-3">Attachment</th>
                    <th className="py-2.5 px-3">Updated</th>
                    <th className="py-2.5 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {kbArticles.map(art => (
                    <tr key={art.id} className="hover:bg-blue-50/40">
                      <td className="py-2.5 px-3 font-bold text-[#283891]">{art.id}</td>
                      <td className="py-2.5 px-3">{art.category}</td>
                      <td className="py-2.5 px-3">{art.workType}</td>
                      <td className="py-2.5 px-3 font-semibold">{art.title}</td>
                      <td className="py-2.5 px-3 text-blue-700 underline">{art.attachment}</td>
                      <td className="py-2.5 px-3">{art.updatedAt}</td>
                      <td className="py-2.5 px-3">
                        <button
                          onClick={() => setEditingArticle(art)}
                          className="px-2.5 py-1 bg-blue-50 text-[#283891] border border-blue-200 rounded font-semibold cursor-pointer"
                        >
                          Edit Article
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Edit Article Slide-Over Drawer (frame_074.jpg) */}
              {editingArticle && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
                  <div className="bg-white w-full max-w-md h-full p-5 shadow-2xl border-l border-slate-200 flex flex-col justify-between text-xs">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                        <h3 className="font-bold text-sm text-[#283891]">
                          Add / Edit Knowledge Centre Article
                        </h3>
                        <button
                          onClick={() => setEditingArticle(null)}
                          className="cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Category</label>
                        <input
                          type="text"
                          value={editingArticle.category}
                          onChange={e =>
                            setEditingArticle({ ...editingArticle, category: e.target.value })
                          }
                          className="w-full px-3 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Work Type</label>
                        <input
                          type="text"
                          value={editingArticle.workType}
                          onChange={e =>
                            setEditingArticle({ ...editingArticle, workType: e.target.value })
                          }
                          className="w-full px-3 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Article Title *
                        </label>
                        <input
                          type="text"
                          value={editingArticle.title}
                          onChange={e =>
                            setEditingArticle({ ...editingArticle, title: e.target.value })
                          }
                          className="w-full px-3 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">
                          Description / SOP Steps
                        </label>
                        <textarea
                          rows={4}
                          value={editingArticle.description}
                          onChange={e =>
                            setEditingArticle({ ...editingArticle, description: e.target.value })
                          }
                          className="w-full px-3 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Video URL</label>
                        <input
                          type="text"
                          value={editingArticle.videoUrl}
                          onChange={e =>
                            setEditingArticle({ ...editingArticle, videoUrl: e.target.value })
                          }
                          className="w-full px-3 py-1.5 border border-slate-300 rounded"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                      <button
                        onClick={() => setEditingArticle(null)}
                        className="px-4 py-1.5 border border-slate-300 rounded cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          setKbArticles(prev => {
                            const exists = prev.some(a => a.id === editingArticle.id);
                            return exists
                              ? prev.map(a => (a.id === editingArticle.id ? editingArticle : a))
                              : [...prev, editingArticle];
                          });
                          setEditingArticle(null);
                          showBanner('Saved Knowledge Centre Article!');
                        }}
                        className="px-5 py-1.5 bg-[#283891] text-white rounded font-bold cursor-pointer"
                      >
                        Save Article
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {target.item === 'Quick Update Availability' && (
            /* EXACT VIDEO SCREEN: Quick Update Availability (frame_075.jpg) */
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Multi-Month Calendar Grid (June - Sept) */}
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {['June 2024', 'July 2024', 'August 2024', 'September 2024'].map(
                    (monthName, mIdx) => (
                      <div
                        key={monthName}
                        className="border border-slate-200 rounded-lg p-3 bg-white"
                      >
                        <div className="font-bold text-center text-[#283891] mb-2 border-b border-slate-100 pb-1">
                          {monthName}
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-400 font-bold mb-1">
                          <span>Su</span>
                          <span>Mo</span>
                          <span>Tu</span>
                          <span>We</span>
                          <span>Th</span>
                          <span>Fr</span>
                          <span>Sa</span>
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                          {Array.from({ length: 30 }, (_, i) => i + 1).map(day => {
                            const isSelected =
                              mIdx === 0 && selectedCalendarDates.includes(day);
                            return (
                              <button
                                key={day}
                                onClick={() =>
                                  setSelectedCalendarDates(prev =>
                                    prev.includes(day)
                                      ? prev.filter(d => d !== day)
                                      : [...prev, day]
                                  )
                                }
                                className={`py-1 rounded cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#283891] text-white font-bold'
                                    : 'hover:bg-slate-100 text-slate-700'
                                }`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )
                  )}
                </div>

                {/* Right Controls Panel (frame_075.jpg) */}
                <div className="lg:col-span-4 border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-4">
                  <h3 className="font-bold text-sm text-[#283891]">
                    Quick Update Technician Availability
                  </h3>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Select Technician *
                    </label>
                    <select
                      value={availTechId}
                      onChange={e => setAvailTechId(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white font-semibold"
                    >
                      {technicians.map(t => (
                        <option key={t.id} value={t.id}>
                          {t.displayName} ({t.region || 'RAK'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">From Time</label>
                      <input
                        type="text"
                        value={availFromTime}
                        onChange={e => setAvailFromTime(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">To Time</label>
                      <input
                        type="text"
                        value={availToTime}
                        onChange={e => setAvailToTime(e.target.value)}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Days of Week (M T W T F S S)
                    </label>
                    <div className="flex gap-1.5">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => {
                        const active = availWeekdays.includes(d);
                        return (
                          <button
                            key={d}
                            onClick={() =>
                              setAvailWeekdays(prev =>
                                active ? prev.filter(x => x !== d) : [...prev, d]
                              )
                            }
                            className={`w-8 h-8 rounded-full font-bold text-[10px] cursor-pointer ${
                              active
                                ? 'bg-[#283891] text-white'
                                : 'bg-white border border-slate-300 text-slate-700'
                            }`}
                          >
                            {d[0]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {(['Available', 'Unavailable'] as const).map(st => (
                      <label key={st} className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          checked={availStatus === st}
                          onChange={() => setAvailStatus(st)}
                        />
                        <span className="font-bold">{st}</span>
                      </label>
                    ))}
                  </div>

                  <button
                    onClick={() =>
                      showBanner(
                        `Updated availability (${availStatus}: ${availFromTime} - ${availToTime}) for selected calendar dates!`
                      )
                    }
                    className="w-full py-2 bg-[#283891] text-white rounded font-bold cursor-pointer"
                  >
                    Update Availability
                  </button>
                </div>
              </div>
            </div>
          )}

          {target.item === 'Time Off Approval Queue' && (
            <table className="w-full text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">Request #</th>
                  <th className="py-2.5 px-3">Technician</th>
                  <th className="py-2.5 px-3">Leave Type</th>
                  <th className="py-2.5 px-3">From - To</th>
                  <th className="py-2.5 px-3">Reason</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {timeOffRequests.map(req => (
                  <tr key={req.id}>
                    <td className="py-2.5 px-3 font-bold text-[#283891]">{req.id}</td>
                    <td className="py-2.5 px-3 font-semibold">{req.technician}</td>
                    <td className="py-2.5 px-3">{req.type}</td>
                    <td className="py-2.5 px-3">
                      {req.fromDate} to {req.toDate}
                    </td>
                    <td className="py-2.5 px-3">{req.reason}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">{req.status}</td>
                    <td className="py-2.5 px-3">
                      <button
                        onClick={() => {
                          setTimeOffRequests(prev =>
                            prev.map(r => (r.id === req.id ? { ...r, status: 'Approved' } : r))
                          );
                          showBanner(`Approved Time Off Request ${req.id} for ${req.technician}!`);
                        }}
                        className="px-2.5 py-1 bg-emerald-700 text-white rounded text-[11px] font-semibold cursor-pointer"
                      >
                        Approve
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(target.item === 'In House Jobs Queue' ||
            target.item === 'Technician Availability' ||
            target.item === 'Shifts') && (
            <table className="w-full text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">Technician</th>
                  <th className="py-2.5 px-3">Work Group</th>
                  <th className="py-2.5 px-3">Vendor</th>
                  <th className="py-2.5 px-3">Region / Zone</th>
                  <th className="py-2.5 px-3">Shift Pattern</th>
                  <th className="py-2.5 px-3">Worked / Available Hrs</th>
                  <th className="py-2.5 px-3">Live Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {technicians.map(tech => (
                  <tr key={tech.id}>
                    <td className="py-2.5 px-3 font-bold text-[#283891]">{tech.displayName}</td>
                    <td className="py-2.5 px-3">
                      {target.item === 'In House Jobs Queue'
                        ? 'In House Technician'
                        : 'Field Technician'}
                    </td>
                    <td className="py-2.5 px-3">{tech.vendorName || 'FieldPlus Tech'}</td>
                    <td className="py-2.5 px-3">
                      {tech.region || 'RAK'} / {tech.zone || 'Z01'}
                    </td>
                    <td className="py-2.5 px-3">08:00 AM - 05:00 PM (GST)</td>
                    <td className="py-2.5 px-3">
                      {tech.currentWorkloadHours}h Worked /{' '}
                      {(tech.maxDailyHours - tech.currentWorkloadHours).toFixed(1)}h Available
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                        {tech.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* =====================================================================
          7. LIVE MAP MODULE (menu_15.jpg)
             - Status Based Live Map | GPS Based Live Map | Technician GPS History | Job Route Map
         ===================================================================== */}
      {target.category === 'LIVE_MAP' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                'Status Based Live Map',
                'GPS Based Live Map',
                'Technician GPS History',
                'Job Route Map'
              ].map(sub => (
                <button
                  key={sub}
                  onClick={() => onSelectTarget({ category: 'LIVE_MAP', item: sub })}
                  className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${
                    target.item === sub
                      ? 'bg-[#283891] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded border border-slate-300 overflow-hidden">
              <button
                onClick={() => setMapMode('MAP')}
                className={`px-3 py-1 cursor-pointer ${
                  mapMode === 'MAP'
                    ? 'bg-[#283891] text-white font-bold'
                    : 'bg-white text-slate-700'
                }`}
              >
                Map
              </button>
              <button
                onClick={() => setMapMode('SATELLITE')}
                className={`px-3 py-1 cursor-pointer ${
                  mapMode === 'SATELLITE'
                    ? 'bg-[#283891] text-white font-bold'
                    : 'bg-white text-slate-700'
                }`}
              >
                Satellite
              </button>
            </div>
          </div>

          <div
            className={`h-96 rounded-lg border border-slate-300 relative overflow-hidden flex items-center justify-center ${
              mapMode === 'SATELLITE' ? 'bg-slate-900 text-white' : 'bg-[#e5edf5] text-slate-800'
            }`}
          >
            <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#283891_1px,transparent_1px)] [background-size:20px_20px]" />
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 max-w-3xl w-full">
              {technicians.map((tech, idx) => (
                <div
                  key={tech.id}
                  className="bg-white/95 text-slate-800 p-3 rounded-lg shadow-md border border-slate-200 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#283891] text-white font-bold flex items-center justify-center">
                      {tech.displayName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-bold text-[#283891]">{tech.displayName}</div>
                      <div className="text-[11px] text-slate-500">
                        {target.item === 'Job Route Map'
                          ? `Stop #${idx + 1}: 1.56 Miles (12 mins drive)`
                          : `${tech.territory} · ${tech.lastKnownLat.toFixed(4)}° N, ${tech.lastKnownLng.toFixed(4)}° E`}
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    {tech.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          8. INVENTORY MODULE (frame_076 - frame_082 & menu_16.jpg)
             - Inventory Adjustment | Stock Request | Stock Transfer | Stock Receipt/Issue
             - Core Return Queue | OEM Parts Queue | Part Request Approval Queue | BOQ Approval Queue | Shipment Queue
         ===================================================================== */}
      {target.category === 'INVENTORY' && (
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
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
            ].map(sub => (
              <button
                key={sub}
                onClick={() => onSelectTarget({ category: 'INVENTORY', item: sub })}
                className={`px-2.5 py-1.5 rounded font-semibold cursor-pointer ${
                  target.item === sub
                    ? 'bg-[#283891] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          {target.item === 'Stock Receipt/Issue' || target.item === 'Shipment Queue' ? (
            /* EXACT VIDEO SCREEN: Manage Stock Receipt/Issue & Shipment Queue (frame_080 & frame_082) */
            <table className="w-full text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">Document #</th>
                  <th className="py-2.5 px-3">Document Type</th>
                  <th className="py-2.5 px-3">WO # / Job #</th>
                  <th className="py-2.5 px-3">Technician</th>
                  <th className="py-2.5 px-3">Warehouse</th>
                  <th className="py-2.5 px-3">Part # &amp; Qty</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {stockIssueDocs.map(doc => (
                  <tr key={doc.docNo}>
                    <td className="py-2.5 px-3 font-bold text-[#283891]">{doc.docNo}</td>
                    <td className="py-2.5 px-3">{doc.docType}</td>
                    <td className="py-2.5 px-3 font-mono">
                      {doc.workOrderNo} / {doc.jobNo}
                    </td>
                    <td className="py-2.5 px-3">{doc.technician}</td>
                    <td className="py-2.5 px-3">{doc.warehouse}</td>
                    <td className="py-2.5 px-3 font-semibold">
                      {doc.partNo} (Qty: {doc.qty})
                    </td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">{doc.status}</td>
                    <td className="py-2.5 px-3 flex items-center gap-2">
                      {target.item === 'Stock Receipt/Issue' ? (
                        <button
                          onClick={() => {
                            setStockIssueDocs(prev =>
                              prev.map(d =>
                                d.docNo === doc.docNo ? { ...d, status: 'Issued' } : d
                              )
                            );
                            showBanner(`Issued Part ${doc.partNo} for Document ${doc.docNo}!`);
                          }}
                          className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                        >
                          Issue
                        </button>
                      ) : (
                        <button
                          onClick={() => setDeliveryNoteModalDoc(doc)}
                          className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                        >
                          Delivery Note
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">Part #</th>
                  <th className="py-2.5 px-3">Part Description</th>
                  <th className="py-2.5 px-3">Brand / Model</th>
                  <th className="py-2.5 px-3">Warehouse / Bin</th>
                  <th className="py-2.5 px-3">On-Hand Qty</th>
                  <th className="py-2.5 px-3">Unit Price (AED)</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {parts.map(pt => (
                  <tr key={pt.partNo}>
                    <td className="py-2.5 px-3 font-bold text-[#283891]">{pt.partNo}</td>
                    <td className="py-2.5 px-3 font-medium">{pt.name}</td>
                    <td className="py-2.5 px-3">
                      {pt.brand} · {pt.model}
                    </td>
                    <td className="py-2.5 px-3">
                      {pt.warehouse} ({pt.bin})
                    </td>
                    <td className="py-2.5 px-3 font-bold">{pt.onHandQty}</td>
                    <td className="py-2.5 px-3 font-semibold">AED {pt.unitPriceAed.toFixed(2)}</td>
                    <td className="py-2.5 px-3">
                      <button
                        onClick={() =>
                          showBanner(`Processed ${target.item} for Part ${pt.partNo}!`)
                        }
                        className="px-2.5 py-1 bg-blue-50 text-[#283891] border border-blue-200 rounded font-semibold cursor-pointer"
                      >
                        Process {target.item}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Delivery Note Modal (frame_082.jpg) */}
          {deliveryNoteModalDoc && (
            <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg max-w-md w-full p-5 space-y-3 shadow-xl border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h3 className="font-bold text-sm text-[#283891]">
                    Shipment Delivery Note — {deliveryNoteModalDoc.docNo}
                  </h3>
                  <button
                    onClick={() => setDeliveryNoteModalDoc(null)}
                    className="cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-1.5 bg-slate-50 p-3 rounded border border-slate-200">
                  <div>
                    <strong>Work Order / Job:</strong> {deliveryNoteModalDoc.workOrderNo} /{' '}
                    {deliveryNoteModalDoc.jobNo}
                  </div>
                  <div>
                    <strong>Recipient Technician:</strong> {deliveryNoteModalDoc.technician}
                  </div>
                  <div>
                    <strong>Source Warehouse:</strong> {deliveryNoteModalDoc.warehouse}
                  </div>
                  <div>
                    <strong>Part Issued:</strong> {deliveryNoteModalDoc.partNo} (Qty:{' '}
                    {deliveryNoteModalDoc.qty})
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setDeliveryNoteModalDoc(null);
                      showBanner('Delivery Note PDF generated and dispatched!');
                    }}
                    className="px-4 py-1.5 bg-[#283891] text-white rounded font-bold cursor-pointer"
                  >
                    Download Delivery Note PDF
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          9. PROJECT & FSM ASSIST / IOT ALERTS / CLIENT PORTAL (menu_17 & cp_10 & frame_103 - frame_115)
         ===================================================================== */}
      {(target.category === 'PROJECT' ||
        target.category === 'CONTRACT' ||
        target.category === 'FSM_ASSIST') && (
        <div className="space-y-4 text-xs">
          {target.category === 'FSM_ASSIST' ? (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3.5 flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#283891] text-sm">
                    {target.item} — Smart Telemetry, IoT Alerts &amp; Client Self-Service Portal
                  </div>
                  <div className="text-slate-600 text-[11px]">
                    Real-time HVAC &amp; Cleanroom IoT sensor anomalies and Client Portal service
                    requests from KEO (91770) &amp; Julphar (91660).
                  </div>
                </div>
                <button
                  onClick={async () => {
                    const { workOrder } = await onCreateWorkOrder({
                      title: 'IoT Alert Auto-Generated: Rooftop Chiller High Discharge Temp',
                      description: 'Triggered via IoT Alert Telemetry Queue',
                      category: 'Customer Service',
                      workType: 'Maintenance',
                      workRequest: 'Equipment Maintenance',
                      customerId: customers[0]?.id || 1,
                      siteId: sites[0]?.id || 1,
                      priority: 'CRITICAL',
                      requiredSkill: 'AC System Installation',
                      estimatedDurationMinutes: 90,
                      baseLaborPrice: 250
                    });
                    showBanner(
                      `Created Work Order # ${workOrder.orderNumber} from IoT Telemetry Alert!`
                    );
                  }}
                  className="px-4 py-2 bg-[#283891] text-white rounded font-bold cursor-pointer"
                >
                  + Convert IoT Alert to Work Order
                </button>
              </div>
              <table className="w-full text-left border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                    <th className="py-2.5 px-3">Alert / Ticket #</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Equipment Tag</th>
                    <th className="py-2.5 px-3">Telemetry / Portal Request</th>
                    <th className="py-2.5 px-3">Severity</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#283891]">IOT-9081</td>
                    <td className="py-2.5 px-3">KEO (91770)</td>
                    <td className="py-2.5 px-3 font-mono">TAG-KEO-001</td>
                    <td className="py-2.5 px-3">
                      Vent Hood Static Pressure Drop Below 250 Pa Threshold
                    </td>
                    <td className="py-2.5 px-3 text-rose-700 font-bold">CRITICAL</td>
                    <td className="py-2.5 px-3 font-semibold">Open</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-[#283891]">CP-4410</td>
                    <td className="py-2.5 px-3">Julphar Gulf Pharma (91660)</td>
                    <td className="py-2.5 px-3 font-mono">TAG-JUL-009</td>
                    <td className="py-2.5 px-3">
                      Client Portal Request: Cleanroom AHU Filter Replacement
                    </td>
                    <td className="py-2.5 px-3 text-amber-700 font-bold">HIGH</td>
                    <td className="py-2.5 px-3 font-semibold">Awaiting Authorization</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <table className="w-full text-left border-collapse border border-slate-200">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">Project Code</th>
                  <th className="py-2.5 px-3">Project Name</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Region / Zone</th>
                  <th className="py-2.5 px-3">Timeline</th>
                  <th className="py-2.5 px-3">Budget (AED)</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-2.5 px-3 font-bold text-[#283891]">PRJ-RAK-01</td>
                  <td className="py-2.5 px-3 font-medium">
                    RAK Infrastructure &amp; HVAC Modernization
                  </td>
                  <td className="py-2.5 px-3">KEO (91770)</td>
                  <td className="py-2.5 px-3">RAK / Z01</td>
                  <td className="py-2.5 px-3">2026-01-01 to 2026-12-31</td>
                  <td className="py-2.5 px-3 font-semibold">AED 125,000</td>
                  <td className="py-2.5 px-3 text-emerald-700 font-bold">Active</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold text-[#283891]">PRJ-ANG-02</td>
                  <td className="py-2.5 px-3 font-medium">
                    Al Nuaimi Commercial Towers Rollout
                  </td>
                  <td className="py-2.5 px-3">Al Nuaimi Group (91806)</td>
                  <td className="py-2.5 px-3">RAK / Z01</td>
                  <td className="py-2.5 px-3">2026-02-15 to 2026-11-30</td>
                  <td className="py-2.5 px-3 font-semibold">AED 84,000</td>
                  <td className="py-2.5 px-3 text-emerald-700 font-bold">Active</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* =====================================================================
          10. ADMINISTRATION MODULE (menu_19 - menu_29, frame_015, frame_016, frame_076, frame_111)
              All 6 Parent Groups & 39 Child Screens
         ===================================================================== */}
      {(target.category === 'ADMINISTRATION' || target.category === 'SETUP') && (
        <div className="space-y-4 text-xs">
          {/* Special Screen A: Pricing Model (frame_016.jpg) */}
          {target.item === 'Pricing Model' && (
            <div className="space-y-4 border border-slate-200 rounded-lg p-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <div>
                  <h3 className="font-bold text-sm text-[#283891]">
                    Pricing Model Details — Fixed Price Model
                  </h3>
                  <p className="text-slate-500 text-[11px]">
                    Configures default customer billing rates and technician/vendor payouts across
                    Work Order Master items.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-bold">
                  Active Model
                </span>
              </div>
              <table className="w-full text-left border-collapse border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                    <th className="py-2 px-3">Work Type</th>
                    <th className="py-2 px-3">Work Request</th>
                    <th className="py-2 px-3">Pricing Unit</th>
                    <th className="py-2 px-3">Hourly Price (AED)</th>
                    <th className="py-2 px-3">Quantity Price (AED)</th>
                    <th className="py-2 px-3">Vendor Cost (AED)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="py-2 px-3 font-semibold">AC System Installation</td>
                    <td className="py-2 px-3">Vent hood</td>
                    <td className="py-2 px-3">Each</td>
                    <td className="py-2 px-3">AED 10.00</td>
                    <td className="py-2 px-3 font-bold text-[#283891]">AED 10.00</td>
                    <td className="py-2 px-3">AED 5.00</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold">AC System Installation</td>
                    <td className="py-2 px-3">AC System Installation</td>
                    <td className="py-2 px-3">Each</td>
                    <td className="py-2 px-3">AED 250.00</td>
                    <td className="py-2 px-3 font-bold text-[#283891]">AED 250.00</td>
                    <td className="py-2 px-3">AED 75.00</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold">Ventilator Unit Installation</td>
                    <td className="py-2 px-3">Ventilator Unit Installation</td>
                    <td className="py-2 px-3">Each</td>
                    <td className="py-2 px-3">AED 250.00</td>
                    <td className="py-2 px-3 font-bold text-[#283891]">AED 250.00</td>
                    <td className="py-2 px-3">AED 50.00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Special Screen B: Manage Scheduling Preferences (frame_111.jpg) */}
          {target.item === 'Scheduling Preferences' && (
            <div className="space-y-5">
              <div>
                <h3 className="font-bold text-sm text-[#283891] mb-2">
                  Optional Parameters (Auto-Scheduler &amp; Candidate Matching Engine)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    {
                      key: 'technicianSkills',
                      label: 'Technician Skills',
                      desc: 'Match work order required skill against technician skill matrix'
                    },
                    {
                      key: 'technicianCertifications',
                      label: 'Technician Certifications',
                      desc: 'Verify active safety & OEM certifications before dispatch'
                    },
                    {
                      key: 'technicianWorkTypes',
                      label: 'Technician Work Types',
                      desc: 'Filter candidates by assigned work type specialization'
                    },
                    {
                      key: 'technicianRegion',
                      label: 'Technician Region',
                      desc: 'Restrict auto-dispatch to technicians in customer Region/Zone (RAK Z01)'
                    },
                    {
                      key: 'gpsLocationOfTechnician',
                      label: 'GPS Location of Technician',
                      desc: 'Calculate live travel distance (miles) & drive time from last GPS ping'
                    },
                    {
                      key: 'allowOvertimeSlots',
                      label: 'Allow Overtime slots',
                      desc: 'Include technicians beyond standard 8h shift capacity when urgent'
                    }
                  ].map(card => {
                    const checked =
                      schedOptionalParams[card.key as keyof typeof schedOptionalParams];
                    return (
                      <div
                        key={card.key}
                        onClick={() =>
                          setSchedOptionalParams(prev => ({
                            ...prev,
                            [card.key]: !checked
                          }))
                        }
                        className={`p-3.5 rounded-lg border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                          checked
                            ? 'border-[#283891] bg-blue-50/40 shadow-2xs'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-[#283891]">{card.label}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{card.desc}</div>
                        </div>
                        <input type="checkbox" checked={checked} readOnly className="mt-1" />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="font-bold text-sm text-[#283891] mb-2">
                  Variable Parameters — Preference to Labour Cost / Distance / Arrival
                </h3>
                <div className="flex flex-wrap items-center gap-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
                  {(['Labour Cost', 'Distance', 'Arrival'] as const).map(pref => (
                    <label key={pref} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={schedVariablePref === pref}
                        onChange={() => setSchedVariablePref(pref)}
                      />
                      <span className="font-bold text-slate-800">Preference to {pref}</span>
                    </label>
                  ))}
                  <button
                    onClick={() =>
                      showBanner(
                        `Saved Scheduling Preferences (Primary Ranking: ${schedVariablePref})!`
                      )
                    }
                    className="ml-auto px-5 py-1.5 bg-[#283891] text-white rounded font-bold cursor-pointer"
                  >
                    Save Preferences
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Special Screen C: Administration -> Inventory -> Parts (Part Master Details, frame_076.jpg) */}
          {target.item === 'Parts' && (
            <div className="space-y-4">
              {selectedPartNo ? (
                <div className="space-y-4 border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <button
                      onClick={() => setSelectedPartNo(null)}
                      className="font-bold text-[#283891] hover:underline cursor-pointer"
                    >
                      ← Back to Manage Parts
                    </button>
                    <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                      {activePart.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-4 border border-slate-200 rounded p-3.5 space-y-2">
                      <div className="font-bold text-sm text-[#283891]">{activePart.partNo}</div>
                      <div className="font-semibold">{activePart.name}</div>
                      <div className="text-slate-500">
                        Brand: {activePart.brand} · Model: {activePart.model}
                      </div>
                      <div className="font-bold text-emerald-700">
                        Unit Price: AED {activePart.unitPriceAed.toFixed(2)}
                      </div>
                    </div>
                    <div className="lg:col-span-8 space-y-3">
                      <div className="border border-slate-200 rounded p-3">
                        <div className="font-bold text-[#283891] mb-1">Substitute Part</div>
                        <div>
                          Authorized Substitute Part #:{' '}
                          <span className="font-mono font-bold">{activePart.substitutePart}</span>
                        </div>
                      </div>
                      <div className="border border-slate-200 rounded p-3">
                        <div className="font-bold text-[#283891] mb-1">Threshold Details</div>
                        <div>
                          Min Threshold: <strong>{activePart.minThreshold}</strong> · Max
                          Threshold: <strong>{activePart.maxThreshold}</strong> · Reorder Qty:{' '}
                          <strong>{activePart.reorderQty}</strong>
                        </div>
                      </div>
                      <div className="border border-slate-200 rounded p-3">
                        <div className="font-bold text-[#283891] mb-1">Inventory Details</div>
                        <div>
                          Warehouse: <strong>{activePart.warehouse}</strong> · Location:{' '}
                          <strong>{activePart.location}</strong> · Bin:{' '}
                          <strong>{activePart.bin}</strong> · On-Hand:{' '}
                          <strong>{activePart.onHandQty} units</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <table className="w-full text-left border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                      <th className="py-2.5 px-3">Part #</th>
                      <th className="py-2.5 px-3">Part Name</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Brand / Model</th>
                      <th className="py-2.5 px-3">Substitute Part</th>
                      <th className="py-2.5 px-3">On-Hand</th>
                      <th className="py-2.5 px-3">Unit Price (AED)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {parts.map(pt => (
                      <tr key={pt.partNo} className="hover:bg-blue-50/40">
                        <td className="py-2.5 px-3">
                          <button
                            onClick={() => setSelectedPartNo(pt.partNo)}
                            className="font-bold text-[#283891] hover:underline cursor-pointer"
                          >
                            {pt.partNo}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 font-medium">{pt.name}</td>
                        <td className="py-2.5 px-3">{pt.category}</td>
                        <td className="py-2.5 px-3">
                          {pt.brand} / {pt.model}
                        </td>
                        <td className="py-2.5 px-3 font-mono">{pt.substitutePart}</td>
                        <td className="py-2.5 px-3 font-bold">{pt.onHandQty}</td>
                        <td className="py-2.5 px-3 font-semibold">
                          AED {pt.unitPriceAed.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* General Administration Master Table for all other Administration items */}
          {target.item !== 'Pricing Model' &&
            target.item !== 'Scheduling Preferences' &&
            target.item !== 'Parts' && (
              <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="font-bold text-[#283891] text-sm">
                      Administration &gt; {target.subGroup || 'Setup'} &gt; {target.item}
                    </h3>
                    <p className="text-slate-500 text-[11px]">
                      Manage enterprise master records, SLA policies, templates, and system
                      configuration for {target.item}.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {(target.item === 'Roles' || target.item === 'Role Privileges') &&
                      onOpenRolePrivileges && (
                        <button
                          onClick={onOpenRolePrivileges}
                          className="px-3.5 py-1.5 bg-[#283891] text-white rounded font-bold cursor-pointer"
                        >
                          Open Full Role Privileges Matrix
                        </button>
                      )}
                    {target.item === 'Work Order Master' && onOpenWorkOrderMaster && (
                      <button
                        onClick={onOpenWorkOrderMaster}
                        className="px-3.5 py-1.5 bg-[#283891] text-white rounded font-bold cursor-pointer"
                      >
                        Open Work Order Master Catalog
                      </button>
                    )}
                    <button
                      onClick={() => showBanner(`Created new ${target.item} master entry!`)}
                      className="px-3.5 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                    >
                      + Add {target.item}
                    </button>
                  </div>
                </div>

                <table className="w-full text-left border-collapse border border-slate-200 bg-white">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                      <th className="py-2 px-3">Code / ID</th>
                      <th className="py-2 px-3">{target.item} Name</th>
                      <th className="py-2 px-3">Region / Scope</th>
                      <th className="py-2 px-3">Configuration Details</th>
                      <th className="py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="py-2 px-3 font-mono font-bold text-[#283891]">
                        CFG-{target.item.slice(0, 3).toUpperCase()}-01
                      </td>
                      <td className="py-2 px-3 font-semibold">
                        Primary {target.item} — Ras Al Khaimah (RAK Z01)
                      </td>
                      <td className="py-2 px-3">RAK / Z01 (GST)</td>
                      <td className="py-2 px-3">
                        Default Enterprise Policy · Enabled for Admin &amp; Field Operations
                      </td>
                      <td className="py-2 px-3 text-emerald-700 font-bold">Active</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-mono font-bold text-[#283891]">
                        CFG-{target.item.slice(0, 3).toUpperCase()}-02
                      </td>
                      <td className="py-2 px-3 font-semibold">
                        Secondary {target.item} — Commercial &amp; Pharma Tier
                      </td>
                      <td className="py-2 px-3">UAE All Zones</td>
                      <td className="py-2 px-3">
                        2h Response / 8h Resolution SLA · Auto-Notification Active
                      </td>
                      <td className="py-2 px-3 text-emerald-700 font-bold">Active</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
        </div>
      )}
    </div>
  );
};
