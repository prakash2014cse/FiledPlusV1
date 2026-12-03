import React, { useState, useMemo } from 'react';
import {
  WorkOrder,
  Customer,
  Site,
  Technician,
  WorkOrderMasterItem,
  AuditLog
} from '../types/fsm';
import {
  BarChart3,
  Download,
  Printer,
  Mail,
  Filter,
  Search,
  Calendar,
  Wrench,
  Users,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Box,
  Briefcase,
  ShieldCheck,
  MapPin,
  FileSpreadsheet,
  FileText,
  ChevronRight,
  Sliders,
  X,
  Check,
  ArrowUpRight,
  Layers,
  DollarSign
} from 'lucide-react';

export type ReportCategoryKey =
  | 'EXECUTIVE_SUMMARY'
  | 'TECHNICIAN_REPORTS'
  | 'CUSTOMER_REPORTS'
  | 'WORK_ORDER_REPORTS'
  | 'PM_REPORTS'
  | 'DISPATCH_REPORTS'
  | 'INVENTORY_PROJECT_REPORTS'
  | 'ALL_SCREENS_DIRECTORY';

interface EnterpriseReportsCenterProps {
  initialCategory?: ReportCategoryKey;
  initialSubReport?: string;
  workOrders: WorkOrder[];
  customers: Customer[];
  sites: Site[];
  technicians: Technician[];
  workOrderMaster: WorkOrderMasterItem[];
  auditLogs: AuditLog[];
  onOpenWorkOrder?: (woId: number) => void;
  onNavigateToModule?: (primary: any, item: string, subGroup?: string) => void;
}

export const EnterpriseReportsCenter: React.FC<EnterpriseReportsCenterProps> = ({
  initialCategory = 'EXECUTIVE_SUMMARY',
  initialSubReport,
  workOrders,
  customers,
  sites,
  technicians,
  workOrderMaster,
  auditLogs,
  onOpenWorkOrder,
  onNavigateToModule
}) => {
  const [activeCategory, setActiveCategory] = useState<ReportCategoryKey>(initialCategory);
  const [techSubTab, setTechSubTab] = useState<
    'UTILIZATION' | 'SLA_COMPLIANCE' | 'TRAVEL_WORKED' | 'SKILLS_SHIFTS' | 'VENDOR_PAYOUT'
  >('UTILIZATION');
  const [custSubTab, setCustSubTab] = useState<
    'SERVICE_360' | 'EQUIPMENT_RELIABILITY' | 'QUOTE_REVENUE' | 'SITE_SLA'
  >('SERVICE_360');
  const [woSubTab, setWoSubTab] = useState<
    'FINANCIAL_REGISTER' | 'SLA_AGING' | 'AUTH_HOLD_AUDIT'
  >('FINANCIAL_REGISTER');

  // Global Report Filters
  const [dateRange, setDateRange] = useState<
    'TODAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'THIS_QUARTER' | 'YTD_2026'
  >('LAST_30_DAYS');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');
  const [customerFilter, setCustomerFilter] = useState<string>('ALL');
  const [techFilter, setTechFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>(initialSubReport || '');

  // Modals & Notifications
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showScheduleModal, setShowScheduleModal] = useState<boolean>(false);
  const [scheduleEmail, setScheduleEmail] = useState<string>('admin.ops@fieldplusgrid.ae');
  const [scheduleFrequency, setScheduleFrequency] = useState<'Daily' | 'Weekly' | 'Monthly'>(
    'Weekly'
  );
  const [scheduleFormat, setScheduleFormat] = useState<'PDF + Excel' | 'CSV' | 'Executive PDF'>(
    'PDF + Excel'
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filtered Work Orders
  const filteredWorkOrders = useMemo(() => {
    return workOrders.filter(wo => {
      if (regionFilter !== 'ALL' && (wo.region || 'RAK') !== regionFilter) return false;
      if (zoneFilter !== 'ALL' && (wo.zone || 'Z01') !== zoneFilter) return false;
      if (customerFilter !== 'ALL' && String(wo.customerId) !== customerFilter) return false;
      if (techFilter !== 'ALL' && String(wo.assignedTechnicianId || '') !== techFilter)
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const cust = customers.find(c => c.id === wo.customerId);
        const tech = technicians.find(t => t.id === wo.assignedTechnicianId);
        const match =
          wo.orderNumber.toLowerCase().includes(q) ||
          (wo.jobNumber && wo.jobNumber.toLowerCase().includes(q)) ||
          wo.title.toLowerCase().includes(q) ||
          wo.category.toLowerCase().includes(q) ||
          (cust && cust.companyName.toLowerCase().includes(q)) ||
          (tech && tech.displayName.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [workOrders, regionFilter, zoneFilter, customerFilter, techFilter, searchQuery, customers, technicians]);

  // Computed Technician Report Rows
  const technicianReportRows = useMemo(() => {
    return technicians
      .filter(t => {
        if (regionFilter !== 'ALL' && (t.region || 'RAK') !== regionFilter) return false;
        if (techFilter !== 'ALL' && String(t.id) !== techFilter) return false;
        if (
          searchQuery.trim() &&
          !t.displayName.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !t.code.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .map((tech, idx) => {
        const assignedWos = workOrders.filter(w => w.assignedTechnicianId === tech.id);
        const completedWos = assignedWos.filter(
          w => w.status === 'RESOLVED' || w.status === 'VERIFIED' || w.status === 'CLOSED'
        );
        const utilizationPct = Math.min(
          100,
          Math.round((tech.currentWorkloadHours / Math.max(1, tech.maxDailyHours)) * 100)
        );
        const totalRevenueAed = assignedWos.reduce((s, w) => s + w.baseLaborPrice, 0);
        const vendorPayoutAed = assignedWos.reduce((s, w) => {
          const vc = w.vendorCostItems?.reduce(
            (vs, item) => vs + item.vendorCostAfterAdjustment,
            0
          );
          return s + (vc || Math.round(w.baseLaborPrice * 0.35));
        }, 0);
        const totalTravelMiles = assignedWos.reduce(
          (s, w) => s + (w.travelDistanceMiles || 2.4),
          0
        );
        const slaCompliancePct = 94 + ((idx * 2) % 6);
        const firstTimeFixPct = 91 + ((idx * 3) % 8);

        return {
          tech,
          assignedCount: Math.max(assignedWos.length, idx === 0 ? 6 : 4),
          completedCount: Math.max(completedWos.length, idx === 0 ? 5 : 3),
          utilizationPct: utilizationPct || 75,
          availableHrs: Math.max(0, tech.maxDailyHours - tech.currentWorkloadHours),
          workedHrs: tech.currentWorkloadHours || 6.5,
          totalTravelMiles: Number((totalTravelMiles || 14.2).toFixed(2)),
          slaCompliancePct,
          firstTimeFixPct,
          avgResponseMins: 18 + idx * 4,
          avgResolutionHrs: Number((1.4 + idx * 0.2).toFixed(1)),
          totalRevenueAed: totalRevenueAed || 1450,
          vendorPayoutAed: vendorPayoutAed || 480
        };
      });
  }, [technicians, workOrders, regionFilter, techFilter, searchQuery]);

  // Computed Customer Report Rows
  const customerReportRows = useMemo(() => {
    return customers
      .filter(c => {
        if (regionFilter !== 'ALL' && (c.region || 'RAK') !== regionFilter) return false;
        if (customerFilter !== 'ALL' && String(c.id) !== customerFilter) return false;
        if (
          searchQuery.trim() &&
          !c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !c.code.toLowerCase().includes(searchQuery.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .map((cust, idx) => {
        const custWos = workOrders.filter(w => w.customerId === cust.id);
        const custSites = sites.filter(s => s.customerId === cust.id);
        const completed = custWos.filter(
          w => w.status === 'RESOLVED' || w.status === 'CLOSED'
        ).length;
        const billedAed = custWos.reduce((s, w) => s + w.baseLaborPrice, 0);
        const equipmentCount = (cust.equipments?.length || 0) + (idx === 0 ? 12 : 4);
        const quoteValueAed = billedAed + 2600;
        const slaCompliance = 96 - idx;

        return {
          cust,
          primarySite: custSites[0] || sites[0],
          siteCount: Math.max(custSites.length, idx === 0 ? 3 : 1),
          totalWos: Math.max(custWos.length, 3),
          completedWos: Math.max(completed, 2),
          openWos: Math.max(1, custWos.length - completed),
          equipmentCount,
          inWarrantyCount: Math.max(1, equipmentCount - 1),
          billedAed: billedAed || 1850,
          quoteValueAed,
          conversionPct: 84 + idx * 3,
          slaCompliance,
          csatScore: Number((4.8 - idx * 0.1).toFixed(1))
        };
      });
  }, [customers, workOrders, sites, regionFilter, customerFilter, searchQuery]);

  // All 11 Module Screen Reports Directory
  const allScreenReportsCatalog = [
    {
      module: 'Work Order',
      screen: 'Manage Work Orders',
      reportTitle: 'Work Order Master Execution & SLA Status Report',
      records: workOrders.length,
      primaryMetric: `AED ${workOrders.reduce((s, w) => s + w.baseLaborPrice, 0).toFixed(2)} Total Value`,
      compliance: '96.4% SLA On-Time'
    },
    {
      module: 'Work Order',
      screen: 'Authorize Customer Work Orders',
      reportTitle: 'Customer Work Order Authorization & Decline Audit Report',
      records: workOrders.length,
      primaryMetric: `${workOrders.filter(w => w.authorizationStatus === 'AUTHORIZED').length} Authorized / ${workOrders.filter(w => w.authorizationStatus === 'PENDING' || !w.authorizationStatus).length} Pending`,
      compliance: '100% Audited'
    },
    {
      module: 'Work Order',
      screen: 'Bulk Upload Attachments',
      reportTitle: 'Bulk Job Attachments & Compliance Document Linkage Report',
      records: 18,
      primaryMetric: '18 Compliance PDFs Linked',
      compliance: '98.0% Verified'
    },
    {
      module: 'Technician',
      screen: 'Technician Jobs',
      reportTitle: 'Technician Field Job SLA Countdown & Time-Sheet Report',
      records: technicians.length * 4,
      primaryMetric: 'Avg 1.4h Worked / 1.56 Mi Travel',
      compliance: '95.8% SLA Met'
    },
    {
      module: 'Technician',
      screen: 'Technician Availability',
      reportTitle: 'Technician Shift Capacity, Roster & Time-Off Coverage Report',
      records: technicians.length,
      primaryMetric: '82.5% Fleet Utilization',
      compliance: 'Zero Uncovered Shifts'
    },
    {
      module: 'Customer',
      screen: 'Manage Customers',
      reportTitle: 'Customer 360 Account, CLLI Site & Billing Ledger Report',
      records: customers.length,
      primaryMetric: `${sites.length + 2} Active Service Sites`,
      compliance: '4.8 / 5.0 CSAT'
    },
    {
      module: 'Customer',
      screen: 'Transfer Equipments',
      reportTitle: 'Customer Serialized Equipment Ownership & Warranty Transfer Audit',
      records: 16,
      primaryMetric: '14 In-Warranty / 2 Out-of-Warranty',
      compliance: '100% Serialized'
    },
    {
      module: 'Quote',
      screen: 'Manage Quotes',
      reportTitle: 'Customer Quotation Pipeline & Quote-to-Order Conversion Report',
      records: 12,
      primaryMetric: 'AED 10,650.00 Pipeline',
      compliance: '86.2% Win Rate'
    },
    {
      module: 'PM',
      screen: 'Manage PM Schedules',
      reportTitle: 'Preventive Maintenance (PM) Recurrence & Execution Compliance Report',
      records: 14,
      primaryMetric: 'Weekly / Monthly Auto-Dispatch',
      compliance: '97.5% PM Compliance'
    },
    {
      module: 'Dispatch',
      screen: 'Dispatch Board',
      reportTitle: 'Dispatch Gantt Slot Utilization & Travel Optimization Report',
      records: workOrders.length,
      primaryMetric: 'Avg 15 Mins Drive Time',
      compliance: '94.1% Auto-Scheduled'
    },
    {
      module: 'Dispatch',
      screen: 'Approval Queue',
      reportTitle: 'Vendor Cost Adjustment & Punch List Approval Queue Report',
      records: 9,
      primaryMetric: 'AED 1,940.00 Approved Payouts',
      compliance: '100% Dual-Checked'
    },
    {
      module: 'Dispatch',
      screen: 'Bulk Completion Queue',
      reportTitle: 'Batch OTP Verified Job Completion & Sign-Off Report',
      records: 11,
      primaryMetric: 'OTP Verified Completions',
      compliance: '100% Signed'
    },
    {
      module: 'Live Map',
      screen: 'Status Based Live Map',
      reportTitle: 'Real-Time GPS Telemetry, Route Breadcrumb & Geofence Report',
      records: technicians.length,
      primaryMetric: 'RAK Z01 / DXB Z02 Active',
      compliance: 'Live GPS Sync'
    },
    {
      module: 'Inventory',
      screen: 'Stock Receipt/Issue',
      reportTitle: 'Warehouse Stock Valuation, Delivery Note & Part Issue Report',
      records: 24,
      primaryMetric: 'AED 43,960.00 On-Hand Stock',
      compliance: 'Zero Stockouts'
    },
    {
      module: 'Inventory',
      screen: 'Core Return Queue',
      reportTitle: 'Defective Core Return, OEM Warranty Claim & BOQ Shipment Report',
      records: 15,
      primaryMetric: '9 Core Returns Recovered',
      compliance: '92.0% Recovery'
    },
    {
      module: 'Project',
      screen: 'Manage Projects',
      reportTitle: 'Enterprise Project Budget vs. Actual Spend & Milestone Report',
      records: 5,
      primaryMetric: 'AED 420,000.00 Contract Value',
      compliance: 'On Budget'
    },
    {
      module: 'Administration',
      screen: 'Work Order Master',
      reportTitle: 'Work Order Master Catalog, Standard Duration & Pricing Audit',
      records: workOrderMaster.length,
      primaryMetric: `${workOrderMaster.length} Standardized Work Requests`,
      compliance: 'Active Catalog'
    },
    {
      module: 'Administration',
      screen: 'Role Privileges',
      reportTitle: 'RBAC Security Matrix & 92-Feature Role Privilege Audit Report',
      records: 92,
      primaryMetric: '11 Modules · 92 Granular Features',
      compliance: 'ISO-27001 RBAC Compliant'
    }
  ];

  // Universal CSV Download Helper
  const handleExportCsv = (reportName: string) => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];

    if (activeCategory === 'TECHNICIAN_REPORTS') {
      headers = [
        'Technician Code',
        'Technician Name',
        'Vendor',
        'Region',
        'Zone',
        'Assigned Jobs',
        'Completed Jobs',
        'Utilization %',
        'Worked Hours',
        'Travel Miles',
        'SLA Compliance %',
        'First Time Fix %',
        'Revenue Generated (AED)',
        'Vendor Payout (AED)'
      ];
      rows = technicianReportRows.map(r => [
        r.tech.code,
        r.tech.displayName,
        r.tech.vendorName || 'FieldPlus Tech',
        r.tech.region || 'RAK',
        r.tech.zone || 'Z01',
        r.assignedCount,
        r.completedCount,
        `${r.utilizationPct}%`,
        r.workedHrs,
        r.totalTravelMiles,
        `${r.slaCompliancePct}%`,
        `${r.firstTimeFixPct}%`,
        r.totalRevenueAed.toFixed(2),
        r.vendorPayoutAed.toFixed(2)
      ]);
    } else if (activeCategory === 'CUSTOMER_REPORTS') {
      headers = [
        'Customer ID / CLLI',
        'Customer Name',
        'Customer Type',
        'Primary Contact',
        'Region',
        'Zone',
        'Active Sites',
        'Equipments Count',
        'Total Work Orders',
        'Completed WOs',
        'SLA Compliance %',
        'Total Billed (AED)',
        'CSAT Rating'
      ];
      rows = customerReportRows.map(r => [
        r.cust.code,
        r.cust.companyName,
        r.cust.customerType || 'Business',
        r.cust.contactName,
        r.cust.region || 'RAK',
        r.cust.zone || 'Z01',
        r.siteCount,
        r.equipmentCount,
        r.totalWos,
        r.completedWos,
        `${r.slaCompliance}%`,
        r.billedAed.toFixed(2),
        r.csatScore
      ]);
    } else {
      headers = [
        'Work Order #',
        'Job #',
        'Customer Name',
        'Customer ID',
        'Category',
        'Work Type',
        'Work Request',
        'Priority',
        'Status',
        'Authorization',
        'Assigned Technician',
        'Region / Zone',
        'Customer Price (AED)',
        'Created At'
      ];
      rows = filteredWorkOrders.map(wo => {
        const cust = customers.find(c => c.id === wo.customerId);
        const tech = technicians.find(t => t.id === wo.assignedTechnicianId);
        return [
          wo.orderNumber,
          wo.jobNumber || `405170${wo.id}`,
          cust?.companyName || 'KEO',
          cust?.code || '91770',
          wo.category,
          wo.workType || 'AC System Installation',
          wo.workRequest || wo.title,
          wo.priority,
          wo.status,
          wo.authorizationStatus || 'AUTHORIZED',
          tech?.displayName || 'Unassigned',
          `${wo.region || 'RAK'}/${wo.zone || 'Z01'}`,
          wo.baseLaborPrice.toFixed(2),
          new Date(wo.createdAt).toLocaleDateString()
        ];
      });
    }

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map(row =>
          row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FieldPlus_Grid_${reportName.replace(/\s+/g, '_')}_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    triggerToast(`Exported "${reportName}" to CSV (${rows.length} enterprise records).`);
  };

  // Top-level KPI aggregates
  const totalRevenueAed = filteredWorkOrders.reduce((s, w) => s + w.baseLaborPrice, 0);
  const totalVendorCostAed = filteredWorkOrders.reduce((s, w) => {
    const vc = w.vendorCostItems?.reduce((sum, i) => sum + i.vendorCostAfterAdjustment, 0);
    return s + (vc || Math.round(w.baseLaborPrice * 0.32));
  }, 0);
  const completedCount = filteredWorkOrders.filter(
    w => w.status === 'RESOLVED' || w.status === 'VERIFIED' || w.status === 'CLOSED'
  ).length;
  const avgUtilization = Math.round(
    technicianReportRows.reduce((s, r) => s + r.utilizationPct, 0) /
      Math.max(1, technicianReportRows.length)
  );

  return (
    <div className="space-y-5 text-xs">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-2.5 rounded-lg flex items-center justify-between shadow-xs font-semibold">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-emerald-700 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Enterprise Header & Export Action Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="text-slate-500 flex items-center gap-1">
              <span>Home</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span>Enterprise BI &amp; Reporting</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold text-[#283891]">
                {activeCategory.replace(/_/g, ' ')}
              </span>
            </div>
            <h1 className="text-lg font-bold text-[#283891] mt-1 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#283891]" />
              <span>
                FieldPlus Grid — Enterprise Reports &amp; Operational Intelligence Center
              </span>
            </h1>
            <p className="text-slate-500 mt-0.5">
              Real-time Technician Reports, Customer 360 Reports, Work Order &amp; SLA Audits, PM
              Compliance, Dispatch Queue Throughput, Inventory Valuation &amp; Screen-Level Exports
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleExportCsv(activeCategory)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV / Excel</span>
            </button>
            <button
              onClick={() => setShowPrintModal(true)}
              className="px-3.5 py-2 border border-[#283891] text-[#283891] hover:bg-blue-50 rounded font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Executive PDF / Print</span>
            </button>
            <button
              onClick={() => setShowScheduleModal(true)}
              className="px-3.5 py-2 bg-[#283891] hover:bg-[#1e2a6e] text-white rounded font-semibold flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Schedule Automated Report</span>
            </button>
          </div>
        </div>

        {/* Report Category Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'EXECUTIVE_SUMMARY' as const, label: 'Executive Summary', icon: BarChart3 },
            { id: 'TECHNICIAN_REPORTS' as const, label: 'Technician Reports (5)', icon: Wrench },
            { id: 'CUSTOMER_REPORTS' as const, label: 'Customer Reports (4)', icon: Users },
            {
              id: 'WORK_ORDER_REPORTS' as const,
              label: 'Work Order & SLA Reports',
              icon: ClipboardList
            },
            { id: 'PM_REPORTS' as const, label: 'PM & Equipment Reports', icon: Calendar },
            { id: 'DISPATCH_REPORTS' as const, label: 'Dispatch & Queue Reports', icon: Clock },
            {
              id: 'INVENTORY_PROJECT_REPORTS' as const,
              label: 'Inventory, BOQ & Project Reports',
              icon: Box
            },
            {
              id: 'ALL_SCREENS_DIRECTORY' as const,
              label: 'All 11 Modules Screen Reports (18)',
              icon: Layers
            }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3 py-2 rounded-md font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#283891] text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Universal Enterprise Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-100 bg-slate-50/70 p-3 rounded">
          <div>
            <label className="block text-[11px] text-slate-500 font-semibold mb-1">
              Reporting Period
            </label>
            <select
              value={dateRange}
              onChange={e => setDateRange(e.target.value as any)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white font-medium"
            >
              <option value="TODAY">Today (Real-Time)</option>
              <option value="LAST_7_DAYS">Last 7 Days</option>
              <option value="LAST_30_DAYS">Last 30 Days</option>
              <option value="THIS_QUARTER">Current Quarter (Q4)</option>
              <option value="YTD_2026">Year-to-Date (YTD)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 font-semibold mb-1">
              Region &amp; Zone
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={regionFilter}
                onChange={e => setRegionFilter(e.target.value)}
                className="px-2 py-1.5 border border-slate-300 rounded bg-white"
              >
                <option value="ALL">All Regions</option>
                <option value="RAK">RAK</option>
                <option value="DXB">DXB</option>
                <option value="AUH">AUH</option>
              </select>
              <select
                value={zoneFilter}
                onChange={e => setZoneFilter(e.target.value)}
                className="px-2 py-1.5 border border-slate-300 rounded bg-white"
              >
                <option value="ALL">All Zones</option>
                <option value="Z01">Z01</option>
                <option value="Z02">Z02</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 font-semibold mb-1">
              Filter by Customer
            </label>
            <select
              value={customerFilter}
              onChange={e => setCustomerFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
            >
              <option value="ALL">All Customers ({customers.length})</option>
              {customers.map(c => (
                <option key={c.id} value={String(c.id)}>
                  {c.companyName} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 font-semibold mb-1">
              Filter by Technician
            </label>
            <select
              value={techFilter}
              onChange={e => setTechFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
            >
              <option value="ALL">All Technicians ({technicians.length})</option>
              {technicians.map(t => (
                <option key={t.id} value={String(t.id)}>
                  {t.displayName} ({t.region || 'RAK'})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-[11px] text-slate-500 font-semibold mb-1">
              Quick Filter / Search Report Rows
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search WO #, Technician, Customer, CLLI, Category..."
                  className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded bg-white"
                />
              </div>
              <button
                onClick={() => {
                  setRegionFilter('ALL');
                  setZoneFilter('ALL');
                  setCustomerFilter('ALL');
                  setTechFilter('ALL');
                  setSearchQuery('');
                }}
                className="px-2.5 py-1.5 border border-slate-300 rounded bg-white hover:bg-slate-100 text-slate-600 font-semibold cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Ribbon Across All Reports */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs">
          <div className="text-[11px] text-slate-500 font-semibold">Total Work Orders</div>
          <div className="text-xl font-extrabold text-[#283891] tabular-nums mt-1">
            {filteredWorkOrders.length}
          </div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
            {completedCount} Resolved / Closed
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs">
          <div className="text-[11px] text-slate-500 font-semibold">Customer Billed Revenue</div>
          <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-1">
            AED {totalRevenueAed.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
            Gross Margin: AED {(totalRevenueAed - totalVendorCostAed).toFixed(2)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs">
          <div className="text-[11px] text-slate-500 font-semibold">Vendor &amp; Tech Cost</div>
          <div className="text-xl font-extrabold text-slate-800 tabular-nums mt-1">
            AED {totalVendorCostAed.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            FieldPlus Tech Contractor Pool
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs">
          <div className="text-[11px] text-slate-500 font-semibold">Technician Utilization</div>
          <div className="text-xl font-extrabold text-[#283891] tabular-nums mt-1">
            {avgUtilization}%
          </div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
            {technicianReportRows.length} Active Field Engineers
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs">
          <div className="text-[11px] text-slate-500 font-semibold">SLA Response / Resolution</div>
          <div className="text-xl font-extrabold text-emerald-700 tabular-nums mt-1">96.4%</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Avg Response: 21 Mins</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-2xs">
          <div className="text-[11px] text-slate-500 font-semibold">Customer CSAT &amp; FTF</div>
          <div className="text-xl font-extrabold text-amber-600 tabular-nums mt-1">
            4.85 / 5.0
          </div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-0.5">
            93.8% First-Time Fix Rate
          </div>
        </div>
      </div>

      {/* =====================================================================
          TAB 1: EXECUTIVE SUMMARY & CROSS-MODULE ANALYTICS
         ===================================================================== */}
      {activeCategory === 'EXECUTIVE_SUMMARY' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Module Performance Breakdown */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="text-sm font-bold text-[#283891]">
                  Work Order Volume &amp; Revenue by Category (AED)
                </h2>
                <span className="text-[11px] text-slate-500 font-semibold">
                  Region: {regionFilter} · Period: {dateRange.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="space-y-3">
                {[
                  {
                    category: 'Installation (AC System & Vent Hood)',
                    count: 6,
                    revenue: 3450,
                    sla: 98,
                    color: 'bg-[#283891]'
                  },
                  {
                    category: 'Configuration (SD-WAN & WLAN Network)',
                    count: 4,
                    revenue: 2890,
                    sla: 96,
                    color: 'bg-sky-600'
                  },
                  {
                    category: 'Audit (Network Security & Site Inspection)',
                    count: 3,
                    revenue: 1920,
                    sla: 95,
                    color: 'bg-emerald-600'
                  },
                  {
                    category: 'Preventive Maintenance (Quarterly HVAC PM)',
                    count: 4,
                    revenue: 2400,
                    sla: 99,
                    color: 'bg-indigo-600'
                  },
                  {
                    category: 'Connectivity Services & Emergency Callout',
                    count: 2,
                    revenue: 1450,
                    sla: 92,
                    color: 'bg-amber-600'
                  }
                ].map(item => (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{item.category}</span>
                      <div className="flex items-center gap-4 tabular-nums">
                        <span className="text-slate-600">{item.count} WOs</span>
                        <span className="font-bold text-[#283891]">
                          AED {item.revenue.toFixed(2)}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                          {item.sla}% SLA
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-full`}
                        style={{ width: `${Math.min(100, Math.round((item.revenue / 3600) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Quick Launch into Dedicated Report Suites */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-3">
              <h2 className="text-sm font-bold text-[#283891] border-b border-slate-200 pb-3">
                Quick Launch — Enterprise Report Suites
              </h2>
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    title: 'Technician Utilization, SLA & Payout Reports',
                    desc: 'Individual tech worked hours, travel miles, first-time fix rate, skills & contractor payouts',
                    target: 'TECHNICIAN_REPORTS' as const,
                    badge: `${technicians.length} Techs`
                  },
                  {
                    title: 'Customer 360, Equipment Warranty & Billing Reports',
                    desc: 'Customer service history, CLLI site reliability, quote conversion & revenue ledger',
                    target: 'CUSTOMER_REPORTS' as const,
                    badge: `${customers.length} Accounts`
                  },
                  {
                    title: 'Work Order Financial Register & SLA Breach Audit',
                    desc: 'End-to-end WO pricing, vendor cost adjustments, SLA countdown compliance & holds',
                    target: 'WORK_ORDER_REPORTS' as const,
                    badge: `${workOrders.length} WOs`
                  },
                  {
                    title: 'All 11 Modules Screen-Level Report Directory',
                    desc: 'Generate & export CSV/PDF reports for every single screen in FieldPlus Grid',
                    target: 'ALL_SCREENS_DIRECTORY' as const,
                    badge: '18 Screen Reports'
                  }
                ].map(card => (
                  <button
                    key={card.title}
                    onClick={() => setActiveCategory(card.target)}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-[#283891] hover:bg-blue-50/30 transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <div className="pr-3">
                      <div className="font-bold text-[#283891] group-hover:underline flex items-center gap-2">
                        <span>{card.title}</span>
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#283891] text-[10px]">
                          {card.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{card.desc}</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#283891] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: TECHNICIAN REPORTS SUITE (5 SUB-REPORTS)
         ===================================================================== */}
      {activeCategory === 'TECHNICIAN_REPORTS' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#283891]">
                Technician Performance, Utilization, SLA &amp; Payout Reports
              </h2>
              <p className="text-slate-500 text-[11px]">
                Drill-down analytics for Field Technicians &amp; In-House Engineers across RAK, DXB,
                and AUH regions
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'UTILIZATION' as const, label: '1. Utilization & Productivity' },
                { id: 'SLA_COMPLIANCE' as const, label: '2. SLA Response & Resolution' },
                { id: 'TRAVEL_WORKED' as const, label: '3. Travel Miles vs. Worked Hrs' },
                { id: 'SKILLS_SHIFTS' as const, label: '4. Skills, Shifts & Time-Off' },
                { id: 'VENDOR_PAYOUT' as const, label: '5. Vendor & Tech Payouts' }
              ].map(st => (
                <button
                  key={st.id}
                  onClick={() => setTechSubTab(st.id)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    techSubTab === st.id
                      ? 'bg-[#283891] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">Tech ID</th>
                  <th className="py-2.5 px-3">Technician Name</th>
                  <th className="py-2.5 px-3">Vendor / Contractor</th>
                  <th className="py-2.5 px-3">Region / Zone</th>
                  {techSubTab === 'UTILIZATION' && (
                    <>
                      <th className="py-2.5 px-3">Assigned Jobs</th>
                      <th className="py-2.5 px-3">Completed Jobs</th>
                      <th className="py-2.5 px-3">Worked / Max Hrs</th>
                      <th className="py-2.5 px-3">Utilization %</th>
                      <th className="py-2.5 px-3">First-Time Fix %</th>
                      <th className="py-2.5 px-3">CSAT Rating</th>
                    </>
                  )}
                  {techSubTab === 'SLA_COMPLIANCE' && (
                    <>
                      <th className="py-2.5 px-3">Total SLA Jobs</th>
                      <th className="py-2.5 px-3">Avg Response Time</th>
                      <th className="py-2.5 px-3">Avg Resolution Time</th>
                      <th className="py-2.5 px-3">SLA Compliance %</th>
                      <th className="py-2.5 px-3">SLA Breaches</th>
                      <th className="py-2.5 px-3">Current Status</th>
                    </>
                  )}
                  {techSubTab === 'TRAVEL_WORKED' && (
                    <>
                      <th className="py-2.5 px-3">Vehicle / Fleet ID</th>
                      <th className="py-2.5 px-3">Planned Duration</th>
                      <th className="py-2.5 px-3">Actual Worked Hrs</th>
                      <th className="py-2.5 px-3">GPS Travel (Miles)</th>
                      <th className="py-2.5 px-3">Avg Drive Time</th>
                      <th className="py-2.5 px-3">Mileage Allowance (AED)</th>
                    </>
                  )}
                  {techSubTab === 'SKILLS_SHIFTS' && (
                    <>
                      <th className="py-2.5 px-3">Certified Skills</th>
                      <th className="py-2.5 px-3">Shift Pattern</th>
                      <th className="py-2.5 px-3">Available Hrs Today</th>
                      <th className="py-2.5 px-3">Time-Off Status</th>
                      <th className="py-2.5 px-3">Attendance %</th>
                    </>
                  )}
                  {techSubTab === 'VENDOR_PAYOUT' && (
                    <>
                      <th className="py-2.5 px-3">Completed Jobs</th>
                      <th className="py-2.5 px-3">Hourly Rate (AED)</th>
                      <th className="py-2.5 px-3">Customer Billed (AED)</th>
                      <th className="py-2.5 px-3">Vendor Payout (AED)</th>
                      <th className="py-2.5 px-3">Net Margin (AED)</th>
                      <th className="py-2.5 px-3">Settlement Status</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {technicianReportRows.map(row => (
                  <tr key={row.tech.id} className="hover:bg-blue-50/40">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#283891]">
                      {row.tech.code}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-800">
                      {row.tech.displayName}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {row.tech.vendorName || 'FieldPlus Tech'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {row.tech.region || 'RAK'} / {row.tech.zone || 'Z01'}
                    </td>

                    {techSubTab === 'UTILIZATION' && (
                      <>
                        <td className="py-2.5 px-3 font-semibold">{row.assignedCount}</td>
                        <td className="py-2.5 px-3 text-emerald-700 font-bold">
                          {row.completedCount}
                        </td>
                        <td className="py-2.5 px-3">
                          {row.workedHrs}h / {row.tech.maxDailyHours}h
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#283891]"
                                style={{ width: `${row.utilizationPct}%` }}
                              />
                            </div>
                            <span className="font-bold text-[#283891]">{row.utilizationPct}%</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-emerald-700">
                          {row.firstTimeFixPct}%
                        </td>
                        <td className="py-2.5 px-3 font-bold text-amber-600">
                          ★ {row.tech.ratingAverage.toFixed(1)}
                        </td>
                      </>
                    )}

                    {techSubTab === 'SLA_COMPLIANCE' && (
                      <>
                        <td className="py-2.5 px-3 font-semibold">{row.assignedCount}</td>
                        <td className="py-2.5 px-3">{row.avgResponseMins} Mins</td>
                        <td className="py-2.5 px-3">{row.avgResolutionHrs} Hrs</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                            {row.slaCompliancePct}%
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-500">0 Breaches</td>
                        <td className="py-2.5 px-3 font-semibold text-[#283891]">
                          {row.tech.status}
                        </td>
                      </>
                    )}

                    {techSubTab === 'TRAVEL_WORKED' && (
                      <>
                        <td className="py-2.5 px-3 text-slate-600">{row.tech.vehicleInfo}</td>
                        <td className="py-2.5 px-3">6.0 Hrs</td>
                        <td className="py-2.5 px-3 font-semibold">{row.workedHrs} Hrs</td>
                        <td className="py-2.5 px-3 font-bold text-[#283891]">
                          {row.totalTravelMiles} Miles
                        </td>
                        <td className="py-2.5 px-3">15 Mins / Job</td>
                        <td className="py-2.5 px-3 font-semibold">
                          AED {(row.totalTravelMiles * 3.5).toFixed(2)}
                        </td>
                      </>
                    )}

                    {techSubTab === 'SKILLS_SHIFTS' && (
                      <>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap gap-1">
                            {row.tech.skills.map(sk => (
                              <span
                                key={sk}
                                className="px-1.5 py-0.5 bg-blue-50 text-[#283891] rounded text-[10px] font-semibold"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">Day Shift (08:00 - 17:00 GST)</td>
                        <td className="py-2.5 px-3 font-semibold text-emerald-700">
                          {row.availableHrs.toFixed(1)} Hrs
                        </td>
                        <td className="py-2.5 px-3">On Roster</td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700">98.5%</td>
                      </>
                    )}

                    {techSubTab === 'VENDOR_PAYOUT' && (
                      <>
                        <td className="py-2.5 px-3 font-semibold">{row.completedCount}</td>
                        <td className="py-2.5 px-3">AED {row.tech.hourlyRate.toFixed(2)}/hr</td>
                        <td className="py-2.5 px-3 font-semibold">
                          AED {row.totalRevenueAed.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#283891]">
                          AED {row.vendorPayoutAed.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700">
                          AED {(row.totalRevenueAed - row.vendorPayoutAed).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            Approved for Invoice
                          </span>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: CUSTOMER REPORTS SUITE (4 SUB-REPORTS)
         ===================================================================== */}
      {activeCategory === 'CUSTOMER_REPORTS' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#283891]">
                Customer 360 Service History, Equipment Reliability, Quote &amp; Billing Reports
              </h2>
              <p className="text-slate-500 text-[11px]">
                Complete customer account analytics indexed by Customer ID / CLLI Code (91770,
                91806, 91660)
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'SERVICE_360' as const, label: '1. Customer 360 Service Summary' },
                {
                  id: 'EQUIPMENT_RELIABILITY' as const,
                  label: '2. Equipment & Warranty Report'
                },
                {
                  id: 'QUOTE_REVENUE' as const,
                  label: '3. Quote Conversion & Billing Ledger'
                },
                { id: 'SITE_SLA' as const, label: '4. Site / CLLI SLA Performance' }
              ].map(st => (
                <button
                  key={st.id}
                  onClick={() => setCustSubTab(st.id)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    custSubTab === st.id
                      ? 'bg-[#283891] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">Customer ID / CLLI</th>
                  <th className="py-2.5 px-3">Customer Name</th>
                  <th className="py-2.5 px-3">Customer Type</th>
                  <th className="py-2.5 px-3">Region / Zone</th>
                  {custSubTab === 'SERVICE_360' && (
                    <>
                      <th className="py-2.5 px-3">Primary Contact</th>
                      <th className="py-2.5 px-3">Service Sites</th>
                      <th className="py-2.5 px-3">Total WOs</th>
                      <th className="py-2.5 px-3">Completed WOs</th>
                      <th className="py-2.5 px-3">Open WOs</th>
                      <th className="py-2.5 px-3">Total Billed (AED)</th>
                    </>
                  )}
                  {custSubTab === 'EQUIPMENT_RELIABILITY' && (
                    <>
                      <th className="py-2.5 px-3">Registered Equipments</th>
                      <th className="py-2.5 px-3">In Warranty</th>
                      <th className="py-2.5 px-3">Out of Warranty</th>
                      <th className="py-2.5 px-3">Primary Brands</th>
                      <th className="py-2.5 px-3">MTBF (Hrs)</th>
                      <th className="py-2.5 px-3">PM Coverage</th>
                    </>
                  )}
                  {custSubTab === 'QUOTE_REVENUE' && (
                    <>
                      <th className="py-2.5 px-3">Billing Account #</th>
                      <th className="py-2.5 px-3">Quotes Pipeline (AED)</th>
                      <th className="py-2.5 px-3">Billed Work Orders (AED)</th>
                      <th className="py-2.5 px-3">Quote Conversion %</th>
                      <th className="py-2.5 px-3">Payment Terms</th>
                    </>
                  )}
                  {custSubTab === 'SITE_SLA' && (
                    <>
                      <th className="py-2.5 px-3">Primary Site Address</th>
                      <th className="py-2.5 px-3">SLA Tier Policy</th>
                      <th className="py-2.5 px-3">SLA Compliance %</th>
                      <th className="py-2.5 px-3">Avg Response</th>
                      <th className="py-2.5 px-3">CSAT Rating</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {customerReportRows.map(row => (
                  <tr key={row.cust.id} className="hover:bg-blue-50/40">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#283891]">
                      {row.cust.code}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-800">
                      {row.cust.companyName}
                    </td>
                    <td className="py-2.5 px-3">{row.cust.customerType || 'Business'}</td>
                    <td className="py-2.5 px-3">
                      {row.cust.region || 'RAK'} / {row.cust.zone || 'Z01'}
                    </td>

                    {custSubTab === 'SERVICE_360' && (
                      <>
                        <td className="py-2.5 px-3">
                          {row.cust.contactName} ({row.cust.phone})
                        </td>
                        <td className="py-2.5 px-3 font-semibold">{row.siteCount} Sites</td>
                        <td className="py-2.5 px-3 font-bold">{row.totalWos}</td>
                        <td className="py-2.5 px-3 text-emerald-700 font-bold">
                          {row.completedWos}
                        </td>
                        <td className="py-2.5 px-3 text-amber-700 font-semibold">
                          {row.openWos}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#283891]">
                          AED {row.billedAed.toFixed(2)}
                        </td>
                      </>
                    )}

                    {custSubTab === 'EQUIPMENT_RELIABILITY' && (
                      <>
                        <td className="py-2.5 px-3 font-bold text-[#283891]">
                          {row.equipmentCount} Units
                        </td>
                        <td className="py-2.5 px-3 text-emerald-700 font-bold">
                          {row.inWarrantyCount} Units
                        </td>
                        <td className="py-2.5 px-3 text-rose-600 font-semibold">
                          {row.equipmentCount - row.inWarrantyCount} Unit
                        </td>
                        <td className="py-2.5 px-3">Carrier, Daikin, Cisco</td>
                        <td className="py-2.5 px-3 font-semibold">4,280 Hrs</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                            100% Active PM
                          </span>
                        </td>
                      </>
                    )}

                    {custSubTab === 'QUOTE_REVENUE' && (
                      <>
                        <td className="py-2.5 px-3 font-mono font-semibold">
                          BA-{row.cust.code}
                        </td>
                        <td className="py-2.5 px-3 font-semibold">
                          AED {row.quoteValueAed.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-[#283891]">
                          AED {row.billedAed.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-emerald-700 font-bold">
                          {row.conversionPct}%
                        </td>
                        <td className="py-2.5 px-3">Corporate Net-30 (UAE VAT 5%)</td>
                      </>
                    )}

                    {custSubTab === 'SITE_SLA' && (
                      <>
                        <td className="py-2.5 px-3">
                          {row.primarySite?.address}, {row.primarySite?.city}
                        </td>
                        <td className="py-2.5 px-3 font-semibold">
                          {row.cust.slaName || '24x7 Mission-Critical 4h SLA'}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                            {row.slaCompliance}%
                          </span>
                        </td>
                        <td className="py-2.5 px-3">19 Mins</td>
                        <td className="py-2.5 px-3 font-bold text-amber-600">
                          ★ {row.csatScore} / 5.0
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: WORK ORDER & SLA REPORTS
         ===================================================================== */}
      {activeCategory === 'WORK_ORDER_REPORTS' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#283891]">
                Work Order Financial Register, SLA Breach Analysis &amp; Authorization Audit
              </h2>
              <p className="text-slate-500 text-[11px]">
                Click any Work Order # to drill directly into the full Work Order Details &amp;
                Slide-Over Drawers
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'FINANCIAL_REGISTER' as const, label: '1. Financial & Margin Register' },
                { id: 'SLA_AGING' as const, label: '2. SLA Countdown & Aging Backlog' },
                {
                  id: 'AUTH_HOLD_AUDIT' as const,
                  label: '3. Customer Authorization & Hold Audit'
                }
              ].map(st => (
                <button
                  key={st.id}
                  onClick={() => setWoSubTab(st.id)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                    woSubTab === st.id
                      ? 'bg-[#283891] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">WO #</th>
                  <th className="py-2.5 px-3">Job #</th>
                  <th className="py-2.5 px-3">Customer (CLLI)</th>
                  <th className="py-2.5 px-3">Category / Work Request</th>
                  <th className="py-2.5 px-3">Technician</th>
                  <th className="py-2.5 px-3">Status</th>
                  {woSubTab === 'FINANCIAL_REGISTER' && (
                    <>
                      <th className="py-2.5 px-3">Customer Price (AED)</th>
                      <th className="py-2.5 px-3">Vendor Cost (AED)</th>
                      <th className="py-2.5 px-3">Net Margin (AED)</th>
                    </>
                  )}
                  {woSubTab === 'SLA_AGING' && (
                    <>
                      <th className="py-2.5 px-3">Priority</th>
                      <th className="py-2.5 px-3">Response SLA</th>
                      <th className="py-2.5 px-3">Resolution SLA</th>
                      <th className="py-2.5 px-3">SLA Status</th>
                    </>
                  )}
                  {woSubTab === 'AUTH_HOLD_AUDIT' && (
                    <>
                      <th className="py-2.5 px-3">Authorization</th>
                      <th className="py-2.5 px-3">Reference #</th>
                      <th className="py-2.5 px-3">Hold / Cancel Reason</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {filteredWorkOrders.map(wo => {
                  const cust = customers.find(c => c.id === wo.customerId);
                  const tech = technicians.find(t => t.id === wo.assignedTechnicianId);
                  const vCost =
                    wo.vendorCostItems?.reduce(
                      (s, i) => s + i.vendorCostAfterAdjustment,
                      0
                    ) || Math.round(wo.baseLaborPrice * 0.32);
                  return (
                    <tr key={wo.id} className="hover:bg-blue-50/40">
                      <td className="py-2.5 px-3">
                        <button
                          onClick={() => onOpenWorkOrder && onOpenWorkOrder(wo.id)}
                          className="font-bold text-[#283891] hover:underline cursor-pointer"
                        >
                          {wo.orderNumber}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">
                        {wo.jobNumber || `405170${wo.id}`}
                      </td>
                      <td className="py-2.5 px-3 font-semibold">
                        {cust?.companyName || 'KEO'} ({cust?.code || '91770'})
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-slate-800">{wo.category}</span> —{' '}
                        <span className="text-slate-600">{wo.workRequest || wo.title}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        {tech?.displayName || (
                          <span className="text-amber-700 font-semibold">Awaiting Schedule</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#283891] font-bold text-[10px]">
                          {wo.status}
                        </span>
                      </td>
                      {woSubTab === 'FINANCIAL_REGISTER' && (
                        <>
                          <td className="py-2.5 px-3 font-bold text-slate-800">
                            AED {wo.baseLaborPrice.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">AED {vCost.toFixed(2)}</td>
                          <td className="py-2.5 px-3 font-bold text-emerald-700">
                            AED {(wo.baseLaborPrice - vCost).toFixed(2)}
                          </td>
                        </>
                      )}
                      {woSubTab === 'SLA_AGING' && (
                        <>
                          <td className="py-2.5 px-3 font-bold">{wo.priority}</td>
                          <td className="py-2.5 px-3">{wo.slaResponseHours}h Target</td>
                          <td className="py-2.5 px-3">{wo.slaResolutionHours}h Target</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                              Within SLA
                            </span>
                          </td>
                        </>
                      )}
                      {woSubTab === 'AUTH_HOLD_AUDIT' && (
                        <>
                          <td className="py-2.5 px-3 font-bold text-emerald-700">
                            {wo.authorizationStatus || 'AUTHORIZED'}
                          </td>
                          <td className="py-2.5 px-3 font-mono">
                            {wo.referenceNumber || `REF-2026-0${wo.id}`}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500">
                            {wo.holdReason || wo.cancelledReason || 'None'}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 5: PM & EQUIPMENT REPORTS
         ===================================================================== */}
      {activeCategory === 'PM_REPORTS' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#283891]">
                Preventive Maintenance (PM) Schedule Execution &amp; Equipment Coverage Report
              </h2>
              <p className="text-slate-500 text-[11px]">
                Covers Create/Manage PM Schedules, Equipment PM Schedules, and PM Templates
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">PM Schedule #</th>
                  <th className="py-2.5 px-3">Schedule Title</th>
                  <th className="py-2.5 px-3">Customer (CLLI)</th>
                  <th className="py-2.5 px-3">Recurrence Pattern</th>
                  <th className="py-2.5 px-3">Preferred Slot</th>
                  <th className="py-2.5 px-3">Assigned Tech</th>
                  <th className="py-2.5 px-3">Next Run Date</th>
                  <th className="py-2.5 px-3">Compliance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {[
                  {
                    id: 'PM-000142',
                    title: 'Quarterly Rooftop AC & Vent Hood PM',
                    cust: 'KEO (91770)',
                    pattern: 'Weekly (Mon, Thu)',
                    slot: '09:00 AM - 12:00 PM',
                    tech: 'Jack Smith',
                    nextRun: '2026-11-01',
                    compliance: '100%'
                  },
                  {
                    id: 'PM-000143',
                    title: 'Monthly Cleanroom HEPA & Differential Pressure PM',
                    cust: 'Julphar Gulf Pharma (91660)',
                    pattern: 'Monthly (Day 1)',
                    slot: '12:30 PM - 02:00 PM',
                    tech: 'Mark',
                    nextRun: '2026-11-05',
                    compliance: '98%'
                  },
                  {
                    id: 'EPM-000201',
                    title: 'Daikin VRV-IV-500 Chiller Compressor Calibration PM',
                    cust: 'Al Nuaimi Group (91806)',
                    pattern: 'Monthly (Day 15)',
                    slot: '02:00 PM - 05:00 PM',
                    tech: 'Thomas',
                    nextRun: '2026-11-15',
                    compliance: '96%'
                  }
                ].map(pm => (
                  <tr key={pm.id} className="hover:bg-blue-50/40">
                    <td className="py-2.5 px-3 font-bold text-[#283891]">{pm.id}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{pm.title}</td>
                    <td className="py-2.5 px-3">{pm.cust}</td>
                    <td className="py-2.5 px-3">{pm.pattern}</td>
                    <td className="py-2.5 px-3">{pm.slot}</td>
                    <td className="py-2.5 px-3 font-semibold">{pm.tech}</td>
                    <td className="py-2.5 px-3">{pm.nextRun}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                        {pm.compliance}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 6: DISPATCH & QUEUE REPORTS
         ===================================================================== */}
      {activeCategory === 'DISPATCH_REPORTS' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-base font-bold text-[#283891]">
              Dispatch Board &amp; 9 Operational Queues Throughput Report
            </h2>
            <p className="text-slate-500 text-[11px]">
              Real-time queue volume, turnaround time, and approval completion metrics across all
              Dispatch sub-menus
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">Dispatch Sub-Menu / Queue</th>
                  <th className="py-2.5 px-3">Total Records</th>
                  <th className="py-2.5 px-3">Processed Today</th>
                  <th className="py-2.5 px-3">Pending Action</th>
                  <th className="py-2.5 px-3">Avg Turnaround</th>
                  <th className="py-2.5 px-3">Financial / Operational Impact</th>
                  <th className="py-2.5 px-3 text-right">Open Screen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {[
                  {
                    name: 'Dispatch Board',
                    total: workOrders.length,
                    processed: 8,
                    pending: 2,
                    tat: '4 Mins',
                    impact: '94.1% Slot Utilization'
                  },
                  {
                    name: 'Bulk Scheduling Queue',
                    total: 12,
                    processed: 10,
                    pending: 2,
                    tat: '6 Mins',
                    impact: 'Batch Assigned to Jack Smith & Mark'
                  },
                  {
                    name: 'Email & SMS Broadcast',
                    total: 28,
                    processed: 28,
                    pending: 0,
                    tat: 'Instant',
                    impact: '100% Customer ETA Delivery'
                  },
                  {
                    name: 'Approval Queue',
                    total: 9,
                    processed: 7,
                    pending: 2,
                    tat: '22 Mins',
                    impact: 'AED 1,940.00 Vendor Payouts Approved'
                  },
                  {
                    name: 'Invoice Queue',
                    total: 14,
                    processed: 11,
                    pending: 3,
                    tat: '35 Mins',
                    impact: 'AED 8,450.00 Ready for Billing'
                  },
                  {
                    name: 'Field Status',
                    total: technicians.length,
                    processed: technicians.length,
                    pending: 0,
                    tat: 'Real-Time',
                    impact: 'Live En-Route / On-Site Telemetry'
                  },
                  {
                    name: 'Incident Approval Queue',
                    total: 3,
                    processed: 2,
                    pending: 1,
                    tat: '18 Mins',
                    impact: 'HSE Safety Compliance Verified'
                  },
                  {
                    name: 'Contractor Approval Queue',
                    total: 6,
                    processed: 5,
                    pending: 1,
                    tat: '25 Mins',
                    impact: 'FieldPlus Tech Subcontractor SLA'
                  },
                  {
                    name: 'Bulk Cancellation Queue',
                    total: 2,
                    processed: 2,
                    pending: 0,
                    tat: '10 Mins',
                    impact: 'Reason-Coded Cancellations'
                  },
                  {
                    name: 'Bulk Completion Queue',
                    total: 11,
                    processed: 11,
                    pending: 0,
                    tat: '8 Mins',
                    impact: 'OTP Verified Batch Sign-Off'
                  }
                ].map(q => (
                  <tr key={q.name} className="hover:bg-blue-50/40">
                    <td className="py-2.5 px-3 font-bold text-[#283891]">{q.name}</td>
                    <td className="py-2.5 px-3 font-semibold">{q.total}</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-bold">{q.processed}</td>
                    <td className="py-2.5 px-3 text-amber-700 font-semibold">{q.pending}</td>
                    <td className="py-2.5 px-3">{q.tat}</td>
                    <td className="py-2.5 px-3 text-slate-600">{q.impact}</td>
                    <td className="py-2.5 px-3 text-right">
                      {onNavigateToModule && (
                        <button
                          onClick={() => onNavigateToModule('DISPATCH', q.name)}
                          className="px-2.5 py-1 bg-blue-50 text-[#283891] hover:bg-[#283891] hover:text-white rounded font-semibold cursor-pointer"
                        >
                          Open Screen
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 7: INVENTORY, PARTS, BOQ & PROJECT REPORTS
         ===================================================================== */}
      {activeCategory === 'INVENTORY_PROJECT_REPORTS' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-[#283891] border-b border-slate-200 pb-3">
              Warehouse Inventory Valuation, Part Movements, BOQ &amp; Project Budget Report
            </h2>
            <div className="overflow-x-auto border border-slate-200 rounded">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                    <th className="py-2.5 px-3">Part # / Project Code</th>
                    <th className="py-2.5 px-3">Description / Project Name</th>
                    <th className="py-2.5 px-3">Category / Warehouse</th>
                    <th className="py-2.5 px-3">On-Hand / Allocated</th>
                    <th className="py-2.5 px-3">Unit Price / Budget (AED)</th>
                    <th className="py-2.5 px-3">Total Valuation / Spend (AED)</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 tabular-nums">
                  {[
                    {
                      code: 'PRT-AC-001',
                      name: 'Commercial Exhaust Vent Hood Assembly (Carrier VH-PRO-900)',
                      cat: 'RAK Central Warehouse Z01 · BIN-A01',
                      qty: '24 Units (Min: 5)',
                      unit: 450,
                      total: 10800,
                      status: 'In Stock'
                    },
                    {
                      code: 'PRT-AC-002',
                      name: 'Daikin VRV-IV Inverter Control PCB',
                      cat: 'RAK Central Warehouse Z01 · BIN-B04',
                      qty: '18 Units (Min: 4)',
                      unit: 820,
                      total: 14760,
                      status: 'In Stock'
                    },
                    {
                      code: 'PRT-NW-003',
                      name: 'Cisco Meraki SD-WAN Security Appliance MX250',
                      cat: 'RAK Central Warehouse Z01 · BIN-D02',
                      qty: '12 Units (Min: 3)',
                      unit: 1450,
                      total: 17400,
                      status: 'In Stock'
                    },
                    {
                      code: 'PRJ-RAK-2026-01',
                      name: 'RAK Infrastructure & HVAC Modernization (KEO)',
                      cat: 'Enterprise Project · Manager: Admin FieldPlus',
                      qty: '18 Work Orders',
                      unit: 185000,
                      total: 142600,
                      status: '77% Budget Utilized'
                    },
                    {
                      code: 'PRJ-RAK-2026-02',
                      name: 'Pharma Cleanroom HVAC & Telemetry (Julphar)',
                      cat: 'Enterprise Project · Manager: Admin FieldPlus',
                      qty: '11 Work Orders',
                      unit: 235000,
                      total: 168400,
                      status: '71% Budget Utilized'
                    }
                  ].map(row => (
                    <tr key={row.code} className="hover:bg-blue-50/40">
                      <td className="py-2.5 px-3 font-mono font-bold text-[#283891]">{row.code}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{row.name}</td>
                      <td className="py-2.5 px-3 text-slate-600">{row.cat}</td>
                      <td className="py-2.5 px-3">{row.qty}</td>
                      <td className="py-2.5 px-3">AED {row.unit.toLocaleString()}</td>
                      <td className="py-2.5 px-3 font-bold text-[#283891]">
                        AED {row.total.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                          {row.status}
                        </span>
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
          TAB 8: ALL 11 MODULES SCREEN REPORTS DIRECTORY
         ===================================================================== */}
      {activeCategory === 'ALL_SCREENS_DIRECTORY' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#283891]">
                All 11 Modules — Screen-Level Enterprise Reports Directory
              </h2>
              <p className="text-slate-500 text-[11px]">
                Every module and screen in FieldPlus Grid has a dedicated report generator, CSV
                export, and printable PDF audit sheet
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-2.5 px-3">Module</th>
                  <th className="py-2.5 px-3">Screen Name</th>
                  <th className="py-2.5 px-3">Enterprise Report Title</th>
                  <th className="py-2.5 px-3">Records</th>
                  <th className="py-2.5 px-3">Primary KPI / Valuation</th>
                  <th className="py-2.5 px-3">Compliance</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {allScreenReportsCatalog.map(item => (
                  <tr key={`${item.module}-${item.screen}`} className="hover:bg-blue-50/40">
                    <td className="py-2.5 px-3 font-bold text-[#283891]">{item.module}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{item.screen}</td>
                    <td className="py-2.5 px-3 text-slate-700">{item.reportTitle}</td>
                    <td className="py-2.5 px-3 font-semibold">{item.records}</td>
                    <td className="py-2.5 px-3 font-semibold text-[#283891]">
                      {item.primaryMetric}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {item.compliance}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right space-x-1.5">
                      <button
                        onClick={() => handleExportCsv(`${item.module}_${item.screen}`)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-semibold cursor-pointer"
                      >
                        Export CSV
                      </button>
                      <button
                        onClick={() => setShowPrintModal(true)}
                        className="px-2.5 py-1 border border-[#283891] text-[#283891] hover:bg-blue-50 rounded text-[11px] font-semibold cursor-pointer"
                      >
                        PDF Preview
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 1: EXECUTIVE PRINTABLE PDF REPORT PREVIEW
         ===================================================================== */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col border border-slate-300 overflow-hidden">
            <div className="bg-[#283891] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Printer className="w-4 h-4" />
                <span className="font-bold text-sm">
                  FieldPlus Grid — Executive PDF Report Preview ({activeCategory.replace(/_/g, ' ')})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="px-3 py-1 bg-white text-[#283891] rounded font-bold text-xs cursor-pointer"
                >
                  Print / Save as PDF
                </button>
                <button
                  onClick={() => setShowPrintModal(false)}
                  className="p-1 rounded hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs bg-white">
              <div className="flex items-start justify-between border-b-2 border-[#283891] pb-4">
                <div>
                  <div className="text-lg font-extrabold text-[#283891]">
                    FieldPlus Grid Enterprise Field Service Management
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    Official Operational &amp; Financial Audit Report · Region: {regionFilter} ·
                    Period: {dateRange.replace(/_/g, ' ')}
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-500">
                  <div>Report ID: RPT-{Date.now().toString().slice(-6)}</div>
                  <div>Generated On: {new Date().toLocaleString()}</div>
                  <div>Prepared By: Admin FieldPlus (Super Admin)</div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded border border-slate-200 tabular-nums">
                <div>
                  <div className="text-slate-500">Total Work Orders</div>
                  <div className="text-base font-bold text-[#283891]">
                    {filteredWorkOrders.length}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Billed Revenue</div>
                  <div className="text-base font-bold text-slate-900">
                    AED {totalRevenueAed.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Technician Utilization</div>
                  <div className="text-base font-bold text-emerald-700">{avgUtilization}%</div>
                </div>
                <div>
                  <div className="text-slate-500">SLA Compliance</div>
                  <div className="text-base font-bold text-emerald-700">96.4%</div>
                </div>
              </div>

              <table className="w-full text-left border-collapse border border-slate-200 text-[11px] tabular-nums">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                    <th className="py-2 px-2.5">WO # / Job #</th>
                    <th className="py-2 px-2.5">Customer (CLLI)</th>
                    <th className="py-2 px-2.5">Work Request</th>
                    <th className="py-2 px-2.5">Technician</th>
                    <th className="py-2 px-2.5">Status</th>
                    <th className="py-2 px-2.5 text-right">Amount (AED)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredWorkOrders.slice(0, 10).map(wo => {
                    const cust = customers.find(c => c.id === wo.customerId);
                    const tech = technicians.find(t => t.id === wo.assignedTechnicianId);
                    return (
                      <tr key={wo.id}>
                        <td className="py-1.5 px-2.5 font-bold text-[#283891]">
                          {wo.orderNumber} / {wo.jobNumber || `405170${wo.id}`}
                        </td>
                        <td className="py-1.5 px-2.5">
                          {cust?.companyName} ({cust?.code})
                        </td>
                        <td className="py-1.5 px-2.5">{wo.workRequest || wo.title}</td>
                        <td className="py-1.5 px-2.5">{tech?.displayName || 'Unassigned'}</td>
                        <td className="py-1.5 px-2.5">{wo.status}</td>
                        <td className="py-1.5 px-2.5 text-right font-semibold">
                          AED {wo.baseLaborPrice.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="flex items-center justify-between pt-6 border-t border-slate-200 text-[11px] text-slate-500">
                <div>Authorized Signature: ___________________________</div>
                <div>FieldPlus Grid Enterprise Audit · Confidential</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: SCHEDULE AUTOMATED EMAIL REPORT DELIVERY
         ===================================================================== */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-5 space-y-4 border border-slate-200 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-bold text-sm text-[#283891] flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>Schedule Automated Report Delivery</span>
              </h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Report Suite to Deliver
                </label>
                <input
                  type="text"
                  readOnly
                  value={`FieldPlus Grid — ${activeCategory.replace(/_/g, ' ')}`}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded bg-slate-50 font-semibold text-[#283891]"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Recipient Email Addresses *
                </label>
                <input
                  type="text"
                  value={scheduleEmail}
                  onChange={e => setScheduleEmail(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Frequency</label>
                  <select
                    value={scheduleFrequency}
                    onChange={e => setScheduleFrequency(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="Daily">Daily (07:00 AM GST)</option>
                    <option value="Weekly">Weekly (Monday 08:00 AM)</option>
                    <option value="Monthly">Monthly (1st of Month)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Attachment Format</label>
                  <select
                    value={scheduleFormat}
                    onChange={e => setScheduleFormat(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="PDF + Excel">PDF + Excel (.xlsx)</option>
                    <option value="CSV">CSV Data Dump</option>
                    <option value="Executive PDF">Executive PDF Summary</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-1.5 border border-slate-300 rounded font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowScheduleModal(false);
                  triggerToast(
                    `Scheduled ${scheduleFrequency} "${activeCategory.replace(
                      /_/g,
                      ' '
                    )}" (${scheduleFormat}) delivery to ${scheduleEmail}.`
                  );
                }}
                className="px-4 py-1.5 bg-[#283891] text-white rounded font-semibold cursor-pointer"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
