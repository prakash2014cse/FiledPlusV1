import React, { useState, useRef, useEffect } from 'react';
import {
  WorkOrder,
  WorkOrderStatus,
  Technician,
  Customer,
  Site,
  ChecklistItem,
  ServicePartUsed
} from '../types/fsm';
import {
  Navigation,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Wifi,
  WifiOff,
  RefreshCw,
  MapPin,
  Star,
  KeyRound,
  PhoneCall,
  PauseCircle,
  XCircle,
  Play,
  UserCheck
} from 'lucide-react';

interface TechnicianMobileViewProps {
  currentTech: Technician;
  allTechnicians: Technician[];
  onSelectTechnician: (techId: number) => void;
  workOrders: WorkOrder[];
  customers: Customer[];
  sites: Site[];
  onUpdateWorkOrderStatus: (
    woId: number,
    newStatus: WorkOrderStatus,
    notes?: string,
    techId?: number
  ) => Promise<void>;
  onAssignToMe: (woId: number, techId: number) => Promise<void>;
  onSubmitChecklist: (
    woId: number,
    data: {
      checklist: ChecklistItem[];
      beforePhotos: string[];
      afterPhotos: string[];
      partsUsed: ServicePartUsed[];
      signatoryName: string;
      signatureDataUrl: string;
      customerRating: number;
      customerFeedbackTags: string[];
      serviceFee: number;
      notes: string;
      clientOperationId: string;
      verifiedSecurityPin: string;
    }
  ) => Promise<void>;
}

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
  const [jobTab, setJobTab] = useState<'MY_JOBS' | 'OPEN_POOL' | 'COMPLETED'>('MY_JOBS');

  const myActiveJobs = workOrders.filter(
    w =>
      w.assignedTechnicianId === currentTech?.id &&
      !['RESOLVED', 'VERIFIED', 'CLOSED', 'CANCELLED'].includes(w.status)
  );
  const openPoolJobs = workOrders.filter(w => w.status === 'NEW' || !w.assignedTechnicianId);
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

  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(
    myActiveJobs[0]?.id || workOrders[0]?.id || null
  );

  // Sync selectedOrder with fresh workOrders array
  const selectedOrder =
    workOrders.find(w => w.id === selectedOrderId) ||
    displayedJobs[0] ||
    workOrders[0] ||
    null;

  useEffect(() => {
    if (displayedJobs.length > 0 && (!selectedOrder || !displayedJobs.some(j => j.id === selectedOrder.id))) {
      setSelectedOrderId(displayedJobs[0].id);
    }
  }, [currentTech?.id, jobTab, workOrders.length]);

  // Offline Sync Queue State
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [offlineQueue, setOfflineQueue] = useState<any[]>([]);

  // Urban Company Arrival Security PIN State
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Cancel / Hold Reason State
  const [actionPrompt, setActionPrompt] = useState<{
    targetStatus: 'ON_HOLD' | 'CANCELLED' | 'NEW';
    reason: string;
  } | null>(null);

  // Urban Company Categorized Service Checklist
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    {
      id: '1',
      category: 'SAFETY',
      label: 'Lockout / Tagout (LOTO) electrical isolation verified',
      required: true,
      checked: true
    },
    {
      id: '2',
      category: 'SAFETY',
      label: 'PPE (insulated gloves, arc-flash face shield) worn',
      required: true,
      checked: true
    },
    {
      id: '3',
      category: 'DIAGNOSTICS',
      label: 'Suction & discharge pressure differential gauge test',
      required: true,
      checked: true
    },
    {
      id: '4',
      category: 'PROCEDURE',
      label: 'Replaced thermal sensor & calibrated control loop',
      required: true,
      checked: true
    },
    {
      id: '5',
      category: 'VERIFICATION',
      label: 'Final operational run test: Zero thermal or vibration anomaly',
      required: true,
      checked: true
    }
  ]);

  const [beforePhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80'
  ]);
  const [afterPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=400&q=80'
  ]);

  const [partsUsed] = useState<ServicePartUsed[]>([
    {
      partCode: 'TXV-DANFOSS-04',
      partName: 'Danfoss Thermal Expansion Valve Probe',
      quantity: 1,
      unitPrice: 48.0
    },
    {
      partCode: 'R410A-LUBE',
      partName: 'POE Synthetic Refrigerant Lubricant (1L)',
      quantity: 1,
      unitPrice: 17.5
    }
  ]);

  const [customerRating, setCustomerRating] = useState<number>(5);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'On-time arrival',
    'Expert explanation',
    'Clean workspace'
  ]);
  const [signatoryName, setSignatoryName] = useState<string>('Arthur Pendelton');
  const [hasSignature, setHasSignature] = useState<boolean>(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [syncSuccessToast, setSyncSuccessToast] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawing = useRef<boolean>(false);

  const showToast = (msg: string) => {
    setSyncSuccessToast(msg);
    setTimeout(() => setSyncSuccessToast(null), 3500);
  };

  // Initialize signature canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
  }, [selectedOrder?.status, selectedOrder?.id]);

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    isDrawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setHasSignature(true);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleToggleChecklist = (id: string) => {
    setChecklist(prev =>
      prev.map(item => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleToggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  // Urban Company Arrival PIN Verification Check
  const handleVerifyPin = async () => {
    if (!selectedOrder) return;
    if (enteredPin.trim() === selectedOrder.arrivalSecurityPin) {
      setPinError(null);
      await onUpdateWorkOrderStatus(
        selectedOrder.id,
        'ON_SITE',
        `Verified site arrival with customer security PIN ${enteredPin}`,
        currentTech.id
      );
      setEnteredPin('');
      showToast('Security PIN Verified! Status updated to ON_SITE.');
    } else {
      setPinError(
        `Invalid Security PIN. Ask customer for 4-digit code (Customer PIN: ${selectedOrder.arrivalSecurityPin}).`
      );
    }
  };

  // State Transitions
  const handleTransition = async (newStatus: WorkOrderStatus, notes?: string) => {
    if (!selectedOrder) return;

    if (isOffline) {
      const op = {
        type: 'STATUS_TRANSITION',
        workOrderId: selectedOrder.id,
        newStatus,
        timestamp: new Date().toISOString()
      };
      setOfflineQueue(prev => [...prev, op]);
      await onUpdateWorkOrderStatus(selectedOrder.id, newStatus, notes, currentTech.id);
      showToast(`Offline Mode: ${newStatus} queued locally for sync.`);
      return;
    }

    await onUpdateWorkOrderStatus(selectedOrder.id, newStatus, notes, currentTech.id);
    showToast(`Order ${selectedOrder.orderNumber} updated to ${newStatus}`);
  };

  const handleConfirmPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !actionPrompt) return;
    await handleTransition(actionPrompt.targetStatus, actionPrompt.reason);
    setActionPrompt(null);
  };

  // Resolve & Submit Checklist
  const handleSubmitJob = async () => {
    if (!selectedOrder) return;
    setValidationError(null);

    const uncheckedRequired = checklist.filter(c => c.required && !c.checked);
    if (uncheckedRequired.length > 0) {
      setValidationError(`Mandatory item incomplete: "${uncheckedRequired[0].label}".`);
      return;
    }

    if (!signatoryName.trim()) {
      setValidationError('Customer signatory name is required.');
      return;
    }

    const canvas = canvasRef.current;
    const signatureDataUrl = canvas ? canvas.toDataURL() : '';
    const partsTotal = partsUsed.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
    const totalServiceFee = selectedOrder.baseLaborPrice + partsTotal;

    const submissionPayload = {
      checklist,
      beforePhotos,
      afterPhotos,
      partsUsed,
      signatoryName,
      signatureDataUrl,
      customerRating,
      customerFeedbackTags: selectedTags,
      serviceFee: totalServiceFee,
      notes: 'Job completed to factory specification. Customer inspected unit operation and signed verification.',
      clientOperationId: 'OP-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
      verifiedSecurityPin: selectedOrder.arrivalSecurityPin
    };

    if (isOffline) {
      setOfflineQueue(prev => [
        ...prev,
        { type: 'CHECKLIST_SUBMIT', workOrderId: selectedOrder.id, payload: submissionPayload }
      ]);
    }

    await onSubmitChecklist(selectedOrder.id, submissionPayload);
    showToast(`Job ${selectedOrder.orderNumber} resolved with ${customerRating}★ rating!`);
  };

  const handleProcessSync = () => {
    if (offlineQueue.length === 0) return;
    showToast(`Synchronized ${offlineQueue.length} queued partner actions to API!`);
    setOfflineQueue([]);
  };

  if (!currentTech) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        No technicians available in this tenant. Create a technician first.
      </div>
    );
  }

  const customer = customers.find(c => c.id === selectedOrder?.customerId);
  const site = sites.find(s => s.id === selectedOrder?.siteId);
  const completedCount = checklist.filter(c => c.checked).length;
  const checklistPercent = Math.round((completedCount / checklist.length) * 100);

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-[760px] flex flex-col text-slate-900 pb-16 font-sans border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Toast Alert */}
      {syncSuccessToast && (
        <div className="sticky top-2 z-50 mx-4 mt-2 bg-slate-900 text-white p-3 rounded-xl shadow-xl flex items-center gap-2 text-xs font-semibold border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{syncSuccessToast}</span>
        </div>
      )}

      {/* Multi-Technician Partner Header */}
      <div className="bg-slate-950 text-white px-4 py-3.5 space-y-2.5 sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-xs border border-slate-700">
              {currentTech.displayName
                .split(' ')
                .map(n => n[0])
                .join('')}
            </div>
            <div>
              <div className="text-xs font-bold flex items-center gap-1.5">
                <span>{currentTech.displayName}</span>
                <span className="flex items-center text-[10px] text-amber-400 font-mono font-bold bg-amber-400/10 px-1.5 py-0.2 rounded">
                  <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400 mr-0.5" />
                  {currentTech.ratingAverage}
                </span>
              </div>
              <div className="text-[10px] text-slate-400">
                {currentTech.code} · {currentTech.status} · {currentTech.completedJobsCount} Jobs
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsOffline(!isOffline)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
              isOffline
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
            }`}
          >
            {isOffline ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
            <span>{isOffline ? 'Offline' : 'Online'}</span>
          </button>
        </div>

        {/* Multi-Technician Login Switcher inside Mobile App */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800 text-[11px]">
          <UserCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span className="text-slate-400 whitespace-nowrap">Switch Technician:</span>
          <select
            value={currentTech.id}
            onChange={e => onSelectTechnician(Number(e.target.value))}
            className="flex-1 bg-slate-900 text-white font-semibold px-2 py-1 rounded-lg border border-slate-700 text-[11px] cursor-pointer"
          >
            {allTechnicians.map(t => (
              <option key={t.id} value={t.id}>
                {t.displayName} ({t.status} · {t.territory})
              </option>
            ))}
          </select>
        </div>
      </div>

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
                    <span className="text-[10px] font-mono font-bold text-emerald-700">
                      ${wo.baseLaborPrice.toFixed(0)}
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
                {selectedOrder.orderNumber}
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

            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">
                  Estimated Travel
                </span>
                <span className="font-mono font-bold text-slate-800 flex items-center gap-1">
                  <Navigation className="w-3 h-3 text-blue-600" />
                  {selectedOrder.travelEstimateMins}m ({selectedOrder.travelDistanceMiles} mi)
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block font-medium">
                  Partner Payout
                </span>
                <span className="font-mono font-bold text-emerald-700 text-sm">
                  ${selectedOrder.baseLaborPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">
                    {customer?.companyName} — {site?.siteName}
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

          {/* Urban Company Security PIN Verification Card (When EN_ROUTE) */}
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
                  Verify & Check In On-Site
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
              {/* Unassigned order in Open Pool -> Claim & Accept */}
              {(selectedOrder.status === 'NEW' || !selectedOrder.assignedTechnicianId) && (
                <button
                  onClick={async () => {
                    await onAssignToMe(selectedOrder.id, currentTech.id);
                    setJobTab('MY_JOBS');
                    showToast(`Claimed ${selectedOrder.orderNumber} for ${currentTech.displayName}!`);
                  }}
                  className="col-span-2 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold cursor-pointer"
                >
                  Claim & Accept Job from Pool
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
                <>
                  <button
                    onClick={() => handleTransition('EN_ROUTE', 'Started travel to site')}
                    className="col-span-2 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>Start Travel (En Route)</span>
                  </button>
                </>
              )}

              {selectedOrder.status === 'ON_SITE' && (
                <button
                  onClick={() => handleTransition('IN_PROGRESS', 'Started equipment diagnostics')}
                  className="col-span-2 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>Start Service & Diagnostics</span>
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

              {/* Hold & Cancel buttons for active jobs */}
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
                  <span>Service Completed & Customer Verified</span>
                </div>
              )}
            </div>

            {/* Inline Reason Confirmation Prompt */}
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
                  ></div>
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
                  <span>Client Rating & Sign-Off</span>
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
                  <span>Complete Job & Submit Sign-Off</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
