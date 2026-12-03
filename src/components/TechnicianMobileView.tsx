import React, { useState, useRef, useEffect } from 'react';
import {
  Technician,
  WorkOrder,
  Customer,
  Site,
  WorkOrderStatus,
  ChecklistItem
} from '../types/fsm';
import {
  MapPin,
  PhoneCall,
  Navigation,
  CheckCircle2,
  Wifi,
  WifiOff,
  Star,
  AlertTriangle,
  RefreshCw,
  KeyRound,
  PauseCircle,
  XCircle,
  Play,
  UserCheck,
  QrCode,
  Package,
  Clock,
  ShieldCheck,
  Send,
  FileText,
  Calendar,
  Sliders,
  Briefcase
} from 'lucide-react';

interface TechnicianMobileViewProps {
  currentTech?: Technician;
  allTechnicians: Technician[];
  onSelectTechnician: (techId: number) => void;
  workOrders: WorkOrder[];
  customers: Customer[];
  sites: Site[];
  onUpdateWorkOrderStatus: (
    woId: number,
    newStatus: WorkOrderStatus,
    reason?: string,
    techId?: number
  ) => Promise<void>;
  onAssignToMe: (woId: number, techId: number) => Promise<void>;
  onSubmitChecklist: (
    woId: number,
    data: {
      checklist: ChecklistItem[];
      beforePhotos: string[];
      afterPhotos: string[];
      customerRating: number;
      customerSignatory: string;
    }
  ) => Promise<void>;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: 'chk-1',
    label: 'Verify Lockout/Tagout (LOTO) electrical isolation & PPE clearance',
    checked: true,
    required: true,
    category: 'SAFETY'
  },
  {
    id: 'chk-2',
    label: 'Inspect primary compressor manifold pressure & superheat curve',
    checked: true,
    required: true,
    category: 'DIAGNOSTICS'
  },
  {
    id: 'chk-3',
    label: 'Replace worn expansion valve & flush condensate trap line',
    checked: false,
    required: true,
    category: 'PROCEDURE'
  },
  {
    id: 'chk-4',
    label: 'Calibrate BACnet / Modbus telemetry gateway & verify 0 alarms',
    checked: false,
    required: true,
    category: 'VERIFICATION'
  }
];

export const TechnicianMobileView: React.FC<TechnicianMobileViewProps> = ({
  currentTech,
  allTechnicians,
  onSelectTechnician,
  workOrders,
  customers,
  sites,
  onUpdateWorkOrderStatus,
  onAssignToMe,
  onSubmitChecklist
}) => {
  // Mobile App Persona: Technician Partner App | Customer Self-Service App | Supervisor Mobile Dispatch
  const [mobilePersona, setMobilePersona] = useState<'TECHNICIAN' | 'CUSTOMER' | 'SUPERVISOR'>('TECHNICIAN');
  const [selectedCustomerPortalId, setSelectedCustomerPortalId] = useState<number>(customers[0]?.id || 1);
  const [approvedMobileQuotes, setApprovedMobileQuotes] = useState<string[]>(['QT-10041']);
  const [customerQuickReqTitle, setCustomerQuickReqTitle] = useState('Urgent Chiller Airflow & Thermostat Check');

  const [jobTab, setJobTab] = useState<'MY_JOBS' | 'OPEN_POOL' | 'COMPLETED'>('MY_JOBS');

  // Video Mobile App Drawer & Floating '=' Action Menu State
  const [showMobileHamburger, setShowMobileHamburger] = useState(false);
  const [isCheckedIn, setIsCheckedIn] = useState(true);
  const [mobileScreenMode, setMobileScreenMode] = useState<
    | 'JOBS'
    | 'TODAYS_LOG'
    | 'DASHBOARD'
    | 'KNOWLEDGE_CENTRE'
    | 'UPDATE_AVAILABILITY'
    | 'NEARBY_TECHNICIAN'
    | 'CHAT'
    | 'TIME_OFF'
    | 'SETTINGS'
  >('JOBS');
  const [showFloatingEqualMenu, setShowFloatingEqualMenu] = useState(false);
  const [activeEqualModal, setActiveEqualModal] = useState<
    null | 'EQUIPMENT' | 'PRICING' | 'SERVICE_REPORT' | 'SLA_DETAILS' | 'INCIDENTS' | 'RECENT_JOBS'
  >(null);
  const [incidentTitle, setIncidentTitle] = useState('Secondary exhaust damper vibration detected');
  const [incidentScheduleToMe, setIncidentScheduleToMe] = useState(true);

  // Barcode / QR Scanner & Van Stock Consumption State
  const [showQrScannerModal, setShowQrScannerModal] = useState(false);
  const [scannedAssetTag, setScannedAssetTag] = useState('TAG-KEO-AC01 · SN-DK-998120');
  const [vanPartsUsed, setVanPartsUsed] = useState([
    { partNo: 'PRT-AC-001', name: 'Exhaust Vent Hood Seal Kit', qty: 1, priceAed: 45 },
    { partNo: 'PRT-BMS-006', name: 'Differential Pressure Sensor', qty: 1, priceAed: 120 }
  ]);

  // Mobile Chat & Time Off state
  const [mobileChatMessages, setMobileChatMessages] = useState([
    { sender: 'Dispatcher (Admin FieldPlus)', text: 'Hi Jack, please prioritize WO10071 at KEO Campus.', time: '09:15 AM', self: false },
    { sender: 'Jack Smith', text: 'Copy that, arrived on site at RAK Z01 Gate 1.', time: '09:18 AM', self: true }
  ]);
  const [mobileChatInput, setMobileChatInput] = useState('');
  const [mobileLeaveReason, setMobileLeaveReason] = useState('Annual Leave — Dubai');
  const [mobileLeaveDate, setMobileLeaveDate] = useState('2026-11-12');
  const [mobileLeaveList, setMobileLeaveList] = useState([
    { id: 'LV-01', type: 'Annual Leave', dates: '10 Nov - 12 Nov 2026', status: 'Pending Approval' },
    { id: 'LV-02', type: 'Training Certification', dates: '18 Oct 2026', status: 'Approved' }
  ]);

  // Live SLA Digital Countdown Ticker
  const [slaTick, setSlaTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setSlaTick(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const myActiveJobs = workOrders.filter(
    w =>
      w.assignedTechnicianId === currentTech?.id &&
      !['RESOLVED', 'VERIFIED', 'CLOSED', 'CANCELLED'].includes(w.status)
  );
  const openPoolJobs = workOrders.filter(
    w => !w.assignedTechnicianId || w.status === 'NEW'
  );
  const myCompletedJobs = workOrders.filter(
    w =>
      w.assignedTechnicianId === currentTech?.id &&
      ['RESOLVED', 'VERIFIED', 'CLOSED'].includes(w.status)
  );

  const displayedJobs =
    jobTab === 'MY_JOBS'
      ? myActiveJobs
      : jobTab === 'OPEN_POOL'
      ? openPoolJobs
      : myCompletedJobs;

  const [selectedOrderId, setSelectedOrderId] = useState<number>(
    myActiveJobs[0]?.id || workOrders[0]?.id || 1
  );

  useEffect(() => {
    if (displayedJobs.length > 0 && !displayedJobs.some(j => j.id === selectedOrderId)) {
      setSelectedOrderId(displayedJobs[0].id);
    }
  }, [jobTab, currentTech?.id, workOrders]);

  const [isOffline, setIsOffline] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState<string[]>([]);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(DEFAULT_CHECKLIST);
  const [beforePhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80'
  ]);
  const [afterPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=400&q=80'
  ]);
  const [customerRating, setCustomerRating] = useState<number>(5);
  const [signatoryName, setSignatoryName] = useState<string>('KEO Operations Director');
  const [hasSigned, setHasSigned] = useState<boolean>(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [actionPrompt, setActionPrompt] = useState<{
    targetStatus: WorkOrderStatus;
    reason: string;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const selectedOrder =
    displayedJobs.find(w => w.id === selectedOrderId) ||
    displayedJobs[0] ||
    workOrders[0];
  const customer = customers.find(c => c.id === selectedOrder?.customerId);
  const site = sites.find(s => s.id === selectedOrder?.siteId);

  const completedCount = checklist.filter(c => c.checked).length;
  const checklistPercent = Math.round((completedCount / checklist.length) * 100);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(25, 45);
    ctx.quadraticCurveTo(60, 15, 95, 45);
    ctx.quadraticCurveTo(130, 65, 180, 30);
    ctx.stroke();
  }, [selectedOrderId]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
    setHasSigned(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  const handleToggleChecklist = (id: string) => {
    setChecklist(prev =>
      prev.map(item => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
    setValidationError(null);
  };

  const handleTransition = async (newStatus: WorkOrderStatus, reason?: string) => {
    if (!selectedOrder || !currentTech) return;
    setValidationError(null);
    setPinError(null);

    if (isOffline) {
      setOfflineQueue(prev => [...prev, `${selectedOrder.orderNumber} -> ${newStatus}`]);
      showToast(`Queued ${newStatus} in SQLite offline storage`);
      return;
    }

    await onUpdateWorkOrderStatus(selectedOrder.id, newStatus, reason, currentTech.id);
    showToast(`${selectedOrder.orderNumber} updated to ${newStatus}`);
  };

  const handleVerifyPin = async () => {
    if (!selectedOrder) return;
    if (enteredPin.trim() !== selectedOrder.arrivalSecurityPin) {
      setPinError(
        `Invalid PIN. Ask customer for security PIN (${selectedOrder.arrivalSecurityPin})`
      );
      return;
    }
    setPinError(null);
    await handleTransition('ON_SITE', 'Verified Customer Arrival Security PIN');
  };

  const handleConfirmPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionPrompt) return;
    await handleTransition(actionPrompt.targetStatus, actionPrompt.reason);
    setActionPrompt(null);
  };

  const handleSubmitJob = async () => {
    if (!selectedOrder) return;
    if (completedCount < checklist.length) {
      setValidationError(
        `Complete all ${checklist.length} safety & diagnostic items (${completedCount}/${checklist.length} done).`
      );
      return;
    }
    if (!hasSigned || !signatoryName.trim()) {
      setValidationError('Customer signature and signatory name are required.');
      return;
    }

    setValidationError(null);

    if (isOffline) {
      setOfflineQueue(prev => [
        ...prev,
        `Complete & Sign-off ${selectedOrder.orderNumber} (${customerRating}★)`
      ]);
      showToast('Queued completion packet in SQLite offline storage');
      return;
    }

    await onSubmitChecklist(selectedOrder.id, {
      checklist,
      beforePhotos,
      afterPhotos,
      customerRating,
      customerSignatory: signatoryName
    });
    showToast(`Completed ${selectedOrder.orderNumber}! Customer rated ${customerRating}★`);
  };

  const handleProcessSync = async () => {
    setOfflineQueue([]);
    showToast('All offline SQLite records synced to FieldPlus Grid Server');
  };

  if (!currentTech) {
    return (
      <div className="p-6 text-center text-slate-500">
        No technician profile found for this tenant.
      </div>
    );
  }

  const activeCustomerPortal =
    customers.find(c => c.id === selectedCustomerPortalId) || customers[0];
  const customerPortalOrders = workOrders.filter(
    w => w.customerId === activeCustomerPortal?.id
  );

  return (
    <div className="max-w-md mx-auto w-full pb-12 flex flex-col flex-1 relative select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Mobile App Persona Switcher (Technician App | Customer App | Supervisor App) */}
      <div className="bg-slate-900 text-white px-3 py-2 flex items-center justify-between gap-1 border-b border-slate-800 text-[10px]">
        {[
          { id: 'TECHNICIAN', label: '1. Tech Partner App' },
          { id: 'CUSTOMER', label: '2. Customer App' },
          { id: 'SUPERVISOR', label: '3. Supervisor App' }
        ].map(p => (
          <button
            key={p.id}
            onClick={() => setMobilePersona(p.id as any)}
            className={`flex-1 py-1.5 px-2 rounded-lg font-bold text-center transition-colors cursor-pointer ${
              mobilePersona === p.id
                ? 'bg-[#283891] text-white shadow-xs border border-sky-400/40'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* =====================================================================
          PERSONA 2: CUSTOMER SELF-SERVICE MOBILE APP (iOS & Android Client Portal)
         ===================================================================== */}
      {mobilePersona === 'CUSTOMER' && activeCustomerPortal && (
        <div className="flex-1 bg-slate-50 flex flex-col">
          <div className="bg-[#283891] text-white p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-sky-300 font-bold">
                  FieldPlus Customer Mobile App
                </div>
                <div className="text-sm font-extrabold">
                  {activeCustomerPortal.companyName} ({activeCustomerPortal.code})
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-[10px] font-bold">
                {activeCustomerPortal.slaName?.split(' ')[0] || 'Enterprise'} SLA
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1 text-[11px]">
              <span className="text-blue-200">Switch Client:</span>
              <select
                value={activeCustomerPortal.id}
                onChange={e => setSelectedCustomerPortalId(Number(e.target.value))}
                className="flex-1 bg-[#1d2b73] text-white font-semibold px-2 py-1 rounded border border-white/20 text-[11px]"
              >
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.companyName} ({c.code} · {c.region} {c.zone})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-4 space-y-4 text-xs">
            {/* Live Technician GPS Tracker & Security PIN Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#283891] flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                  Live Technician Tracker &amp; Arrival PIN
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  ETA: 11 Mins
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 text-white space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-sky-300 font-semibold">Assigned Engineer: Jack Smith</span>
                  <span className="font-mono text-amber-300">★ 4.9</span>
                </div>
                <div className="text-[10px] text-slate-300">
                  Vehicle: FieldPlus Service Van #14 (RAK-89214) · 1.56 Miles Away
                </div>
                <div className="pt-2 border-t border-slate-700 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Share 4-Digit Arrival PIN:</span>
                  <span className="px-2.5 py-0.5 rounded bg-amber-400 text-slate-900 font-mono font-extrabold text-sm tracking-widest">
                    {customerPortalOrders[0]?.arrivalSecurityPin || '4829'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Mobile Service Request Booking */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5">
              <div className="font-bold text-slate-800">Book Instant Service Appointment</div>
              <input
                type="text"
                value={customerQuickReqTitle}
                onChange={e => setCustomerQuickReqTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                placeholder="Describe issue or service request..."
              />
              <button
                onClick={() =>
                  showToast(
                    `Submitted "${customerQuickReqTitle}" to Authorize Customer Work Orders queue!`
                  )
                }
                className="w-full py-2.5 bg-[#283891] hover:bg-[#1d2b73] text-white rounded-xl font-bold cursor-pointer"
              >
                + Submit Service Request Now
              </button>
            </div>

            {/* Customer Active Work Orders */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5">
              <div className="font-bold text-slate-800">
                My Service Work Orders ({customerPortalOrders.length})
              </div>
              {customerPortalOrders.map(wo => (
                <div
                  key={wo.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <div className="font-mono font-bold text-[#283891] text-[11px]">
                      {wo.orderNumber} · Job #{wo.jobNumber || '4051714'}
                    </div>
                    <div className="font-semibold text-slate-800">{wo.title}</div>
                    <div className="text-[10px] text-slate-500">
                      PIN: <strong className="font-mono">{wo.arrivalSecurityPin}</strong> · AED{' '}
                      {wo.baseLaborPrice.toFixed(2)}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-[#283891] font-bold text-[10px]">
                    {wo.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Customer Mobile Quote Approvals */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5">
              <div className="font-bold text-slate-800">Pending Estimates &amp; Quotes</div>
              {[
                { id: 'QT-10042', desc: 'Wireless Local Area Network (WLAN) & Switch', amount: 'AED 4,850.00' },
                { id: 'QT-10045', desc: 'District Cooling ETS Valve & BACnet Upgrade', amount: 'AED 8,900.00' }
              ].map(q => {
                const isApproved = approvedMobileQuotes.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-mono font-bold text-[#283891]">{q.id}</div>
                      <div className="text-slate-700 font-medium">{q.desc}</div>
                      <div className="font-mono font-bold text-emerald-700">{q.amount}</div>
                    </div>
                    <button
                      onClick={() => {
                        if (!isApproved) {
                          setApprovedMobileQuotes(prev => [...prev, q.id]);
                          showToast(`Quote ${q.id} Approved! Auto-converting to Work Order.`);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg font-bold text-[10px] cursor-pointer ${
                        isApproved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {isApproved ? '✓ Approved' : 'Approve Quote'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          PERSONA 3: SUPERVISOR MOBILE DISPATCH APP (iOS & Android Command)
         ===================================================================== */}
      {mobilePersona === 'SUPERVISOR' && (
        <div className="flex-1 bg-slate-50 flex flex-col">
          <div className="bg-slate-900 text-white p-4 space-y-1">
            <div className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">
              FieldPlus Mobile Dispatch Command
            </div>
            <div className="text-sm font-extrabold">
              Ras Al Khaimah (RAK · Z01) — Live Fleet &amp; Approvals
            </div>
            <div className="text-[11px] text-slate-300">
              {allTechnicians.length} Active Engineers · {workOrders.length} Total Work Orders
            </div>
          </div>

          <div className="p-4 space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white p-3 rounded-xl border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500">ON SITE</div>
                <div className="text-base font-extrabold text-[#283891] tabular-nums">
                  {allTechnicians.filter(t => t.status === 'ON_SITE').length}
                </div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500">AVAILABLE</div>
                <div className="text-base font-extrabold text-emerald-700 tabular-nums">
                  {allTechnicians.filter(t => t.status === 'AVAILABLE').length}
                </div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-200 text-center">
                <div className="text-[10px] text-slate-500">SLA RATE</div>
                <div className="text-base font-extrabold text-amber-600 tabular-nums">96.8%</div>
              </div>
            </div>

            {/* Live Fleet Status */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5">
              <div className="font-bold text-slate-800">Field Engineers Live GPS Status</div>
              {allTechnicians.map(t => (
                <div
                  key={t.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {t.displayName} <span className="text-[10px] text-slate-500">({t.code})</span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {t.vehicleInfo} · Workload: {t.currentWorkloadHours}h / {t.maxDailyHours}h
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      onSelectTechnician(t.id);
                      setMobilePersona('TECHNICIAN');
                      showToast(`Switched to ${t.displayName}'s Partner App`);
                    }}
                    className="px-2.5 py-1 rounded bg-[#283891] text-white text-[10px] font-bold cursor-pointer"
                  >
                    Inspect App
                  </button>
                </div>
              ))}
            </div>

            {/* Mobile Emergency Dispatch Queue */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5">
              <div className="font-bold text-slate-800">
                Unassigned / Pending Customer Authorization ({openPoolJobs.length})
              </div>
              {openPoolJobs.map(wo => (
                <div
                  key={wo.id}
                  className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/50 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-mono font-bold text-[#283891]">{wo.orderNumber}</div>
                    <div className="font-semibold text-slate-800">{wo.title}</div>
                  </div>
                  <button
                    onClick={async () => {
                      await onAssignToMe(wo.id, currentTech.id);
                      showToast(`Dispatched ${wo.orderNumber} to ${currentTech.displayName}!`);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[10px] shrink-0 cursor-pointer"
                  >
                    Dispatch Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          PERSONA 1: FIELDPLUS TECHNICIAN PARTNER APP (Video Mobile App)
         ===================================================================== */}
      {mobilePersona === 'TECHNICIAN' && (
        <>
          {/* Video Mobile App Left Hamburger Drawer (frame_088.jpg) */}
          {showMobileHamburger && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 flex">
              <div className="w-72 bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto">
                <div>
                  <div className="bg-[#283891] text-white p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-full bg-white text-[#283891] font-extrabold flex items-center justify-center text-sm">
                        {currentTech.displayName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-sm">{currentTech.displayName}</div>
                        <div className="text-[11px] text-sky-200">
                          {currentTech.vendorName || 'FieldPlus Tech'} · RAK Z01
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowMobileHamburger(false)}
                      className="text-white/80 hover:text-white font-bold text-sm cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Check-In / Check-Out Toggle in Mobile Drawer (frame_088.jpg) */}
                  <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      Shift Status: {isCheckedIn ? 'Checked-In (08:00 AM)' : 'Checked-Out'}
                    </span>
                    <button
                      onClick={() => {
                        setIsCheckedIn(!isCheckedIn);
                        showToast(
                          isCheckedIn ? 'Checked-Out of Shift' : 'Checked-In for Today Shift'
                        );
                      }}
                      className={`px-2.5 py-1 rounded font-bold text-[10px] cursor-pointer ${
                        isCheckedIn ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {isCheckedIn ? 'Check-Out' : 'Check-In'}
                    </button>
                  </div>

                  {/* 10 Mobile Drawer Items from Video (frame_088.jpg) */}
                  <div className="divide-y divide-slate-100 text-xs">
                    {[
                      { id: 'TODAYS_LOG', label: "Today's Log" },
                      { id: 'DASHBOARD', label: 'Dashboard' },
                      { id: 'JOBS', label: 'Jobs' },
                      { id: 'KNOWLEDGE_CENTRE', label: 'Knowledge Centre' },
                      { id: 'UPDATE_AVAILABILITY', label: 'Update Availability' },
                      { id: 'NEARBY_TECHNICIAN', label: 'Nearby Technician' },
                      { id: 'SYNC_DATA', label: 'Sync Data' },
                      { id: 'CHAT', label: 'Chat' },
                      { id: 'TIME_OFF', label: 'Time Off' },
                      { id: 'SETTINGS', label: 'Settings' }
                    ].map(item => (
                      <button
                        key={item.id}
                        onClick={() => {
                          if (item.id === 'SYNC_DATA') {
                            handleProcessSync();
                          } else {
                            setMobileScreenMode(item.id as any);
                          }
                          setShowMobileHamburger(false);
                        }}
                        className={`w-full text-left px-4 py-3 font-semibold flex items-center justify-between hover:bg-blue-50 cursor-pointer ${
                          mobileScreenMode === item.id ? 'text-[#283891] bg-blue-50/60' : 'text-slate-700'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-slate-400">›</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-3 border-t border-slate-200 text-[10px] text-slate-400 text-center">
                  FieldPlus Grid 2.0 Mobile App · Build v2.4
                </div>
              </div>
              <div className="flex-1" onClick={() => setShowMobileHamburger(false)} />
            </div>
          )}

          {/* Multi-Technician Partner Header */}
          <div className="bg-[#283891] text-white px-4 py-3.5 space-y-2.5 sticky top-0 z-30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setShowMobileHamburger(true)}
                  className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex flex-col items-center justify-center gap-1 cursor-pointer"
                  title="Open Mobile Menu Drawer"
                >
                  <span className="w-4 h-0.5 bg-white block" />
                  <span className="w-4 h-0.5 bg-white block" />
                  <span className="w-4 h-0.5 bg-white block" />
                </button>
                <div>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>{currentTech.displayName}</span>
                    <span className="flex items-center text-[10px] text-amber-300 font-mono font-bold bg-white/10 px-1.5 py-0.2 rounded">
                      <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300 mr-0.5" />
                      {currentTech.ratingAverage}
                    </span>
                  </div>
                  <div className="text-[10px] text-blue-200">
                    {currentTech.code} · {currentTech.status} · {currentTech.completedJobsCount} Jobs
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowQrScannerModal(true)}
                  className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  title="Scan Equipment Barcode / QR Tag"
                >
                  <QrCode className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsOffline(!isOffline)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                    isOffline
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                      : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                  }`}
                >
                  {isOffline ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
                  <span>{isOffline ? 'Offline' : 'Online'}</span>
                </button>
              </div>
            </div>

            {/* Multi-Technician Login Switcher inside Mobile App */}
            <div className="flex items-center gap-2 pt-2 border-t border-white/15 text-[11px]">
              <UserCheck className="w-3.5 h-3.5 text-blue-200 shrink-0" />
              <span className="text-blue-200 whitespace-nowrap">Tech:</span>
              <select
                value={currentTech.id}
                onChange={e => onSelectTechnician(Number(e.target.value))}
                className="flex-1 bg-[#1d2b73] text-white font-semibold px-2 py-1 rounded-lg border border-white/20 text-[11px] cursor-pointer"
              >
                {allTechnicians.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.displayName} ({t.status} · {t.territory})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Rich Interactive Hamburger Drawer Screens (Today's Log, Dashboard, Knowledge Centre, etc.) */}
          {mobileScreenMode !== 'JOBS' && (
            <div className="p-4 bg-white border-b border-slate-200 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-bold text-[#283891] uppercase">
                  {mobileScreenMode.replace('_', ' ')} — {currentTech.displayName}
                </span>
                <button
                  onClick={() => setMobileScreenMode('JOBS')}
                  className="px-2.5 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                >
                  ← Back to Jobs
                </button>
              </div>

              {mobileScreenMode === 'TODAYS_LOG' && (
                <div className="space-y-2">
                  {[
                    { time: '08:00 AM', event: 'Shift Check-In Verified (Biometric + GPS RAK Z01)', badge: 'SHIFT' },
                    { time: '08:25 AM', event: 'Departed RAK Central Warehouse with Van #14 Stock', badge: 'TRAVEL' },
                    { time: '09:05 AM', event: 'Arrived On-Site at KEO Campus (PIN 9312 Verified)', badge: 'ON_SITE' },
                    { time: '10:30 AM', event: 'Completed Vent Hood Static Pressure Calibration', badge: 'WORK' }
                  ].map((log, i) => (
                    <div key={i} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-mono font-bold text-[#283891] text-[10px]">{log.time}</div>
                        <div className="font-medium text-slate-800">{log.event}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-[#283891] text-[9px] font-bold">
                        {log.badge}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {mobileScreenMode === 'DASHBOARD' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                    <div className="text-[10px] text-slate-500">COMPLETED JOBS</div>
                    <div className="text-lg font-extrabold text-[#283891] tabular-nums">
                      {currentTech.completedJobsCount}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="text-[10px] text-slate-500">TODAY PAYOUT</div>
                    <div className="text-lg font-extrabold text-emerald-700 tabular-nums">AED 1,280</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <div className="text-[10px] text-slate-500">FIRST-TIME FIX</div>
                    <div className="text-lg font-extrabold text-amber-800 tabular-nums">96.4%</div>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
                    <div className="text-[10px] text-slate-500">SLA COMPLIANCE</div>
                    <div className="text-lg font-extrabold text-purple-800 tabular-nums">98.2%</div>
                  </div>
                </div>
              )}

              {mobileScreenMode === 'KNOWLEDGE_CENTRE' && (
                <div className="space-y-2">
                  {[
                    { code: 'KB-01', title: 'Commercial Vent Hood & Rooftop Static Pressure SOP', doc: 'VentHood_SOP_v3.pdf' },
                    { code: 'KB-02', title: 'SD-WAN Router Zero-Touch Provisioning & Failover', doc: 'SDWAN_Manual.pdf' },
                    { code: 'KB-03', title: 'Pharma Cleanroom HEPA DOP/PAO Certification', doc: 'Cleanroom_HEPA.pdf' }
                  ].map(kb => (
                    <div key={kb.code} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-mono font-bold text-[#283891] text-[10px]">{kb.code}</div>
                        <div className="font-semibold text-slate-800">{kb.title}</div>
                        <div className="text-[10px] text-slate-500">{kb.doc}</div>
                      </div>
                      <button
                        onClick={() => showToast(`Opened ${kb.doc} in Mobile PDF Reader`)}
                        className="px-2.5 py-1 bg-[#283891] text-white rounded text-[10px] font-bold cursor-pointer"
                      >
                        Open PDF
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {mobileScreenMode === 'UPDATE_AVAILABILITY' && (
                <div className="space-y-2.5">
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                    <span className="font-bold text-emerald-900">Shift Window: 08:00 AM – 05:00 PM GST</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">Active</span>
                  </div>
                  <div className="flex gap-1.5">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                      <span key={d} className="flex-1 py-1.5 text-center rounded bg-[#283891] text-white font-bold text-[10px]">
                        {d}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => showToast(`Availability synced for ${currentTech.displayName}!`)}
                    className="w-full py-2 bg-[#283891] text-white rounded-xl font-bold cursor-pointer"
                  >
                    Save Availability Schedule
                  </button>
                </div>
              )}

              {mobileScreenMode === 'NEARBY_TECHNICIAN' && (
                <div className="space-y-2">
                  {allTechnicians.map(t => (
                    <div key={t.id} className="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-800">{t.displayName} ({t.code})</div>
                        <div className="text-[11px] text-slate-500">{t.territory} · 1.4 Miles Away</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {mobileScreenMode === 'CHAT' && (
                <div className="space-y-2.5">
                  <div className="space-y-1.5 max-h-40 overflow-y-auto p-2 bg-slate-50 rounded-xl border border-slate-200">
                    {mobileChatMessages.map((m, idx) => (
                      <div key={idx} className={`p-2 rounded-lg text-[11px] ${m.self ? 'bg-[#283891] text-white ml-6' : 'bg-white border border-slate-200 mr-6'}`}>
                        <div className="font-bold text-[9px] opacity-75">{m.sender} · {m.time}</div>
                        <div>{m.text}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={mobileChatInput}
                      onChange={e => setMobileChatInput(e.target.value)}
                      placeholder="Message Dispatch Control..."
                      className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded-lg"
                    />
                    <button
                      onClick={() => {
                        if (!mobileChatInput.trim()) return;
                        setMobileChatMessages(prev => [
                          ...prev,
                          { sender: currentTech.displayName, text: mobileChatInput, time: 'Now', self: true }
                        ]);
                        setMobileChatInput('');
                      }}
                      className="px-3 py-1.5 bg-[#283891] text-white rounded-lg font-bold cursor-pointer"
                    >
                      Send
                    </button>
                  </div>
                </div>
              )}

              {mobileScreenMode === 'TIME_OFF' && (
                <div className="space-y-2.5">
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={mobileLeaveDate}
                      onChange={e => setMobileLeaveDate(e.target.value)}
                      className="px-2 py-1.5 border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      value={mobileLeaveReason}
                      onChange={e => setMobileLeaveReason(e.target.value)}
                      className="flex-1 px-2 py-1.5 border border-slate-300 rounded-lg"
                    />
                  </div>
                  <button
                    onClick={() => {
                      setMobileLeaveList(prev => [
                        { id: `LV-0${prev.length + 1}`, type: mobileLeaveReason, dates: mobileLeaveDate, status: 'Pending Approval' },
                        ...prev
                      ]);
                      showToast('Submitted Time-Off Request to Supervisor');
                    }}
                    className="w-full py-2 bg-[#283891] text-white rounded-xl font-bold cursor-pointer"
                  >
                    + Submit Leave Request
                  </button>
                  {mobileLeaveList.map(lv => (
                    <div key={lv.id} className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                      <span>{lv.type} ({lv.dates})</span>
                      <span className="font-bold text-[#283891]">{lv.status}</span>
                    </div>
                  ))}
                </div>
              )}

              {mobileScreenMode === 'SETTINGS' && (
                <div className="space-y-2 text-[11px]">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                    <span>Biometric FaceID / Fingerprint Login</span>
                    <span className="font-bold text-emerald-700">Enabled</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                    <span>Background GPS High-Accuracy Ping</span>
                    <span className="font-bold text-emerald-700">Every 30 Secs</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                    <span>SQLite Offline Storage Cache</span>
                    <span className="font-bold text-[#283891]">42.8 MB Synced</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Offline Sync Banner */}
          {offlineQueue.length > 0 && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-medium">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-700" />
                <span>{offlineQueue.length} queued offline actions</span>
              </div>
              {!isOffline && (
                <button
                  onClick={handleProcessSync}
                  className="px-2.5 py-0.5 bg-amber-700 text-white text-[10px] font-bold rounded cursor-pointer"
                >
                  Sync Now
                </button>
              )}
            </div>
          )}

          {/* Filter Tabs: My Assigned Jobs | Open Pool | Completed */}
          <div className="grid grid-cols-3 bg-white border-b border-slate-200 text-[11px] font-bold">
            <button
              onClick={() => setJobTab('MY_JOBS')}
              className={`py-2.5 text-center border-b-2 transition-colors cursor-pointer ${
                jobTab === 'MY_JOBS'
                  ? 'border-blue-600 text-blue-700 bg-blue-50/40'
                  : 'border-transparent text-slate-500'
              }`}
            >
              My Assigned ({myActiveJobs.length})
            </button>
            <button
              onClick={() => setJobTab('OPEN_POOL')}
              className={`py-2.5 text-center border-b-2 transition-colors cursor-pointer ${
                jobTab === 'OPEN_POOL'
                  ? 'border-blue-600 text-blue-700 bg-blue-50/40'
                  : 'border-transparent text-slate-500'
              }`}
            >
              Open Pool ({openPoolJobs.length})
            </button>
            <button
              onClick={() => setJobTab('COMPLETED')}
              className={`py-2.5 text-center border-b-2 transition-colors cursor-pointer ${
                jobTab === 'COMPLETED'
                  ? 'border-blue-600 text-blue-700 bg-blue-50/40'
                  : 'border-transparent text-slate-500'
              }`}
            >
              Completed ({myCompletedJobs.length})
            </button>
          </div>

          {/* Horizontal Job Selector Ribbon */}
          <div className="p-3 bg-white border-b border-slate-200">
            {displayedJobs.length === 0 ? (
              <div className="text-center py-3 text-xs text-slate-400">
                No jobs in this queue for {currentTech.displayName}. Switch tabs above!
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {displayedJobs.map(wo => {
                  const isCurrent = selectedOrder?.id === wo.id;
                  return (
                    <button
                      key={wo.id}
                      onClick={() => {
                        setSelectedOrderId(wo.id);
                        setValidationError(null);
                        setPinError(null);
                      }}
                      className={`p-2.5 rounded-xl text-left border shrink-0 transition-all cursor-pointer ${
                        isCurrent
                          ? 'border-blue-600 bg-blue-50/70 shadow-2xs ring-1 ring-blue-500'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-blue-700">
                          {wo.orderNumber}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-emerald-700 tabular-nums">
                          AED {wo.baseLaborPrice.toFixed(0)}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 max-w-[140px] truncate">
                        {wo.title}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 mt-1">{wo.status}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Work Order Card */}
          {selectedOrder && (
            <div className="p-4 space-y-4 flex-1">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {selectedOrder.orderNumber} · Job #{selectedOrder.jobNumber || '4051714'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                    {selectedOrder.status}
                  </span>
                </div>

                <h2 className="text-sm font-bold text-slate-900 leading-snug">
                  {selectedOrder.title}
                </h2>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedOrder.description}
                </p>

                {/* Dual Red Digital SLA Countdown Clocks (Matches Video 00:30) */}
                <div className="grid grid-cols-2 gap-2 bg-rose-50/70 border border-rose-200 p-2.5 rounded-xl text-center">
                  <div>
                    <span className="text-[9px] font-bold uppercase text-rose-700 block">
                      Time to Response
                    </span>
                    <span className="font-mono text-xs font-extrabold text-rose-600 tabular-nums">
                      00 : 0{Math.max(1, selectedOrder.slaResponseHours - 1)} : 54 :{' '}
                      {String(59 - (slaTick % 60)).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="border-l border-rose-200">
                    <span className="text-[9px] font-bold uppercase text-rose-700 block">
                      Time to Resolution
                    </span>
                    <span className="font-mono text-xs font-extrabold text-rose-600 tabular-nums">
                      00 : 0{Math.max(2, selectedOrder.slaResolutionHours - 1)} : 54 :{' '}
                      {String(59 - (slaTick % 60)).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">
                      Estimated Travel
                    </span>
                    <span className="font-mono font-bold text-slate-800 flex items-center gap-1 tabular-nums">
                      <Navigation className="w-3 h-3 text-blue-600" />
                      {selectedOrder.travelEstimateMins}m ({selectedOrder.travelDistanceMiles} mi)
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block font-medium">
                      Job Charge
                    </span>
                    <span className="font-mono font-bold text-emerald-700 text-sm tabular-nums">
                      AED {selectedOrder.baseLaborPrice.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Scanned Equipment Barcode / Serial Tag Pill */}
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-blue-50/70 border border-blue-200 text-[11px]">
                  <div>
                    <span className="text-slate-500 block text-[9px] uppercase font-bold">
                      Verified Asset Tag &amp; Serial #
                    </span>
                    <span className="font-mono font-bold text-[#283891]">{scannedAssetTag}</span>
                  </div>
                  <button
                    onClick={() => setShowQrScannerModal(true)}
                    className="px-2.5 py-1 bg-[#283891] text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <QrCode className="w-3 h-3" /> Scan QR
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">
                        {customer?.companyName} ({customer?.code}) — {site?.siteName}
                      </div>
                      <div className="text-slate-500 text-[11px]">
                        {site?.address}, {site?.city}
                      </div>
                      <div className="text-[10px] text-slate-400 italic mt-0.5">
                        {site?.accessNotes}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={`tel:${customer?.phone}`}
                      className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-blue-600" />
                      <span>Call Client</span>
                    </a>
                    <a
                      href={`https://maps.google.com/?q=${site?.latitude},${site?.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Navigate</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Customer Security PIN Verification Card (When EN_ROUTE) */}
              {selectedOrder.status === 'EN_ROUTE' && (
                <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-blue-200 rounded-2xl p-4 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-blue-900">
                    <span className="flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4 text-blue-700" />
                      <span>Customer Arrival Security PIN</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setEnteredPin(selectedOrder.arrivalSecurityPin)}
                      className="text-[10px] bg-white px-2 py-0.5 rounded border border-blue-200 text-blue-700 hover:bg-blue-100 cursor-pointer"
                    >
                      Auto-Fill PIN ({selectedOrder.arrivalSecurityPin})
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Enter the customer's 4-digit security PIN to verify on-site arrival and unlock the diagnostic checklist.
                  </p>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="4-digit PIN"
                      value={enteredPin}
                      onChange={e => setEnteredPin(e.target.value)}
                      className="w-32 text-center font-mono text-base font-bold tracking-widest p-2 rounded-xl border border-slate-300 bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyPin}
                      className="flex-1 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Verify &amp; Check In On-Site
                    </button>
                  </div>

                  {pinError && (
                    <div className="text-[11px] text-red-600 font-semibold bg-red-50 p-2 rounded-lg border border-red-200">
                      {pinError}
                    </div>
                  )}
                </div>
              )}

              {/* Technician Job Progression & Lifecycle Action Bar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-2.5">
                <div className="text-xs font-bold text-slate-800">
                  Technician Lifecycle Controls
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {(selectedOrder.status === 'NEW' || !selectedOrder.assignedTechnicianId) && (
                    <button
                      onClick={async () => {
                        await onAssignToMe(selectedOrder.id, currentTech.id);
                        setJobTab('MY_JOBS');
                        showToast(`Claimed ${selectedOrder.orderNumber} for ${currentTech.displayName}!`);
                      }}
                      className="col-span-2 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold cursor-pointer"
                    >
                      Claim &amp; Accept Job from Pool
                    </button>
                  )}

                  {(selectedOrder.status === 'SCHEDULED' || selectedOrder.status === 'DISPATCHED') && (
                    <>
                      <button
                        onClick={() => handleTransition('ACCEPTED', 'Accepted by technician')}
                        className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold cursor-pointer"
                      >
                        ✓ Accept Job
                      </button>
                      <button
                        onClick={() =>
                          setActionPrompt({
                            targetStatus: 'NEW',
                            reason: 'Technician schedule conflict — returning to dispatch queue'
                          })
                        }
                        className="py-2.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl font-bold cursor-pointer"
                      >
                        ✕ Decline Job
                      </button>
                    </>
                  )}

                  {selectedOrder.status === 'ACCEPTED' && (
                    <button
                      onClick={() => handleTransition('EN_ROUTE', 'Started travel to site')}
                      className="col-span-2 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>Start Travel (En Route)</span>
                    </button>
                  )}

                  {selectedOrder.status === 'ON_SITE' && (
                    <button
                      onClick={() => handleTransition('IN_PROGRESS', 'Started equipment diagnostics')}
                      className="col-span-2 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>Start Service &amp; Diagnostics</span>
                    </button>
                  )}

                  {selectedOrder.status === 'ON_HOLD' && (
                    <button
                      onClick={() => handleTransition('IN_PROGRESS', 'Resumed work on site')}
                      className="col-span-2 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold cursor-pointer"
                    >
                      Resume Job (In Progress)
                    </button>
                  )}

                  {['ACCEPTED', 'EN_ROUTE', 'ON_SITE', 'IN_PROGRESS'].includes(selectedOrder.status) && (
                    <>
                      <button
                        onClick={() =>
                          setActionPrompt({
                            targetStatus: 'ON_HOLD',
                            reason: 'Waiting for replacement valve / customer authorization'
                          })
                        }
                        className="py-2 bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 rounded-xl font-semibold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>Put On Hold</span>
                      </button>
                      <button
                        onClick={() =>
                          setActionPrompt({
                            targetStatus: 'CANCELLED',
                            reason: 'Customer cancelled appointment on arrival'
                          })
                        }
                        className="py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl font-semibold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancel Job</span>
                      </button>
                    </>
                  )}

                  {selectedOrder.status === 'RESOLVED' && (
                    <div className="col-span-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs font-bold text-emerald-800 flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Service Completed &amp; Customer Verified</span>
                    </div>
                  )}
                </div>

                {actionPrompt && (
                  <form
                    onSubmit={handleConfirmPrompt}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 mt-2 text-xs"
                  >
                    <div className="font-bold text-slate-800">
                      Reason for {actionPrompt.targetStatus === 'NEW' ? 'Declining' : actionPrompt.targetStatus}:
                    </div>
                    <input
                      type="text"
                      required
                      value={actionPrompt.reason}
                      onChange={e => setActionPrompt({ ...actionPrompt, reason: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActionPrompt(null)}
                        className="px-3 py-1 rounded border border-slate-300 text-slate-600"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1 rounded bg-red-600 text-white font-bold cursor-pointer"
                      >
                        Confirm
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Step-by-Step Service Execution (When IN_PROGRESS or RESOLVED) */}
              {(selectedOrder.status === 'IN_PROGRESS' || selectedOrder.status === 'RESOLVED') && (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-1">
                      <span>Inspection Checklist Progress</span>
                      <span className="font-mono text-blue-700">{checklistPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${checklistPercent}%` }}
                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    {checklist.map(item => (
                      <label
                        key={item.id}
                        className="flex items-start gap-2.5 text-xs cursor-pointer select-none p-2 rounded-lg hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={item.checked}
                          disabled={selectedOrder.status === 'RESOLVED'}
                          onChange={() => handleToggleChecklist(item.id)}
                          className="mt-0.5 rounded border-slate-300 text-blue-600 cursor-pointer"
                        />
                        <div>
                          <span
                            className={`inline-block text-[9px] font-bold px-1.5 py-0.2 rounded mb-0.5 mr-1.5 ${
                              item.category === 'SAFETY'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {item.category}
                          </span>
                          <span className={item.checked ? 'text-slate-900 font-medium' : 'text-slate-600'}>
                            {item.label}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* Van Stock Parts Consumed */}
                  <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-bold text-slate-800">
                      <span className="flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-[#283891]" />
                        Van Stock Parts Consumed
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setVanPartsUsed(prev => [
                            ...prev,
                            { partNo: 'PRT-AC-002', name: 'Inverter Control Relay', qty: 1, priceAed: 85 }
                          ]);
                          showToast('Added PRT-AC-002 from Van Stock #14');
                        }}
                        className="text-[10px] text-[#283891] font-bold underline cursor-pointer"
                      >
                        + Add Van Part
                      </button>
                    </div>
                    {vanPartsUsed.map((vp, idx) => (
                      <div key={idx} className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex justify-between text-[11px]">
                        <span>
                          <strong className="font-mono">{vp.partNo}</strong> — {vp.name} (x{vp.qty})
                        </span>
                        <span className="font-mono font-bold text-emerald-700">AED {vp.priceAed}</span>
                      </div>
                    ))}
                  </div>

                  {/* Before & After Photos */}
                  <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block mb-1">
                        BEFORE SERVICE
                      </span>
                      <div className="relative rounded-xl overflow-hidden border border-slate-200 h-20 bg-slate-100">
                        <img
                          src={beforePhotos[0]}
                          alt="Before"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block mb-1">
                        AFTER SERVICE
                      </span>
                      <div className="relative rounded-xl overflow-hidden border border-slate-200 h-20 bg-slate-100">
                        <img
                          src={afterPhotos[0]}
                          alt="After"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Customer Rating & Sign-Off */}
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                      <span>Client Rating &amp; Sign-Off</span>
                      <span className="text-[10px] text-amber-600 font-bold">
                        {customerRating} / 5 Stars
                      </span>
                    </div>

                    <div className="flex justify-center gap-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          disabled={selectedOrder.status === 'RESOLVED'}
                          onClick={() => setCustomerRating(star)}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= customerRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 font-medium mb-1">
                        Client Signatory Name
                      </label>
                      <input
                        type="text"
                        value={signatoryName}
                        disabled={selectedOrder.status === 'RESOLVED'}
                        onChange={e => setSignatoryName(e.target.value)}
                        className="w-full text-xs p-2 rounded-xl border border-slate-300 font-medium"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] text-slate-400 font-mono">Sign on Glass</span>
                        {selectedOrder.status !== 'RESOLVED' && (
                          <button
                            type="button"
                            onClick={clearSignature}
                            className="text-[10px] text-slate-500 hover:text-slate-800 underline"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="border border-slate-300 rounded-xl overflow-hidden bg-white">
                        <canvas
                          ref={canvasRef}
                          width={340}
                          height={85}
                          onMouseDown={startDrawing}
                          onMouseMove={draw}
                          onMouseUp={stopDrawing}
                          onMouseLeave={stopDrawing}
                          onTouchStart={startDrawing}
                          onTouchMove={draw}
                          onTouchEnd={stopDrawing}
                          className="w-full h-20 bg-slate-50/50 touch-none cursor-crosshair"
                        />
                      </div>
                    </div>
                  </div>

                  {validationError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                      <span>{validationError}</span>
                    </div>
                  )}

                  {selectedOrder.status !== 'RESOLVED' && (
                    <button
                      type="button"
                      onClick={handleSubmitJob}
                      className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Complete Job &amp; Submit Sign-Off</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Floating '=' Bottom Action Button from Video Mobile App (frame_094.jpg) */}
          <button
            onClick={() => setShowFloatingEqualMenu(!showFloatingEqualMenu)}
            className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[#283891] hover:bg-[#1d2b73] text-white font-bold text-lg shadow-xl flex items-center justify-center cursor-pointer border-2 border-white"
            title="Open Job Quick Menu (=)"
          >
            =
          </button>

          {/* QR / Barcode Scanner Modal */}
          {showQrScannerModal && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-sm w-full p-4 space-y-3 shadow-2xl border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold text-[#283891] flex items-center gap-1.5">
                    <QrCode className="w-4 h-4" /> Native Camera Barcode / QR Scanner
                  </span>
                  <button
                    onClick={() => setShowQrScannerModal(false)}
                    className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                <div className="bg-slate-900 text-white rounded-xl p-6 text-center space-y-2 border-2 border-dashed border-emerald-400">
                  <div className="text-[10px] text-emerald-300 font-mono uppercase">
                    Laser / Camera Viewfinder Active
                  </div>
                  <div className="font-mono font-bold text-sm">{scannedAssetTag}</div>
                  <div className="text-[10px] text-slate-400">
                    Carrier VH-PRO-900 · In Warranty until Jan 2027
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'TAG-KEO-AC01 · SN-DK-998120',
                    'TAG-KEO-VH02 · SN-CR-441209',
                    'TAG-RAK-KH01 · SN-CR-881029',
                    'TAG-JGP-AH01 · SN-YK-773190'
                  ].map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        setScannedAssetTag(tag);
                        setShowQrScannerModal(false);
                        showToast(`Scanned Equipment: ${tag}`);
                      }}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-blue-50 text-left font-mono text-[10px] font-bold text-[#283891] cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Floating '=' Action Sheet Popup (frame_094.jpg) */}
          {showFloatingEqualMenu && (
            <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-end justify-center p-4">
              <div className="bg-white rounded-2xl max-w-sm w-full p-4 space-y-2 shadow-2xl border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold text-[#283891]">Job Action Menu (=)</span>
                  <button
                    onClick={() => setShowFloatingEqualMenu(false)}
                    className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                {[
                  { id: 'EQUIPMENT', label: `Equipment (${scannedAssetTag.split(' ')[0]})` },
                  { id: 'PRICING', label: 'Pricing & Additional Charges' },
                  { id: 'SERVICE_REPORT', label: 'Service Report (PDF Preview)' },
                  { id: 'SLA_DETAILS', label: 'SLA Details (Response & Resolution)' },
                  { id: 'INCIDENTS', label: 'Incidents (Schedule To Me)' },
                  { id: 'RECENT_JOBS', label: 'Recent Jobs History' }
                ].map(act => (
                  <button
                    key={act.id}
                    onClick={() => {
                      setActiveEqualModal(act.id as any);
                      setShowFloatingEqualMenu(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 font-semibold text-slate-800 flex items-center justify-between cursor-pointer"
                  >
                    <span>{act.label}</span>
                    <span className="text-[#283891] font-bold">›</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Modal from '=' Action Menu (frame_095 - frame_098) */}
          {activeEqualModal && selectedOrder && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-sm w-full p-4 space-y-3 shadow-2xl border border-slate-200 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold text-[#283891]">
                    {activeEqualModal.replace('_', ' ')} — {selectedOrder.orderNumber}
                  </span>
                  <button
                    onClick={() => setActiveEqualModal(null)}
                    className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                {activeEqualModal === 'SERVICE_REPORT' && (
                  <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div className="font-bold text-center text-[#283891] border-b border-slate-200 pb-1.5">
                      FIELD SERVICE REPORT (PDF PREVIEW)
                    </div>
                    <div>
                      <strong>WO / Job #:</strong> {selectedOrder.orderNumber} /{' '}
                      {selectedOrder.jobNumber || '4051714'}
                    </div>
                    <div>
                      <strong>Customer:</strong> {customer?.companyName || 'KEO'} ({customer?.code || '91770'})
                    </div>
                    <div>
                      <strong>Technician:</strong> {currentTech.displayName} ({currentTech.code})
                    </div>
                    <div>
                      <strong>Scanned Asset:</strong> {scannedAssetTag}
                    </div>
                    <div>
                      <strong>Checklist:</strong> {completedCount}/{checklist.length} Passed
                    </div>
                    <div>
                      <strong>Total Charge:</strong> AED {selectedOrder.baseLaborPrice.toFixed(2)}
                    </div>
                  </div>
                )}

                {activeEqualModal === 'INCIDENTS' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Incident / Follow-Up Observation
                      </label>
                      <input
                        type="text"
                        value={incidentTitle}
                        onChange={e => setIncidentTitle(e.target.value)}
                        className="w-full px-3 py-1.5 border border-slate-300 rounded-lg"
                      />
                    </div>
                    <label className="flex items-center gap-2 font-bold text-[#283891] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={incidentScheduleToMe}
                        onChange={e => setIncidentScheduleToMe(e.target.checked)}
                      />
                      <span>Schedule To Me</span>
                    </label>
                    <button
                      onClick={() => {
                        setActiveEqualModal(null);
                        showToast(
                          `Logged Incident "${incidentTitle}" (${
                            incidentScheduleToMe ? 'Scheduled To Me' : 'Sent to Incident Approval Queue'
                          })!`
                        );
                      }}
                      className="w-full py-2 bg-[#283891] text-white rounded-xl font-bold cursor-pointer"
                    >
                      Submit Incident
                    </button>
                  </div>
                )}

                {activeEqualModal !== 'SERVICE_REPORT' && activeEqualModal !== 'INCIDENTS' && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                    <div>
                      <strong>Work Order:</strong> {selectedOrder.orderNumber} (Job #{selectedOrder.jobNumber || '4051714'})
                    </div>
                    <div>
                      <strong>Equipment Tag:</strong> {scannedAssetTag}
                    </div>
                    <div>
                      <strong>SLA Targets:</strong> {selectedOrder.slaResponseHours}h Response /{' '}
                      {selectedOrder.slaResolutionHours}h Resolution
                    </div>
                    <div>
                      <strong>Pricing:</strong> AED {selectedOrder.baseLaborPrice.toFixed(2)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
