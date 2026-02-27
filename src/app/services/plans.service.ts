import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class PlansService {
  constructor(private http: HttpClient) {}

  list() {
    return this.http.get('/api/plans');
  }

  get(id: string) {
    return this.http.get('/api/admin/plans/' + id); // admin-only - kept for completeness
  }
}
