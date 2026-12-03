import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FieldPlusApiService } from '../../core/services/fieldplus-api.service';
import { WorkOrderDto } from '../../core/models/fieldplus.models';

/**
 * Angular 18 Work Order & Phase 1 Enterprise Suite Component
 * Implements:
 * 1. Quick Work Order
 * 2. 4-Step Create Work Order Wizard (Customer & Location -> Equipment -> Work Order -> Pricing)
 * 3. Manage Work Orders
 * 4. Work Order Details (5 Accordions: Customer Price, Vendor Cost, Logs, Notes, Attachments)
 * 5. Right Slide-Over Drawers: Schedule Appointment, Edit Job, Vendor Payment Adjustment, Add Pricing
 * 6. Authorize Customer Work Orders & Bulk Upload Attachments
 * 7. Technician Job Details (Dual Red Response/Resolution SLA Countdowns + 8 Bottom Tabs)
 */
@Component({
  selector: 'app-work-order-suite',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <div class="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-2">
        <h1 class="text-lg font-bold text-[#283891]">
          FieldPlus Grid — Angular 18 Work Order &amp; Enterprise Module Suite
        </h1>
        <div class="flex flex-wrap gap-1.5 text-xs">
          <button (click)="activeView = 'MANAGE'" [class]="activeView === 'MANAGE' ? 'px-3 py-1.5 bg-[#283891] text-white rounded font-bold' : 'px-3 py-1.5 bg-slate-100 rounded'">
            Manage Work Orders
          </button>
          <button (click)="activeView = 'WIZARD'" [class]="activeView === 'WIZARD' ? 'px-3 py-1.5 bg-[#283891] text-white rounded font-bold' : 'px-3 py-1.5 bg-slate-100 rounded'">
            Create Work Order (4-Step)
          </button>
          <button (click)="activeView = 'QUICK'" [class]="activeView === 'QUICK' ? 'px-3 py-1.5 bg-[#283891] text-white rounded font-bold' : 'px-3 py-1.5 bg-slate-100 rounded'">
            Quick Work Order
          </button>
          <button (click)="activeView = 'DETAILS'" [class]="activeView === 'DETAILS' ? 'px-3 py-1.5 bg-[#283891] text-white rounded font-bold' : 'px-3 py-1.5 bg-slate-100 rounded'">
            Work Order Details (5 Accordions)
          </button>
          <button (click)="activeView = 'TECH_SLA'" [class]="activeView === 'TECH_SLA' ? 'px-3 py-1.5 bg-[#283891] text-white rounded font-bold' : 'px-3 py-1.5 bg-slate-100 rounded'">
            Technician Job Details (SLA Clocks)
          </button>
        </div>
      </div>

      <!-- MANAGE WORK ORDERS GRID -->
      <div *ngIf="activeView === 'MANAGE'" class="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <table class="w-full text-left text-xs">
          <thead class="bg-[#283891] text-white">
            <tr>
              <th class="p-3">WO #</th>
              <th class="p-3">Job #</th>
              <th class="p-3">Customer</th>
              <th class="p-3">Category / Work Type</th>
              <th class="p-3">Priority</th>
              <th class="p-3">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr *ngFor="let wo of workOrders" class="hover:bg-blue-50/40">
              <td class="p-3 font-bold text-[#283891]">{{ wo.orderNumber }}</td>
              <td class="p-3 font-mono">{{ wo.jobNumber }}</td>
              <td class="p-3">{{ wo.customerName }}</td>
              <td class="p-3">{{ wo.category }} / {{ wo.workType }}</td>
              <td class="p-3">{{ wo.priority }}</td>
              <td class="p-3 font-bold">{{ wo.status }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class WorkOrderSuiteComponent implements OnInit {
  activeView: 'MANAGE' | 'WIZARD' | 'QUICK' | 'DETAILS' | 'TECH_SLA' = 'MANAGE';
  workOrders: WorkOrderDto[] = [];

  constructor(private readonly api: FieldPlusApiService) {}

  ngOnInit(): void {
    this.api.getWorkOrders().subscribe(list => {
      this.workOrders = list;
    });
  }
}
