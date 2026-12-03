import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FieldPlusApiService } from '../../core/services/fieldplus-api.service';
import { FeaturePermission, RoleDefinition } from '../../core/models/fieldplus.models';

/**
 * Angular 18 Roles & 92-Feature Privilege Matrix Component
 * Controls View, Add, Edit, Update, Delete & Export/Approve across all 11 Primary Modules
 * and all 92 Video Sub-Menus & Administration Screens.
 */
@Component({
  selector: 'app-roles-privileges-matrix',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <div class="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
        <div>
          <h2 class="text-base font-bold text-slate-900">
            Administration &gt; Users &amp; Technicians &gt; Role Privileges (All 92 Video Features)
          </h2>
          <p class="text-xs text-slate-500">
            Admin roles have 92 / 92 (100%) features enabled across all 11 modules.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div class="space-y-2">
          <div
            *ngFor="let r of roles"
            (click)="selectedRole = r"
            class="p-3 rounded-lg border bg-white cursor-pointer text-xs"
          >
            <div class="font-bold text-slate-900">{{ r.name }}</div>
            <div class="font-mono text-[10px] text-slate-500">{{ r.code }}</div>
          </div>
        </div>

        <div class="lg:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden" *ngIf="selectedRole">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100 font-bold border-b">
              <tr>
                <th class="p-3">Module &amp; Feature</th>
                <th class="p-3 text-center">View</th>
                <th class="p-3 text-center">Add</th>
                <th class="p-3 text-center">Edit</th>
                <th class="p-3 text-center">Update</th>
                <th class="p-3 text-center">Delete</th>
                <th class="p-3 text-center">Approve</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let feat of getFeatureList(selectedRole)" class="border-b">
                <td class="p-3 font-semibold">{{ feat.moduleKey }} — {{ feat.featureName }}</td>
                <td class="p-3 text-center"><input type="checkbox" [(ngModel)]="feat.view" (change)="saveRole()" /></td>
                <td class="p-3 text-center"><input type="checkbox" [(ngModel)]="feat.add" (change)="saveRole()" /></td>
                <td class="p-3 text-center"><input type="checkbox" [(ngModel)]="feat.edit" (change)="saveRole()" /></td>
                <td class="p-3 text-center"><input type="checkbox" [(ngModel)]="feat.update" (change)="saveRole()" /></td>
                <td class="p-3 text-center"><input type="checkbox" [(ngModel)]="feat.delete" (change)="saveRole()" /></td>
                <td class="p-3 text-center"><input type="checkbox" [(ngModel)]="feat.exportApprove" (change)="saveRole()" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class RolesPrivilegesMatrixComponent implements OnInit {
  roles: RoleDefinition[] = [];
  selectedRole: RoleDefinition | null = null;

  constructor(private readonly api: FieldPlusApiService) {}

  ngOnInit(): void {
    this.api.getRoles().subscribe(list => {
      this.roles = list;
      this.selectedRole = list[0] || null;
    });
  }

  getFeatureList(role: RoleDefinition): FeaturePermission[] {
    return Object.values(role.featurePermissions || {});
  }

  saveRole(): void {
    if (!this.selectedRole) return;
    this.api
      .updateRolePrivileges(this.selectedRole.id, {
        featurePermissions: this.selectedRole.featurePermissions
      })
      .subscribe();
  }
}
