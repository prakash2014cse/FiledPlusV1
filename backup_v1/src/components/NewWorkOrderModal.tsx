import React, { useState, useEffect } from 'react';
import { Customer, Site, Technician, PriorityLevel } from '../types/fsm';
import { X } from 'lucide-react';

interface NewWorkOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  sites: Site[];
  technicians: Technician[];
  onCreateWorkOrder: (data: {
    title: string;
    description: string;
    category: string;
    customerId: number;
    siteId: number;
    priority: PriorityLevel;
    requiredSkill: string;
    estimatedDurationMinutes: number;
    baseLaborPrice: number;
    assignedTechnicianId?: number;
  }) => Promise<void>;
}

export const NewWorkOrderModal: React.FC<NewWorkOrderModalProps> = ({
  isOpen,
  onClose,
  customers,
  sites,
  technicians,
  onCreateWorkOrder
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Corrective Repair');
  const [customerId, setCustomerId] = useState<number>(customers[0]?.id || 1);
  const [siteId, setSiteId] = useState<number>(sites[0]?.id || 1);
  const [priority, setPriority] = useState<PriorityLevel>('HIGH');
  const [requiredSkill, setRequiredSkill] = useState('Commercial Chiller');
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [basePrice, setBasePrice] = useState(250);
  const [assignedTechnicianId, setAssignedTechnicianId] = useState<string>('');

  useEffect(() => {
    if (customers.length > 0) {
      setCustomerId(customers[0].id);
      const firstSite = sites.find(s => s.customerId === customers[0].id) || sites[0];
      if (firstSite) setSiteId(firstSite.id);
    }
  }, [customers, sites, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await onCreateWorkOrder({
      title: title.trim(),
      description: description.trim() || 'Standard diagnostic and preventive service procedure.',
      category,
      customerId,
      siteId,
      priority,
      requiredSkill,
      estimatedDurationMinutes: durationMinutes,
      baseLaborPrice: basePrice,
      assignedTechnicianId: assignedTechnicianId ? Number(assignedTechnicianId) : undefined
    });

    setTitle('');
    setDescription('');
    setAssignedTechnicianId('');
    onClose();
  };

  const filteredSites = sites.filter(s => s.customerId === customerId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-700 text-white flex items-center justify-center font-bold">
              +
            </div>
            <h2 className="text-base font-bold text-slate-900">
              Create Service Work Order
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">
              Work Order Title / Problem Summary *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Server Room B Glycol Leak & Pressure Transducer Calibration"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-medium focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">
              Detailed Scope & Equipment Notes
            </label>
            <textarea
              rows={2}
              placeholder="Describe symptoms, telemetry alerts, equipment models..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 font-medium focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Customer Account</label>
              <select
                value={customerId}
                onChange={e => {
                  const newCustId = Number(e.target.value);
                  setCustomerId(newCustId);
                  const firstSite = sites.find(s => s.customerId === newCustId);
                  if (firstSite) setSiteId(firstSite.id);
                }}
                className="w-full p-2 rounded-xl border border-slate-300 font-medium"
              >
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Service Facility / Site</label>
              <select
                value={siteId}
                onChange={e => setSiteId(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-slate-300 font-medium"
              >
                {filteredSites.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.siteName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as PriorityLevel)}
                className="w-full p-2 rounded-xl border border-slate-300 font-medium"
              >
                <option value="CRITICAL">Critical (4h SLA)</option>
                <option value="HIGH">High (24h SLA)</option>
                <option value="MEDIUM">Medium (48h SLA)</option>
                <option value="LOW">Low (72h SLA)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Required Skill</label>
              <select
                value={requiredSkill}
                onChange={e => setRequiredSkill(e.target.value)}
                className="w-full p-2 rounded-xl border border-slate-300 font-medium"
              >
                <option value="Commercial Chiller">Commercial Chiller</option>
                <option value="Cleanroom HVAC">Cleanroom HVAC</option>
                <option value="High-Voltage Electrical">High-Voltage Electrical</option>
                <option value="Robotics Arm Calibration">Robotics Arm Calibration</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Base Price ($)</label>
              <input
                type="number"
                value={basePrice}
                onChange={e => setBasePrice(Number(e.target.value))}
                className="w-full p-2 rounded-xl border border-slate-300 font-mono font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Service Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full p-2 rounded-xl border border-slate-300 font-medium"
              >
                <option value="Corrective Repair">Corrective Repair</option>
                <option value="Emergency Dispatch">Emergency Dispatch</option>
                <option value="Preventive Maintenance">Preventive Maintenance</option>
                <option value="Installation & Commissioning">Installation & Commissioning</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Assign Technician Immediately (Optional)
              </label>
              <select
                value={assignedTechnicianId}
                onChange={e => setAssignedTechnicianId(e.target.value)}
                className="w-full p-2 rounded-xl border border-blue-300 bg-blue-50/40 font-semibold text-blue-900"
              >
                <option value="">Leave in Unassigned Pool (NEW)</option>
                {technicians.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.displayName} ({t.ratingAverage}★ · {t.status})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold shadow-sm cursor-pointer"
            >
              Create Work Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
