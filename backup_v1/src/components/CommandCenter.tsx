import React, { useState } from 'react';
import { WorkOrder, Technician, Customer, Site } from '../types/fsm';
import { AlertTriangle, Clock, CheckCircle2, Users, MapPin, ArrowUpRight, Filter } from 'lucide-react';

interface CommandCenterProps {
  workOrders: WorkOrder[];
  technicians: Technician[];
  customers: Customer[];
  sites: Site[];
  onSelectWorkOrder: (wo: WorkOrder) => void;
  onNavigateToDispatch: () => void;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({
  workOrders,
  technicians,
  customers,
  sites,
  onSelectWorkOrder,
  onNavigateToDispatch
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Compute metrics with tabular precision
  const openOrders = workOrders.filter(w => !['VERIFIED', 'CLOSED', 'CANCELLED'].includes(w.status));
  const criticalOrders = workOrders.filter(w => w.priority === 'CRITICAL' && w.status !== 'RESOLVED');
  const availableTechs = technicians.filter(t => t.status === 'AVAILABLE');

  const filteredOrders = workOrders.filter(wo => {
    if (filterStatus === 'ALL') return true;
    if (filterStatus === 'CRITICAL') return wo.priority === 'CRITICAL';
    if (filterStatus === 'UNASSIGNED') return wo.status === 'NEW';
    return wo.status === filterStatus;
  });

  const getPriorityBadgeClass = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return 'text-red-700 bg-red-50 border-red-200';
      case 'HIGH':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'MEDIUM':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'NEW':
        return 'text-purple-700 bg-purple-50 border-purple-200';
      case 'SCHEDULED':
      case 'DISPATCHED':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'IN_PROGRESS':
      case 'ON_SITE':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'RESOLVED':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Operations Console / Overview
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Command Center Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-mono">
            SLA Horizon: Next 24h
          </span>
          <button
            onClick={onNavigateToDispatch}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
          >
            <span>Open Scheduling Board</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Active Work Orders */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Active Work Orders</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
            {openOrders.length}
          </div>
          <div className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
            <span className="text-red-600 font-semibold">{criticalOrders.length} Critical Priority</span>
            <span>·</span>
            <span>{workOrders.filter(w => w.status === 'NEW').length} Unassigned</span>
          </div>
        </div>

        {/* KPI 2: SLA Response Compliance */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>SLA Response Compliance</span>
            <Clock className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
            96.8%
          </div>
          <div className="text-xs text-slate-500 mt-2">
            Target &gt; 95.0% · Average response time: 24 mins
          </div>
        </div>

        {/* KPI 3: Fleet Availability */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>Field Fleet Status</span>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
            {availableTechs.length}/{technicians.length}
          </div>
          <div className="text-xs text-slate-500 mt-2">
            {availableTechs.length} Available for dispatch · Active shift
          </div>
        </div>

        {/* KPI 4: First-Time Fix Rate */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
            <span>First-Time Fix Rate (FTFR)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 font-mono tracking-tight">
            89.4%
          </div>
          <div className="text-xs text-slate-500 mt-2">
            14-day revisit window window · 42 jobs sampled
          </div>
        </div>
      </div>

      {/* Main Grid: Work Order Queue & Territory Telemetry Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Work Order Dispatch Queue (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Header & Filter Controls */}
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Work Order Operations Queue
              </h2>
              <p className="text-xs text-slate-500">
                Filtered strictly by active tenant isolation scope
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-xs">
              <button
                onClick={() => setFilterStatus('ALL')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterStatus === 'ALL'
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({workOrders.length})
              </button>
              <button
                onClick={() => setFilterStatus('CRITICAL')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterStatus === 'CRITICAL'
                    ? 'bg-red-700 text-white font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Critical ({criticalOrders.length})
              </button>
              <button
                onClick={() => setFilterStatus('UNASSIGNED')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterStatus === 'UNASSIGNED'
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Unassigned ({workOrders.filter(w => w.status === 'NEW').length})
              </button>
              <button
                onClick={() => setFilterStatus('RESOLVED')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterStatus === 'RESOLVED'
                    ? 'bg-emerald-700 text-white font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Resolved ({workOrders.filter(w => w.status === 'RESOLVED').length})
              </button>
            </div>
          </div>

          {/* Table List */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer & Site</th>
                  <th className="py-3 px-4">Work Order Title</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Assigned Tech</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-400">
                      No work orders matching selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((wo) => {
                    const customer = customers.find(c => c.id === wo.customerId);
                    const site = sites.find(s => s.id === wo.siteId);
                    const tech = technicians.find(t => t.id === wo.assignedTechnicianId);

                    return (
                      <tr
                        key={wo.id}
                        onClick={() => onSelectWorkOrder(wo)}
                        className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-blue-700">
                          {wo.orderNumber}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{customer?.companyName}</div>
                          <div className="text-[11px] text-slate-500">{site?.siteName}</div>
                        </td>
                        <td className="py-3 px-4 max-w-xs truncate font-medium text-slate-800" title={wo.title}>
                          {wo.title}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityBadgeClass(wo.priority)}`}>
                            {wo.priority}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusBadgeClass(wo.status)}`}>
                            {wo.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-700">
                          {tech ? (
                            <span className="text-slate-900">{tech.displayName}</span>
                          ) : (
                            <span className="text-slate-400 italic">Unassigned</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectWorkOrder(wo);
                            }}
                            className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Fleet Live Locations & Territory Dispatch (1 col) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h2 className="text-sm font-bold text-slate-900">
                Territory Fleet Telemetry
              </h2>
              <span className="text-[11px] font-mono text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                GPS Active
              </span>
            </div>

            {/* Simulated Live Territory Visualizer */}
            <div className="relative h-44 bg-slate-900 rounded-lg overflow-hidden border border-slate-800 p-3 mb-4">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>
              
              <div className="relative z-10 flex justify-between text-[11px] text-slate-400">
                <span className="font-mono">BAY AREA DISPATCH MAP</span>
                <span className="font-mono">WGS-84</span>
              </div>

              {/* Technician Markers on map */}
              {technicians.map((t, idx) => (
                <div
                  key={t.id}
                  style={{
                    top: `${30 + idx * 28}%`,
                    left: `${25 + idx * 30}%`
                  }}
                  className="absolute z-20 flex items-center gap-1.5 transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                >
                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow-md">
                    {idx + 1}
                  </div>
                  <div className="bg-slate-900/90 text-white text-[10px] px-2 py-0.5 rounded shadow border border-slate-700 whitespace-nowrap">
                    {t.displayName}
                  </div>
                </div>
              ))}
            </div>

            {/* Technician List */}
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-600">Active Field Personnel</div>
              {technicians.map((t) => (
                <div key={t.id} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{t.displayName}</div>
                    <div className="text-[11px] text-slate-500">{t.territory}</div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                      {t.status}
                    </span>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-mono">{t.lastLocationTime}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4">
            <button
              onClick={onNavigateToDispatch}
              className="w-full py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold text-center transition-colors shadow-sm"
            >
              Open Gantt Dispatch Timeline
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
