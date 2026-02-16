import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AuthResponse, UserProfile, PagedResult, CatalogItem, CatalogDetail,
  OrderSummary, OrderDetail, PaymentResult, PaymentDetail,
  ShipmentDto, ShipmentDetail, DashboardData, AuditEntry
} from '../models/api.models';
import { environment } from '../../../environments/environment';

const BASE = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // ---- auth ----
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${BASE}/auth/login`, { email, password });
  }

  register(email: string, password: string, fullName: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${BASE}/auth/register`, { email, password, fullName });
  }

  getMe(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${BASE}/auth/me`);
  }

  // ---- catalog ----
  browseCatalog(params: any): Observable<PagedResult<CatalogItem>> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return this.http.get<PagedResult<CatalogItem>>(`${BASE}/catalog/items`, { params: httpParams });
  }

  getProduct(sku: string): Observable<CatalogDetail> {
    return this.http.get<CatalogDetail>(`${BASE}/catalog/items/${sku}`);
  }

  // ---- orders ----
  placeOrder(payload: any): Observable<any> {
    return this.http.post(`${BASE}/orders/place`, payload);
  }

  getOrderHistory(params: any): Observable<PagedResult<OrderSummary>> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return this.http.get<PagedResult<OrderSummary>>(`${BASE}/orders/history`, { params: httpParams });
  }

  getOrder(orderId: string): Observable<OrderDetail> {
    return this.http.get<OrderDetail>(`${BASE}/orders/${orderId}`);
  }

  // ---- payments ----
  authorizePayment(payload: any): Observable<PaymentResult> {
    return this.http.post<PaymentResult>(`${BASE}/payments/authorize`, payload);
  }

  capturePayment(paymentId: string, idempotencyKey: string): Observable<PaymentResult> {
    return this.http.post<PaymentResult>(`${BASE}/payments/${paymentId}/capture`, { idempotencyKey });
  }

  getPayment(paymentId: string): Observable<PaymentDetail> {
    return this.http.get<PaymentDetail>(`${BASE}/payments/${paymentId}`);
  }

  getPaymentByOrder(orderId: string): Observable<PaymentResult> {
    return this.http.get<PaymentResult>(`${BASE}/payments/by-order/${orderId}`);
  }

  // ---- shipments ----
  getShipmentsByOrder(orderId: string): Observable<ShipmentDto[]> {
    return this.http.get<ShipmentDto[]>(`${BASE}/shipments/by-order/${orderId}`);
  }

  getShipmentEvents(shipmentId: string): Observable<ShipmentDetail> {
    return this.http.get<ShipmentDetail>(`${BASE}/shipments/${shipmentId}/events`);
  }

  // ---- admin: dashboard ----
  getDashboard(): Observable<DashboardData> {
    return this.http.get<DashboardData>(`${BASE}/admin/dashboard`);
  }

  // ---- admin: orders ----
  searchOrders(params: any): Observable<PagedResult<OrderSummary>> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return this.http.get<PagedResult<OrderSummary>>(`${BASE}/admin/orders`, { params: httpParams });
  }

  getAdminOrder(orderId: string): Observable<OrderDetail> {
    return this.http.get<OrderDetail>(`${BASE}/admin/orders/${orderId}`);
  }

  adminOrderAction(orderId: string, action: string, reason: string, notes?: string): Observable<any> {
    return this.http.post(`${BASE}/admin/orders/${orderId}/action`, { action, reason, notes });
  }

  // ---- admin: payments ----
  listPayments(page: number, pageSize: number): Observable<PagedResult<PaymentDetail>> {
    return this.http.get<PagedResult<PaymentDetail>>(`${BASE}/admin/payments`, {
      params: { page: page.toString(), pageSize: pageSize.toString() }
    });
  }

  getAdminPayment(paymentId: string): Observable<PaymentDetail> {
    return this.http.get<PaymentDetail>(`${BASE}/admin/payments/${paymentId}`);
  }

  refundPayment(paymentId: string, payload: any): Observable<PaymentResult> {
    return this.http.post<PaymentResult>(`${BASE}/admin/payments/${paymentId}/refund`, payload);
  }

  // ---- admin: shipments ----
  listShipments(page: number, pageSize: number): Observable<PagedResult<ShipmentDto>> {
    return this.http.get<PagedResult<ShipmentDto>>(`${BASE}/admin/shipments`, {
      params: { page: page.toString(), pageSize: pageSize.toString() }
    });
  }

  getAdminShipment(shipmentId: string): Observable<ShipmentDetail> {
    return this.http.get<ShipmentDetail>(`${BASE}/admin/shipments/${shipmentId}`);
  }

  reshipShipment(shipmentId: string, reason: string, notes?: string): Observable<ShipmentDto> {
    return this.http.post<ShipmentDto>(`${BASE}/admin/shipments/${shipmentId}/reship`, { reason, notes });
  }

  shipmentException(shipmentId: string, exceptionType: string, reason: string, notes?: string): Observable<any> {
    return this.http.post(`${BASE}/admin/shipments/${shipmentId}/exception`, { exceptionType, reason, notes });
  }

  // ---- admin: audit ----
  queryAudit(params: any): Observable<PagedResult<AuditEntry>> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
        httpParams = httpParams.set(key, params[key]);
      }
    });
    return this.http.get<PagedResult<AuditEntry>>(`${BASE}/admin/audit`, { params: httpParams });
  }

  getAuditByEntity(entityType: string, entityId: string): Observable<AuditEntry[]> {
    return this.http.get<AuditEntry[]>(`${BASE}/admin/audit/${entityType}/${entityId}`);
  }
}
