import React, { useState } from 'react';
import { WorkOrder, Customer, Site, Technician, AuditLog } from '../types/fsm';
import { X, Clock, MapPin, ShieldCheck, Camera, PenTool, History, Star, KeyRound, DollarSign } from 'lucide-react';

interface WorkOrderDetailModalProps {
  workOrder: WorkOrder | null;
  customer?: Customer;
  site?: Site;
  technician?: Technician;
  auditLogs: AuditLog[];
  onClose: () => void;
}

export const WorkOrderDetailModal: React.FC<WorkOrderDetailModalProps> = ({
  workOrder,
  customer,
  site,
  technician,
  auditLogs,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'checklist' | 'audit'>('overview');

  if (!workOrder) return null;

  const relevantLogs = auditLogs.filter(
    l => l.entityType === 'WorkOrder' && l.entityId === workOrder.id
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded">
                {workOrder.orderNumber}
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                workOrder.priority === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {workOrder.priority} PRIORITY
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-800">
                {workOrder.status}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900 leading-snug">
              {workOrder.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-slate-200 px-5 bg-white text-xs font-semibold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 border-b-2 mr-6 transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Overview & Pricing
          </button>
          <button
            onClick={() => setActiveTab('checklist')}
            className={`py-3 border-b-2 mr-6 transition-all cursor-pointer ${
              activeTab === 'checklist'
                ? 'border-blue-600 text-blue-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Urban Service Verification
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`py-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'audit'
                ? 'border-blue-600 text-blue-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Security Audit Trail ({relevantLogs.length})
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div>
                <div className="text-slate-500 font-semibold mb-1">Scope of Work</div>
                <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                  {workOrder.description}
                </p>
              </div>

              {/* Pricing & Zuper Travel Strip */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-slate-500 font-semibold mb-1">Labor & Rate Estimate</div>
                  <div className="text-base font-extrabold text-slate-900 font-mono">
                    ${workOrder.baseLaborPrice.toFixed(2)}
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">
                    Est. Duration: {workOrder.estimatedDurationMinutes} mins · {workOrder.requiredSkill}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-slate-500 font-semibold mb-1">Arrival Security PIN</div>
                  <div className="text-base font-extrabold text-blue-700 font-mono tracking-widest flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-blue-600" />
                    <span>{workOrder.arrivalSecurityPin}</span>
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">
                    Required for technician arrival check-in
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-slate-500 font-semibold mb-1">Customer Account</div>
                  <div className="font-bold text-slate-900">{customer?.companyName}</div>
                  <div className="text-slate-500">{customer?.contactName} · {customer?.phone}</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-slate-500 font-semibold mb-1">Facility & Service Site</div>
                  <div className="font-bold text-slate-900">{site?.siteName}</div>
                  <div className="text-slate-500">{site?.address}, {site?.city}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-slate-500 font-semibold mb-1">Assigned Partner / Tech</div>
                  <div className="font-bold text-slate-900">
                    {technician ? technician.displayName : 'Pending Dispatch'}
                  </div>
                  <div className="text-slate-500">
                    {technician ? `${technician.territory} · ${technician.phone}` : 'Unassigned'}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="text-slate-500 font-semibold mb-1">SLA Resolution Window</div>
                  <div className="font-bold text-slate-900 font-mono">
                    {workOrder.slaResolutionHours} Hours Maximum
                  </div>
                  <div className="text-slate-500">
                    Created: {new Date(workOrder.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'checklist' && (
            <div className="space-y-4">
              {workOrder.submission ? (
                <>
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-emerald-800">
                    <span className="font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Urban Quality Verification Complete</span>
                    </span>
                    <span className="font-mono text-[11px]">Ref: {workOrder.submission.clientOperationId}</span>
                  </div>

                  {/* Customer Rating & Star Score */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-800">Customer Satisfaction Score</div>
                      <div className="flex gap-1 mt-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= workOrder.submission!.customerRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 max-w-xs justify-end">
                      {workOrder.submission.customerFeedbackTags.map((tag, i) => (
                        <span key={i} className="text-[10px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Before & After Photos */}
                  <div>
                    <div className="text-slate-500 font-semibold mb-2">Before & After Service Photos</div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="text-[10px] font-bold text-slate-500 mb-1">BEFORE SERVICE</div>
                        <img
                          src={workOrder.submission.beforePhotos[0]}
                          alt="Before"
                          className="h-28 w-full object-cover rounded-xl border border-slate-200"
                        />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-slate-500 mb-1">AFTER SERVICE</div>
                        <img
                          src={workOrder.submission.afterPhotos[0]}
                          alt="After"
                          className="h-28 w-full object-cover rounded-xl border border-slate-200"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Itemized Parts Used */}
                  {workOrder.submission.partsUsed && workOrder.submission.partsUsed.length > 0 && (
                    <div>
                      <div className="text-slate-500 font-semibold mb-2">Components Installed & Billed</div>
                      <div className="space-y-1.5">
                        {workOrder.submission.partsUsed.map((p, idx) => (
                          <div key={idx} className="p-2 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-800">{p.partName} (Qty {p.quantity})</span>
                            <span className="font-mono font-bold">${(p.quantity * p.unitPrice).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Customer Digital Signature */}
                  <div>
                    <div className="text-slate-500 font-semibold mb-2">Customer Sign-Off on Glass</div>
                    <div className="border border-slate-200 rounded-xl p-3 bg-slate-50">
                      <div className="text-slate-700 font-bold mb-1">
                        Signatory: {workOrder.submission.customerSignatoryName}
                      </div>
                      <div className="h-24 bg-white rounded-lg border border-slate-200 flex items-center justify-center overflow-hidden">
                        {workOrder.submission.signatureDataUrl ? (
                          <img
                            src={workOrder.submission.signatureDataUrl}
                            alt="Signature"
                            className="max-h-full object-contain"
                          />
                        ) : (
                          <span className="text-slate-400 italic">Signature recorded</span>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  No service checklist submitted yet. The field partner executes this form through the mobile app.
                </div>
              )}
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="space-y-3">
              <div className="text-slate-500 font-semibold">
                Tamper-Resistant SQL Server Audit Records
              </div>
              {relevantLogs.length === 0 ? (
                <div className="text-slate-400 py-6 text-center">No audit records logged yet.</div>
              ) : (
                relevantLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between">
                    <div>
                      <div className="font-bold text-slate-900">{log.action}</div>
                      <div className="text-slate-600 mt-0.5">{log.detail}</div>
                      <div className="text-[10px] text-slate-400 mt-1 font-mono">Actor: {log.actor}</div>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500 shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
