import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RoleDefinition, WorkOrderDto } from '../models/fieldplus.models';

/**
 * Angular 18 Enterprise HTTP Client Service
 * Communicates with Spring Boot 3.4 WAR (`/api/v1/*`) via IIS Reverse Proxy or Tomcat 10.1.
 */
@Injectable({ providedIn: 'root' })
export class FieldPlusApiService {
  private readonly baseUrl = '/api/v1';
  private tenantId = 1001;
  private actorName = 'prakash.superadmin@fieldplus.io';

  constructor(private readonly http: HttpClient) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'X-Tenant-Id': String(this.tenantId),
      'X-Actor-Name': this.actorName
    });
  }

  // 1. Bootstrap & Multi-Tenant Context
  getBootstrap(): Observable<any> {
    return this.http.get(`${this.baseUrl}/bootstrap`, { headers: this.headers() });
  }

  // 2. Customer, 5 Customer Accordions & Transfer Equipments
  getCustomers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/customers`, { headers: this.headers() });
  }

  getCustomerFiveAccordions(customerId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/customers/${customerId}/details-accordions`, {
      headers: this.headers()
    });
  }

  transferEquipments(payload: {
    sourceCustomerId: number;
    targetCustomerId: number;
    equipmentIds: string[];
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/customers/transfer-equipments`, payload, {
      headers: this.headers()
    });
  }

  // 3. Quote (Create Quote & Manage Quotes)
  getQuotes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/quotes`, { headers: this.headers() });
  }

  createQuote(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/quotes`, payload, { headers: this.headers() });
  }

  // 4. Work Order Suite (Quick WO, 4-Step Wizard, Manage WOs, Import, Bulk Attachments, Authorize)
  getWorkOrders(): Observable<WorkOrderDto[]> {
    return this.http.get<WorkOrderDto[]>(`${this.baseUrl}/work-orders`, { headers: this.headers() });
  }

  createWorkOrder(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/work-orders`, payload, { headers: this.headers() });
  }

  createQuickWorkOrder(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/work-orders/quick`, payload, { headers: this.headers() });
  }

  authorizeCustomerWorkOrders(workOrderIds: number[], decision: 'AUTHORIZED' | 'DECLINED'): Observable<any> {
    return this.http.post(
      `${this.baseUrl}/work-orders/authorize`,
      { workOrderIds, decision },
      { headers: this.headers() }
    );
  }

  bulkUploadAttachments(payload: {
    workOrderIds: number[];
    fileName: string;
    fileType: string;
    sizeKb: number;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/work-orders/bulk-attachments`, payload, {
      headers: this.headers()
    });
  }

  adjustVendorPayment(woId: number, payload: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/work-orders/${woId}/vendor-adjustment`, payload, {
      headers: this.headers()
    });
  }

  // 5. Preventive Maintenance (PM Schedules, Equipment PM Schedules, PM Templates)
  getPmSchedules(scheduleType: 'STANDARD' | 'EQUIPMENT' = 'STANDARD'): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/pm-schedules?scheduleType=${scheduleType}`, {
      headers: this.headers()
    });
  }

  createPmSchedule(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/pm-schedules`, payload, { headers: this.headers() });
  }

  // 6. Dispatch Board & 9 Operational Queues
  scheduleAppointmentDrawer(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/dispatch/schedule`, payload, { headers: this.headers() });
  }

  getDispatchQueue(queueName: string, subTab = 'Work Order Approval Queue'): Observable<any> {
    return this.http.get(
      `${this.baseUrl}/dispatch/queues/${encodeURIComponent(queueName)}?subTab=${encodeURIComponent(subTab)}`,
      { headers: this.headers() }
    );
  }

  // 7. Technician Hub & 8. Live Map (Status, GPS, History, Job Route)
  getTechnicianHub(subMenu: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/technician/hub/${encodeURIComponent(subMenu)}`, {
      headers: this.headers()
    });
  }

  getLiveMap(mapMode: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/live-map/${encodeURIComponent(mapMode)}`, {
      headers: this.headers()
    });
  }

  // 9. Inventory & Warehouse (All 9 Screens & Queues)
  getInventoryScreen(screenName: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/inventory/${encodeURIComponent(screenName)}`, {
      headers: this.headers()
    });
  }

  // 10. Project (Create & Manage Projects)
  getProjects(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/projects`, { headers: this.headers() });
  }

  // 11. Assist & IoT Alerts + 12. Administration & 92-Feature Role Privileges
  getRoles(): Observable<RoleDefinition[]> {
    return this.http.get<RoleDefinition[]>(`${this.baseUrl}/roles`, { headers: this.headers() });
  }

  updateRolePrivileges(roleId: string, payload: Partial<RoleDefinition>): Observable<RoleDefinition> {
    return this.http.put<RoleDefinition>(`${this.baseUrl}/roles/${roleId}`, payload, {
      headers: this.headers()
    });
  }
}
