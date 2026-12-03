import React, { useState } from 'react';
import { WorkOrder, Technician, Customer, Site, Assignment } from '../types/fsm';
import {
  Clock,
  Calendar,
  Check,
  AlertOctagon,
  UserCheck,
  ShieldAlert,
  Star,
  Zap,
  Navigation,
  Compass,
  DollarSign,
  Search,
  SlidersHorizontal
} from 'lucide-react';

interface DispatchBoardProps {
  workOrders: WorkOrder[];
  technicians: Technician[];
  customers: Customer[];
  sites: Site[];
  assignments: Assignment[];
  onBookAssignment: (
    workOrderId: number,
    technicianId: number,
    startHour: number,
    durationHours: number
  ) => Promise<{ success: boolean; error?: string }>;
  onSelectWorkOrder: (wo: WorkOrder) => void;
}

export const DispatchBoard: React.FC<DispatchBoardProps> = ({
  workOrders,
  technicians,
  customers,
  sites,
  assignments,
  onBookAssignment,
  onSelectWorkOrder
}) => {
  const [selectedUnassignedWo, setSelectedUnassignedWo] = useState<WorkOrder | null>(null);
  const [selectedTechId, setSelectedTechId] = useState<number>(technicians[0]?.id || 1);
  const [selectedStartHour, setSelectedStartHour] = useState<number>(9);
  const [selectedDurationHours, setSelectedDurationHours] = useState<number>(2);
  const [conflictModalMessage, setConflictModalMessage] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterPriority, setFilterPriority] = useState<string>('ALL');

  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
  
  const unassignedOrders = workOrders.filter(w => {
    if (w.status !== 'NEW') return false;
    if (filterPriority !== 'ALL' && w.priority !== filterPriority) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        w.orderNumber.toLowerCase().includes(q) ||
        w.title.toLowerCase().includes(q) ||
        w.requiredSkill.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const formatHour = (hour: number) => {
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${ampm}`;
  };

  const handleExecuteBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnassignedWo) return;

    const result = await onBookAssignment(
      selectedUnassignedWo.id,
      selectedTechId,
      selectedStartHour,
      selectedDurationHours
    );

    if (result.success) {
      setSuccessToast(`Dispatched ${selectedUnassignedWo.orderNumber} to ${technicians.find(t => t.id === selectedTechId)?.displayName}!`);
      setSelectedUnassignedWo(null);
      setTimeout(() => setSuccessToast(null), 4000);
    } else {
      setConflictModalMessage(result.error || 'Booking conflict detected');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast notifications */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-emerald-700 animate-in fade-in slide-in-from-bottom-4">
          <Check className="w-5 h-5 text-emerald-300" />
          <span className="text-xs font-semibold">{successToast}</span>
        </div>
      )}

      {/* Conflict Error Modal (Simulates SQL Server sp_getapplock transaction rollback) */}
      {conflictModalMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full border border-red-200 shadow-2xl p-6">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-4">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Dispatch Concurrency Conflict
            </h3>
            <div className="text-xs text-red-600 font-mono mb-3">
              SQL Server 2022 · Exclusive Lock Violation (sys.sp_getapplock)
            </div>
            <p className="text-xs text-slate-600 leading-relaxed bg-red-50 p-3 rounded-lg border border-red-100 mb-5">
              {conflictModalMessage}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConflictModalMessage(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold"
              >
                Acknowledge & Adjust Time Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header with Zuper-Style Quick Metrics */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Operations & Dispatch / Intelligent Timeline
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Intelligent Dispatch Board</span>
            <span className="text-xs font-mono font-medium text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Live Auto-Routing Active
            </span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 font-mono">
            <ShieldAlert className="w-3.5 h-3.5 text-blue-600" />
            <span>Concurrency Lock: sp_getapplock</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Unassigned Work Order Backlog (1 col) - Zuper & Urban Company Style */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Unassigned Orders ({unassignedOrders.length})
              </h2>
              <span className="text-[11px] text-slate-500">
                Sorted by SLA Urgency
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
              Zuper Smart Match
            </span>
          </div>

          {/* Search & Filter Bar */}
          <div className="space-y-2 mb-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search orders, skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-8 pr-2 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-1 overflow-x-auto pb-1 text-[10px] font-semibold">
              {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map((p) => (
                <button
                  key={p}
                  onClick={() => setFilterPriority(p)}
                  className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap ${
                    filterPriority === p ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Order Cards */}
          <div className="space-y-3 overflow-y-auto max-h-[580px] pr-1">
            {unassignedOrders.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                All work orders currently dispatched!
              </div>
            ) : (
              unassignedOrders.map((wo) => {
                const customer = customers.find(c => c.id === wo.customerId);
                const isSelected = selectedUnassignedWo?.id === wo.id;

                return (
                  <div
                    key={wo.id}
                    onClick={() => {
                      setSelectedUnassignedWo(wo);
                      setSelectedDurationHours(Math.max(1, Math.round(wo.estimatedDurationMinutes / 60)));
                    }}
                    className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/80 shadow-md ring-1 ring-blue-500'
                        : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/60 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono font-bold text-blue-700">
                        {wo.orderNumber}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        wo.priority === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {wo.priority}
                      </span>
                    </div>

                    <div className="font-bold text-slate-900 mb-1 line-clamp-1">
                      {wo.title}
                    </div>

                    <div className="text-slate-500 text-[11px] mb-2 truncate">
                      {customer?.companyName}
                    </div>

                    {/* Zuper & Urban Company Match Metadata Strip */}
                    <div className="grid grid-cols-2 gap-1.5 py-1.5 px-2 bg-slate-50 rounded-lg border border-slate-100 text-[10px] mb-2">
                      <div className="flex items-center gap-1 text-emerald-700 font-bold">
                        <Zap className="w-3 h-3 text-emerald-600" />
                        <span>{wo.skillMatchScore}% Skill Match</span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-600 font-mono justify-end">
                        <Navigation className="w-2.5 h-2.5 text-blue-500" />
                        <span>{wo.travelEstimateMins}m · {wo.travelDistanceMiles}mi</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                      <span className="font-semibold text-slate-700">{wo.requiredSkill}</span>
                      <span className="font-mono font-bold text-slate-900">${wo.baseLaborPrice.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Timeline Scheduling Grid & Booking Form (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          {/* Booking Action Bar (Shown when an unassigned work order is selected) */}
          {selectedUnassignedWo && (
            <form onSubmit={handleExecuteBooking} className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5 shadow-sm animate-in fade-in">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-blue-100">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-700 text-white flex items-center justify-center text-xs font-bold">
                    ✓
                  </div>
                  <div>
                    <span className="text-xs font-bold text-blue-900">
                      Smart Dispatch for {selectedUnassignedWo.orderNumber}
                    </span>
                    <div className="text-[11px] text-slate-600 truncate max-w-md">
                      {selectedUnassignedWo.title} · {selectedUnassignedWo.requiredSkill}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUnassignedWo(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
                >
                  Cancel Selection
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Assigned Partner / Tech</label>
                  <select
                    value={selectedTechId}
                    onChange={(e) => setSelectedTechId(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-medium focus:ring-1 focus:ring-blue-500"
                  >
                    {technicians.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.displayName} ({t.ratingAverage}★ · {t.currentWorkloadHours}h booked)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Start Time Slot</label>
                  <select
                    value={selectedStartHour}
                    onChange={(e) => setSelectedStartHour(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono font-medium focus:ring-1 focus:ring-blue-500"
                  >
                    {hours.map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Duration Window</label>
                  <select
                    value={selectedDurationHours}
                    onChange={(e) => setSelectedDurationHours(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-mono font-medium focus:ring-1 focus:ring-blue-500"
                  >
                    <option value={1}>1.0 Hour</option>
                    <option value={2}>2.0 Hours</option>
                    <option value={3}>3.0 Hours</option>
                    <option value={4}>4.0 Hours</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold text-xs transition-all shadow-md active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Confirm & Lock Schedule</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Interactive Gantt Timeline - Zuper Style */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Daily Workforce Timeline & Capacity
                </h2>
                <p className="text-xs text-slate-500">
                  Visual capacity management with automatic conflict detection
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-3 h-3 rounded bg-blue-700"></span> Dispatched
                </span>
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-3 h-3 rounded bg-emerald-600"></span> Completed
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[820px]">
                {/* Timeline Header (Hours) */}
                <div className="grid grid-cols-12 bg-slate-100 border-b border-slate-200 text-xs font-semibold text-slate-500 py-2.5">
                  <div className="col-span-3 px-4">Field Partner & Workload</div>
                  {hours.map((h) => (
                    <div key={h} className="col-span-1 text-center font-mono text-[11px]">
                      {h}:00
                    </div>
                  ))}
                </div>

                {/* Technician Rows */}
                <div className="divide-y divide-slate-100">
                  {technicians.map((tech) => {
                    const techAssignments = assignments.filter(a => a.technicianId === tech.id);
                    const workloadPercent = Math.min(100, Math.round((tech.currentWorkloadHours / tech.maxDailyHours) * 100));

                    return (
                      <div key={tech.id} className="grid grid-cols-12 items-center py-4 hover:bg-slate-50/70 transition-colors">
                        {/* Technician Profile Column with Urban Company / Zuper Partner Badging */}
                        <div className="col-span-3 px-4">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-900">{tech.displayName}</span>
                            <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                              <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                              {tech.ratingAverage}
                            </span>
                          </div>
                          
                          <div className="text-[11px] text-slate-500 truncate mb-1.5">
                            {tech.territory}
                          </div>

                          {/* Workload Capacity Meter */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                              <span>Cap: {tech.currentWorkloadHours}h/{tech.maxDailyHours}h</span>
                              <span>{workloadPercent}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${workloadPercent}%` }}
                                className={`h-full rounded-full ${
                                  workloadPercent > 80 ? 'bg-amber-500' : 'bg-blue-600'
                                }`}
                              ></div>
                            </div>
                          </div>
                        </div>

                        {/* 10 Hourly Slots Container */}
                        <div className="col-span-9 grid grid-cols-10 relative h-16 items-center px-1">
                          {/* Hour Grid Lines */}
                          {hours.map((h) => (
                            <div key={h} className="border-r border-slate-100 h-full flex items-center justify-center">
                              {/* Background slot */}
                            </div>
                          ))}

                          {/* Render Booked Assignment Blocks */}
                          {techAssignments.map((assignment) => {
                            const wo = workOrders.find(w => w.id === assignment.workOrderId);
                            const customer = customers.find(c => c.id === wo?.customerId);
                            const startColIndex = assignment.startHour - 8;
                            const widthPercent = (assignment.durationHours / 10) * 100;
                            const leftPercent = (startColIndex / 10) * 100;

                            return (
                              <div
                                key={assignment.id}
                                onClick={() => wo && onSelectWorkOrder(wo)}
                                style={{
                                  left: `${leftPercent}%`,
                                  width: `${widthPercent}%`
                                }}
                                className={`absolute top-1 bottom-1 p-2 rounded-xl text-white shadow-md cursor-pointer transition-all hover:scale-[1.01] hover:z-20 overflow-hidden flex flex-col justify-center ${
                                  wo?.status === 'RESOLVED'
                                    ? 'bg-gradient-to-r from-emerald-600 to-teal-700'
                                    : 'bg-gradient-to-r from-blue-700 to-indigo-800'
                                }`}
                                title={`${wo?.orderNumber}: ${wo?.title} (${customer?.companyName})`}
                              >
                                <div className="flex items-center justify-between font-mono font-bold text-[11px] leading-tight truncate">
                                  <span>{wo?.orderNumber}</span>
                                  <span className="text-[9px] opacity-80">{assignment.travelDurationMins}m travel</span>
                                </div>
                                <div className="text-[10px] opacity-90 truncate font-semibold">
                                  {customer?.companyName}
                                </div>
                                <div className="text-[9px] opacity-75 truncate">
                                  {wo?.requiredSkill}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
