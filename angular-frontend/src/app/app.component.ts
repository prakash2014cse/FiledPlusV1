import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { FieldPlusApiService } from './core/services/fieldplus-api.service';
import { PrimaryModuleKey, RoleDefinition } from './core/models/fieldplus.models';

/**
 * Angular 18 Root Shell Component (AppComponent)
 * Implements the exact Video Navigation Architecture:
 * - Top Header: Hamburger (☰) Mega-Menu | FieldPlus Grid | WO # Quick Search | Language | Chat | User
 * - Tier 1 Left Side Menu: Primary Dark Blue Rail (#283891) with 11 icons + >> label toggle
 * - Tier 2 Left Side Menu: Secondary White Collapsible Sub-Menu Drawer (w-64 expanded with (=)/(-) circles
 *   OR w-11 collapsed narrow icon strip with dark-blue hover tooltips and » button)
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-[#f4f6f9] flex flex-col font-sans text-slate-800">
      <!-- 1. TOP HEADER BAR -->
      <header class="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between sticky top-0 z-40">
        <div class="flex items-center gap-3">
          <button (click)="isMegaMenuOpen = !isMegaMenuOpen" class="p-1.5 rounded hover:bg-slate-100">
            ☰
          </button>
          <span class="text-lg font-extrabold text-[#283891]">
            FieldPlus <span class="text-slate-800">Grid</span>
          </span>
        </div>

        <div class="flex items-center gap-2.5">
          <select [(ngModel)]="quickSearchType" class="h-8 px-2 border border-slate-300 rounded-l text-xs">
            <option value="WO #">WO #</option>
            <option value="Job #">Job #</option>
            <option value="Customer">Customer</option>
          </select>
          <input
            [(ngModel)]="quickSearchQuery"
            placeholder="Quick Search (e.g. WO10071)"
            class="h-8 w-48 px-2.5 border-y border-r border-slate-300 rounded-r text-xs"
          />
          <button (click)="isChatOpen = !isChatOpen" class="px-2.5 py-1 border rounded text-xs font-bold text-[#283891]">
            Chat (1)
          </button>
          <span class="text-xs font-bold text-slate-700">{{ activeRole?.name || 'Admin FieldPlus' }}</span>
        </div>
      </header>

      <!-- 2. TWO-TIER SIDE MENU + MAIN ROUTER OUTLET -->
      <div class="flex-1 flex relative">
        <!-- TIER 1: PRIMARY DARK BLUE RAIL (#283891 - 11 Modules + >> Toggle) -->
        <aside [class]="isPrimaryExpanded ? 'w-44 bg-[#283891] text-white p-2 flex flex-col justify-between' : 'w-14 bg-[#283891] text-white p-2 flex flex-col justify-between'">
          <div class="space-y-1.5">
            <button
              *ngFor="let mod of primaryModules"
              (click)="selectPrimaryModule(mod.key)"
              [class]="activePrimaryMenu === mod.key ? 'w-full h-9 rounded-lg bg-white text-[#283891] font-bold px-2 flex items-center gap-2' : 'w-full h-9 rounded-lg text-white/85 hover:bg-white/15 px-2 flex items-center gap-2'"
            >
              <span>{{ mod.shortIcon }}</span>
              <span *ngIf="isPrimaryExpanded" class="text-xs truncate">{{ mod.label }}</span>
            </button>
          </div>

          <div class="pt-2 border-t border-white/20 space-y-1">
            <button
              (click)="selectPrimaryModule('ADMINISTRATION')"
              [class]="activePrimaryMenu === 'ADMINISTRATION' ? 'w-full h-9 rounded-lg bg-white text-[#283891] font-bold px-2 flex items-center gap-2' : 'w-full h-9 rounded-lg text-white/85 px-2 flex items-center gap-2'"
            >
              <span>⚙</span>
              <span *ngIf="isPrimaryExpanded" class="text-xs">Administration</span>
            </button>
            <button (click)="isPrimaryExpanded = !isPrimaryExpanded" class="w-full h-7 text-xs text-white/80">
              {{ isPrimaryExpanded ? '<<' : '>>' }}
            </button>
          </div>
        </aside>

        <!-- TIER 2: SECONDARY WHITE COLLAPSIBLE SUB-MENU DRAWER (w-64 Expanded OR w-11 Narrow Icon Strip) -->
        <div *ngIf="activePrimaryMenu !== 'HOME'" [class]="isSubDrawerCollapsed ? 'w-11 bg-white border-r border-slate-200 flex flex-col justify-between items-center py-2.5' : 'w-64 bg-white border-r border-slate-200 flex flex-col justify-between p-2.5 text-xs'">
          <div *ngIf="!isSubDrawerCollapsed" class="space-y-1">
            <div class="font-bold text-[#283891] border-b pb-1.5 mb-2 flex justify-between">
              <span>{{ activePrimaryMenu }}</span>
              <button (click)="isSubDrawerCollapsed = true">«</button>
            </div>
            <button
              *ngFor="let sub of getSubMenus(activePrimaryMenu)"
              (click)="selectSubMenu(sub)"
              [class]="activeSubMenu === sub ? 'w-full text-left px-2.5 py-2 rounded bg-blue-50 text-[#283891] font-bold flex items-center gap-2' : 'w-full text-left px-2.5 py-2 rounded hover:bg-slate-100 flex items-center gap-2'"
            >
              <span class="w-5 h-5 rounded-full border border-[#283891] flex items-center justify-center text-[10px]">=</span>
              <span>{{ sub }}</span>
            </button>
          </div>

          <div *ngIf="isSubDrawerCollapsed" class="flex flex-col gap-1.5 items-center">
            <div *ngFor="let sub of getSubMenus(activePrimaryMenu)" class="relative group">
              <button
                (click)="selectSubMenu(sub)"
                class="w-6 h-6 rounded-full border border-slate-500 flex items-center justify-center text-[10px] font-bold"
              >
                =
              </button>
              <div class="hidden group-hover:flex absolute left-9 top-1/2 -translate-y-1/2 z-50 bg-[#283891] text-white text-[11px] font-semibold px-2.5 py-1 rounded whitespace-nowrap">
                {{ sub }}
              </div>
            </div>
            <button (click)="isSubDrawerCollapsed = false" class="mt-4 font-bold text-[#283891]">»</button>
          </div>
        </div>

        <!-- MAIN ROUTER VIEWPORT -->
        <main class="flex-1 p-6">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class AppComponent implements OnInit {
  isMegaMenuOpen = false;
  isChatOpen = false;
  isPrimaryExpanded = false;
  isSubDrawerCollapsed = false;
  quickSearchType = 'WO #';
  quickSearchQuery = '';
  activePrimaryMenu: PrimaryModuleKey = 'HOME';
  activeSubMenu = 'Home';
  activeRole: RoleDefinition | null = null;

  primaryModules: { key: PrimaryModuleKey; label: string; shortIcon: string }[] = [
    { key: 'HOME', label: 'Home', shortIcon: '🏠' },
    { key: 'CUSTOMER', label: 'Customer', shortIcon: '👤' },
    { key: 'QUOTE', label: 'Quote', shortIcon: '📄' },
    { key: 'WORK_ORDER', label: 'Work Order', shortIcon: '📋' },
    { key: 'PM', label: 'PM', shortIcon: '📅' },
    { key: 'DISPATCH', label: 'Dispatch', shortIcon: '🗓' },
    { key: 'TECHNICIAN', label: 'Technician', shortIcon: '🔧' },
    { key: 'LIVE_MAP', label: 'Live Map', shortIcon: '📍' },
    { key: 'INVENTORY', label: 'Inventory', shortIcon: '📦' },
    { key: 'PROJECT', label: 'Project', shortIcon: '💼' }
  ];

  subMenusMap: Record<string, string[]> = {
    CUSTOMER: ['Create Customer', 'Manage Customers', 'Transfer Equipments'],
    QUOTE: ['Create Quote', 'Manage Quotes'],
    WORK_ORDER: [
      'Quick Work Order',
      'Create Work Order',
      'Manage Work Orders',
      'Import Work Orders',
      'Bulk Upload Attachments',
      'Authorize Customer Work Orders'
    ],
    PM: [
      'Create PM Schedule',
      'Manage PM Schedules',
      'Create Equipment PM Schedule',
      'Manage Equipment PM Schedules',
      'Manage PM Schedule Templates'
    ],
    DISPATCH: [
      'Dispatch Board',
      'Bulk Scheduling Queue',
      'Email & SMS Broadcast',
      'Approval Queue',
      'Invoice Queue',
      'Field Status',
      'Incident Approval Queue',
      'Contractor Approval Queue',
      'Bulk Cancellation Queue',
      'Bulk Completion Queue'
    ],
    TECHNICIAN: [
      'Technician Jobs',
      'In House Jobs Queue',
      'Knowledge Centre',
      'Technician Availability',
      'Shifts',
      'Time Off Approval Queue',
      'Quick Update Availability'
    ],
    LIVE_MAP: [
      'Status Based Live Map',
      'GPS Based Live Map',
      'Technician GPS History',
      'Job Route Map'
    ],
    INVENTORY: [
      'Inventory Adjustment',
      'Stock Request',
      'Stock Transfer',
      'Stock Receipt/Issue',
      'Core Return Queue',
      'OEM Parts Queue',
      'Part Request Approval Queue',
      'BOQ Approval Queue',
      'Shipment Queue'
    ],
    PROJECT: ['Create Project', 'Manage Projects']
  };

  constructor(
    private readonly api: FieldPlusApiService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.api.getBootstrap().subscribe(data => {
      if (data?.roles?.length) {
        this.activeRole = data.roles[0];
        localStorage.setItem('FIELDPLUS_ACTIVE_ROLE', JSON.stringify(this.activeRole));
      }
    });
  }

  selectPrimaryModule(mod: PrimaryModuleKey): void {
    this.activePrimaryMenu = mod;
    this.isSubDrawerCollapsed = false;
    if (mod === 'HOME') {
      this.router.navigate(['/home']);
    }
  }

  getSubMenus(mod: PrimaryModuleKey): string[] {
    return this.subMenusMap[mod] || [];
  }

  selectSubMenu(sub: string): void {
    this.activeSubMenu = sub;
  }
}
