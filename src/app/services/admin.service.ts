import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

function adminHeaders() {
  // Attach admin header using the same static admin password (development only).
  // In production, use proper auth/token-based approach.
  const ADMIN_PASSWORD = 'Gym@1234';
  return { headers: new HttpHeaders({ 'x-admin-password': ADMIN_PASSWORD }) };
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  constructor(private http: HttpClient) { }

  stats(): Observable<any> {
    return this.http.get('/api/admin/stats', adminHeaders());
  }

  recentUsers(limit = 20): Observable<any> {
    return this.http.get(`/api/admin/users?limit=${limit}`, adminHeaders());
  }

  updateUser(id: string, payload: any): Observable<any> {
    return this.http.put('/api/admin/users/' + id, payload, adminHeaders());
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete('/api/admin/users/' + id, adminHeaders());
  }

  plans() {
    return this.http.get('/api/admin/plans', adminHeaders());
  }

  createPlan(payload: any) {
    return this.http.post('/api/admin/plans', payload, adminHeaders());
  }

  updatePlan(id: string, payload: any) {
    return this.http.put('/api/admin/plans/' + id, payload, adminHeaders());
  }

  deletePlan(id: string) {
    return this.http.delete('/api/admin/plans/' + id, adminHeaders());
  }

  contacts() {
    return this.http.get('/api/admin/contacts', adminHeaders());
  }

  viewContact(id: string) {
    return this.http.get('/api/admin/contacts/' + id, adminHeaders());
  }

  branches() {
    return this.http.get('/api/admin/branches', adminHeaders());
  }

  createBranch(payload: any) {
    return this.http.post('/api/admin/branches', payload, adminHeaders());
  }

  updateBranch(id: string, payload: any) {
    return this.http.put('/api/admin/branches/' + id, payload, adminHeaders());
  }

  deleteBranch(id: string) {
    return this.http.delete('/api/admin/branches/' + id, adminHeaders());
  }
}
