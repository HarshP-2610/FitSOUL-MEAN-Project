import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs';
import { AdminService } from './admin.service';

@Injectable({ providedIn: 'root' })
export class AdminStoreService {
  private statsSubject = new BehaviorSubject<any | null>(null);
  stats$ = this.statsSubject.asObservable();

  private usersSubject = new BehaviorSubject<any[]>([]);
  users$ = this.usersSubject.asObservable();

  private plansSubject = new BehaviorSubject<any[]>([]);
  plans$ = this.plansSubject.asObservable();

  private contactsSubject = new BehaviorSubject<any[]>([]);
  contacts$ = this.contactsSubject.asObservable();

  private branchesSubject = new BehaviorSubject<any[]>([]);
  branches$ = this.branchesSubject.asObservable();

  constructor(private admin: AdminService) {
    this.loadAll();
  }

  loadAll() {
    this.refreshStats();
    this.recentUsers(100);
    this.refreshPlans();
    this.refreshContacts();
    this.refreshBranches();
  }

  refreshStats() {
    this.admin.stats().subscribe((s: any) => this.statsSubject.next(s));
  }

  recentUsers(limit = 20) {
    this.admin.recentUsers(limit).subscribe((r: any) => this.usersSubject.next(r.users || []));
  }

  refreshPlans() {
    this.admin.plans().subscribe((r: any) => this.plansSubject.next(r.plans || []));
  }

  refreshContacts() {
    this.admin.contacts().subscribe((r: any) => this.contactsSubject.next(r.contacts || []));
  }

  refreshBranches() {
    this.admin.branches().subscribe((r: any) => this.branchesSubject.next(r.branches || []));
  }

  // wrappers that refresh relevant store slices after mutation
  updateUser(id: string, payload: any) {
    return this.admin.updateUser(id, payload).pipe(tap(() => this.recentUsers(100)));
  }

  deleteUser(id: string) {
    return this.admin.deleteUser(id).pipe(tap(() => this.recentUsers(100)));
  }

  createPlan(payload: any) {
    return this.admin.createPlan(payload).pipe(tap(() => this.refreshPlans()));
  }

  updatePlan(id: string, payload: any) {
    return this.admin.updatePlan(id, payload).pipe(tap(() => this.refreshPlans()));
  }

  deletePlan(id: string) {
    return this.admin.deletePlan(id).pipe(tap(() => this.refreshPlans()));
  }

  createBranch(payload: any) {
    return this.admin.createBranch(payload).pipe(tap(() => this.refreshBranches()));
  }

  updateBranch(id: string, payload: any) {
    return this.admin.updateBranch(id, payload).pipe(tap(() => this.refreshBranches()));
  }

  deleteBranch(id: string) {
    return this.admin.deleteBranch(id).pipe(tap(() => this.refreshBranches()));
  }

  viewContact(id: string) {
    return this.admin.viewContact(id);
  }
}
