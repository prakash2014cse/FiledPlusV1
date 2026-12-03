import React, { useState } from 'react';
import {
  WorkOrder,
  WorkOrderStatus,
  Technician,
  Customer,
  Site,
  PriorityLevel
} from '../types/fsm';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  UserCheck,
  KeyRound,
  Navigation,
  Clock,
  CheckCircle2,
  XCircle,
  PauseCircle,
  Play,
  ArrowRight,
  Eye,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';

interface WorkOrdersHubViewProps {
  workOrders: WorkOrder[];
  technicians: Technician[];
  customers: Customer[];
  sites: Site[];
  canAdd: boolean;
  canEdit: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onOpenNewOrderModal: () => void;
  onSelectWorkOrder: (wo: WorkOrder) => void;
  onUpdateWorkOrder: (id: number, payload: Partial<WorkOrder>) => Promise<void>;
  onTransitionStatus: (id: number, status: WorkOrderStatus, reason?: string, techId?: number) => Promise<void>;
  onDeleteWorkOrder: (id: number) => Promise<void>;
}

const ALL_STATUSES: WorkOrderStatus[] = [
  'NEW',
  'SCHEDULED',
  'DISPATCHED',
  'ACCEPTED',
  'EN_ROUTE',
  'ON_SITE',
  'IN_PROGRESS',
  'ON_HOLD',
  'RESOLVED',
  'VERIFIED',
  'CLOSED',
  'CANCELLED'
];

export const WorkOrdersHubView: React.FC<WorkOrdersHubViewProps> = ({
  workOrders,
  technicians,
  customers,
  sites,
  canAdd,
  canEdit,
  canUpdate,
  canDelete,
  onOpenNewOrderModal,
  onSelectWorkOrder,
  onUpdateWorkOrder,
  onTransitionStatus,
  onDeleteWorkOrder
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [techFilter, setTechFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingOrder, setEditingOrder] = useState<WorkOrder | null>(null);
  const [reasonPrompt, setReasonPrompt] = useState<{
    woId: number;
    orderNumber: string;
    targetStatus: 'CANCELLED' | 'ON_HOLD';
    reason: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const filteredOrders = workOrders.filter(wo => {
    if (statusFilter !== 'ALL' && wo.status !== statusFilter) return false;
    if (priorityFilter !== 'ALL' && wo.priority !== priorityFilter) return false;
    if (techFilter === 'UNASSIGNED' && wo.assignedTechnicianId) return false;
    if (techFilter !== 'ALL' && techFilter !== 'UNASSIGNED' && wo.assignedTechnicianId !== Number(techFilter)) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const cust = customers.find(c => c.id === wo.customerId)?.companyName.toLowerCase() || '';
      const site = sites.find(s => s.id === wo.siteId)?.siteName.toLowerCase() || '';
      return (
        wo.orderNumber.toLowerCase().includes(q) ||
        wo.title.toLowerCase().includes(q) ||
        wo.requiredSkill.toLowerCase().includes(q) ||
        cust.includes(q) ||
        site.includes(q)
      );
    }
    return true;
  });

  const getNextLogicalStatuses = (current: WorkOrderStatus): WorkOrderStatus[] => {
    switch (current) {
      case 'NEW':
        return ['SCHEDULED', 'DISPATCHED', 'CANCELLED'];
      case 'SCHEDULED':
        return ['DISPATCHED', 'ACCEPTED', 'CANCELLED'];
      case 'DISPATCHED':
        return ['ACCEPTED', 'EN_ROUTE', 'CANCELLED'];
      case 'ACCEPTED':
        return ['EN_ROUTE', 'ON_HOLD', 'CANCELLED'];
      case 'EN_ROUTE':
        return ['ON_SITE', 'ON_HOLD', 'CANCELLED'];
      case 'ON_SITE':
        return ['IN_PROGRESS', 'ON_HOLD', 'CANCELLED'];
      case 'IN_PROGRESS':
        return ['RESOLVED', 'ON_HOLD', 'CANCELLED'];
      case 'ON_HOLD':
        return ['IN_PROGRESS', 'SCHEDULED', 'CANCELLED'];
      case 'RESOLVED':
        return ['VERIFIED', 'CLOSED', 'IN_PROGRESS'];
      case 'VERIFIED':
        return ['CLOSED'];
      case 'CLOSED':
        return [];
      case 'CANCELLED':
        return ['NEW'];
      default:
        return [];
    }
  };

  const getStatusStyle = (status: WorkOrderStatus) => {
    switch (status) {
      case 'NEW':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'SCHEDULED':
      case 'DISPATCHED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'ACCEPTED':
      case 'EN_ROUTE':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'ON_SITE':
      case 'IN_PROGRESS':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'ON_HOLD':
        return 'bg-orange-50 text-orange-800 border-orange-200';
      case 'RESOLVED':
      case 'VERIFIED':
      case 'CLOSED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'CANCELLED':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleQuickTransition = async (wo: WorkOrder, nextStatus: WorkOrderStatus) => {
    if (!canUpdate) return;
    if (nextStatus === 'CANCELLED' || nextStatus === 'ON_HOLD') {
      setReasonPrompt({
        woId: wo.id,
        orderNumber: wo.orderNumber,
        targetStatus: nextStatus,
        reason: nextStatus === 'ON_HOLD' ? 'Awaiting spare part delivery / customer approval' : 'Customer requested cancellation'
      });
      return;
    }
    await onTransitionStatus(wo.id, nextStatus, undefined, wo.assignedTechnicianId);
    notify(`${wo.orderNumber} transitioned to ${nextStatus}`);
  };

  const handleConfirmReasonTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reasonPrompt) return;
    await onTransitionStatus(reasonPrompt.woId, reasonPrompt.targetStatus, reasonPrompt.reason);
    notify(`${reasonPrompt.orderNumber} marked ${reasonPrompt.targetStatus}`);
    setReasonPrompt(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    await onUpdateWorkOrder(editingOrder.id, {
      title: editingOrder.title,
      description: editingOrder.description,
      priority: editingOrder.priority,
      requiredSkill: editingOrder.requiredSkill,
      baseLaborPrice: Number(editingOrder.baseLaborPrice),
      estimatedDurationMinutes: Number(editingOrder.estimatedDurationMinutes),
      assignedTechnicianId: editingOrder.assignedTechnicianId
    });
    notify(`Updated work order ${editingOrder.orderNumber}`);
    setEditingOrder(null);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 border border-slate-700 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Zuper & Urban Service Lifecycle / End-to-End Work Order Hub
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Work Orders & Lifecycle Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage work orders, assign or reassign technicians, trigger real-time state transitions, and verify customer sign-offs.
          </p>
        </div>

        {canAdd && (
          <button
            onClick={onOpenNewOrderModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Work Order</span>
          </button>
        )}
      </div>

      {/* Status Pipeline Strip */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-1.5 overflow-x-auto">
        <button
          onClick={() => setStatusFilter('ALL')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            statusFilter === 'ALL'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All Orders ({workOrders.length})
        </button>
        {ALL_STATUSES.map(st => {
          const count = workOrders.filter(w => w.status === st).length;
          return (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-blue-700 text-white shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/70'
              }`}
            >
              {st.replace('_', ' ')} ({count})
            </button>
          );
        })}
      </div>

      {/* Search & Secondary Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by WO #, title, customer, site, or required skill..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <select
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
            className="w-full p-2 rounded-lg border border-slate-300 font-medium bg-white"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical Priority</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>
        </div>

        <div>
          <select
            value={techFilter}
            onChange={e => setTechFilter(e.target.value)}
            className="w-full p-2 rounded-lg border border-slate-300 font-medium bg-white"
          >
            <option value="ALL">All Technicians</option>
            <option value="UNASSIGNED">Unassigned Pool Only</option>
            {technicians.map(t => (
              <option key={t.id} value={t.id}>
                {t.displayName} ({t.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Work Orders Cards / Interactive Table */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
            No work orders match the current filter criteria.
          </div>
        ) : (
          filteredOrders.map(wo => {
            const customer = customers.find(c => c.id === wo.customerId);
            const site = sites.find(s => s.id === wo.siteId);
            const assignedTech = technicians.find(t => t.id === wo.assignedTechnicianId);
            const nextStatuses = getNextLogicalStatuses(wo.status);

            return (
              <div
                key={wo.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:border-slate-300 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left Info */}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        onClick={() => onSelectWorkOrder(wo)}
                        className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200 cursor-pointer hover:bg-blue-100"
                      >
                        {wo.orderNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${getStatusStyle(
                          wo.status
                        )}`}
                      >
                        {wo.status}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          wo.priority === 'CRITICAL'
                            ? 'bg-red-100 text-red-800'
                            : wo.priority === 'HIGH'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {wo.priority}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                        <KeyRound className="w-3 h-3 text-blue-600" />
                        PIN: <strong className="text-slate-800">{wo.arrivalSecurityPin}</strong>
                      </span>
                      <span className="text-xs font-mono font-bold text-emerald-700">
                        ${wo.baseLaborPrice.toFixed(2)}
                      </span>
                    </div>

                    <h3
                      onClick={() => onSelectWorkOrder(wo)}
                      className="text-sm font-bold text-slate-900 hover:text-blue-700 cursor-pointer"
                    >
                      {wo.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>
                        <strong className="text-slate-700">{customer?.companyName}</strong> · {site?.siteName} ({site?.city})
                      </span>
                      <span>Skill: <strong className="text-slate-700">{wo.requiredSkill}</strong></span>
                      <span>Est: {wo.estimatedDurationMinutes} mins</span>
                    </div>

                    {wo.holdReason && wo.status === 'ON_HOLD' && (
                      <div className="text-[11px] text-orange-800 bg-orange-50 px-2.5 py-1 rounded border border-orange-200 inline-block">
                        <strong>On Hold Reason:</strong> {wo.holdReason}
                      </div>
                    )}
                    {wo.cancelledReason && wo.status === 'CANCELLED' && (
                      <div className="text-[11px] text-red-800 bg-red-50 px-2.5 py-1 rounded border border-red-200 inline-block">
                        <strong>Cancelled Reason:</strong> {wo.cancelledReason}
                      </div>
                    )}
                  </div>

                  {/* Right Controls: Technician Assignment + Status Transitions + CRUD */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-2.5 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                    {/* Technician Assignment Selector */}
                    <div className="flex items-center gap-2 text-xs">
                      <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-slate-500 font-medium">Technician:</span>
                      <select
                        disabled={!canUpdate && !canEdit}
                        value={wo.assignedTechnicianId || ''}
                        onChange={async e => {
                          const val = e.target.value ? Number(e.target.value) : undefined;
                          await onUpdateWorkOrder(wo.id, { assignedTechnicianId: val });
                          const tName = technicians.find(t => t.id === val)?.displayName || 'Unassigned';
                          notify(`Assigned ${wo.orderNumber} to ${tName}`);
                        }}
                        className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 font-semibold text-slate-800 cursor-pointer"
                      >
                        <option value="">-- Unassigned --</option>
                        {technicians.map(t => (
                          <option key={t.id} value={t.id}>
                            {t.displayName} ({t.ratingAverage}★ · {t.status})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quick Workflow Transition Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {canUpdate &&
                        nextStatuses.map(nextSt => (
                          <button
                            key={nextSt}
                            onClick={() => handleQuickTransition(wo, nextSt)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                              nextSt === 'CANCELLED'
                                ? 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                                : nextSt === 'ON_HOLD'
                                ? 'bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200'
                                : nextSt === 'RESOLVED' || nextSt === 'VERIFIED' || nextSt === 'CLOSED'
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                          >
                            <ArrowRight className="w-3 h-3" />
                            <span>{nextSt.replace('_', ' ')}</span>
                          </button>
                        ))}

                      <button
                        onClick={() => onSelectWorkOrder(wo)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        title="Inspect Work Order & Audit Trail"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {canEdit && (
                        <button
                          onClick={() => setEditingOrder({ ...wo })}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-blue-700 cursor-pointer"
                          title="Edit Work Order"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {canDelete && (
                        <button
                          onClick={async () => {
                            await onDeleteWorkOrder(wo.id);
                            notify(`Deleted work order ${wo.orderNumber}`);
                          }}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                          title="Delete Work Order"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Hold / Cancel Reason Modal */}
      {reasonPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form
            onSubmit={handleConfirmReasonTransition}
            className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl p-5 space-y-4 text-xs"
          >
            <h3 className="text-base font-bold text-slate-900">
              Confirm {reasonPrompt.targetStatus} — {reasonPrompt.orderNumber}
            </h3>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Reason / Audit Note *
              </label>
              <textarea
                rows={3}
                required
                value={reasonPrompt.reason}
                onChange={e => setReasonPrompt({ ...reasonPrompt, reason: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-medium"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReasonPrompt(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
              >
                Back
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer"
              >
                Confirm {reasonPrompt.targetStatus}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Work Order Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Edit {editingOrder.orderNumber}
              </h3>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Title</label>
              <input
                type="text"
                required
                value={editingOrder.title}
                onChange={e => setEditingOrder({ ...editingOrder, title: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300 font-medium"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Description</label>
              <textarea
                rows={3}
                value={editingOrder.description}
                onChange={e => setEditingOrder({ ...editingOrder, description: e.target.value })}
                className="w-full p-2 rounded-lg border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Priority</label>
                <select
                  value={editingOrder.priority}
                  onChange={e =>
                    setEditingOrder({ ...editingOrder, priority: e.target.value as PriorityLevel })
                  }
                  className="w-full p-2 rounded-lg border border-slate-300"
                >
                  <option value="CRITICAL">CRITICAL</option>
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Base Labor ($)</label>
                <input
                  type="number"
                  value={editingOrder.baseLaborPrice}
                  onChange={e =>
                    setEditingOrder({ ...editingOrder, baseLaborPrice: Number(e.target.value) })
                  }
                  className="w-full p-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Duration (Mins)</label>
                <input
                  type="number"
                  value={editingOrder.estimatedDurationMinutes}
                  onChange={e =>
                    setEditingOrder({
                      ...editingOrder,
                      estimatedDurationMinutes: Number(e.target.value)
                    })
                  }
                  className="w-full p-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
