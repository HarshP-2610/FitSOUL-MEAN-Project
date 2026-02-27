import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminStoreService } from '../../services/admin-store.service';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormArray, FormBuilder, Validators } from '@angular/forms';
import { ConfirmService } from '../../services/confirm.service';
import { ToastService } from '../../services/toast.service';

@Component({
    selector: 'app-admin-branches',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    template: `
    <div class="branches-page">
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">
            <span class="title-main">Manage Branches</span>
            <span class="title-accent"></span>
          </h1>
          <p class="page-sub">Create and manage your gym locations</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-outline" (click)="openCreate()">
            <span class="btn-icon">＋</span>
            New Branch
          </button>
          <button class="btn" (click)="store.refreshBranches()">
            <span class="btn-icon">⟳</span>
            Refresh
          </button>
        </div>
      </header>

      <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()" aria-hidden="true"></div>
      <section class="modal" *ngIf="showModal" role="dialog" aria-modal="true" aria-label="Add or edit branch">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-head">
            <h3>{{ editId ? 'Edit Branch' : 'Add Branch' }}</h3>
            <button class="modal-close" (click)="closeModal()" aria-label="Close">✕</button>
          </div>
          <form class="modal-form" [formGroup]="form" (ngSubmit)="submit()">
            <div class="form-row">
              <label class="field">
                <div class="label">Branch Name</div>
                <input formControlName="name" placeholder="e.g. Downtown Center" />
              </label>
              <label class="field">
                <div class="label">Manager Name</div>
                <input formControlName="managerName" placeholder="e.g. John Doe" />
              </label>
            </div>

            <div class="form-row">
              <label class="field">
                <div class="label">Phone</div>
                <input formControlName="phone" placeholder="e.g. +1 234 567 890" />
              </label>
              <label class="field">
                <div class="label">Email</div>
                <input type="email" formControlName="email" placeholder="e.g. branch@gym.com" />
              </label>
            </div>

            <div class="form-row">
              <label class="field">
                <div class="label">Address</div>
                <input formControlName="address" placeholder="Full address" />
              </label>
              <label class="field">
                <div class="label">Opening Hours</div>
                <input formControlName="openingHours" placeholder="e.g. 6:00 AM - 10:00 PM" />
              </label>
            </div>
            
            <div class="field small" style="margin-bottom: 1rem;">
                <div class="label">Active</div>
                <label class="toggle">
                  <input type="checkbox" formControlName="active" />
                  <span class="toggle-track"><span class="toggle-thumb"></span></span>
                </label>
            </div>

            <div class="form-row two">
              <label class="field">
                <div class="label">Facilities</div>
                <div class="features-edit">
                  <div class="feature-chips">
                    <span class="feature-chip editable" *ngFor="let f of facilities.controls; let i = index">
                      {{ f.value }}
                      <button type="button" class="chip-remove" (click)="removeFacility(i)" aria-label="Remove facility">✕</button>
                    </span>
                  </div>
                  <div class="feature-add">
                    <input #facInput placeholder="Type facility and press Enter" (keydown.enter)="addFacilityText(facInput.value); facInput.value='';" />
                    <button type="button" class="btn btn-outline" (click)="addFacilityText(facInput.value); facInput.value=''">+ Add</button>
                  </div>
                </div>
              </label>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn btn-primary" [disabled]="form.invalid">
                {{ editId ? 'Update Branch' : 'Create Branch' }}
              </button>
              <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
            </div>
          </form>
        </div>
      </section>

      <section class="branches-list" aria-label="Existing branches">
        <div class="card-grid" role="list">
          <ng-container *ngFor="let b of branches">
            <article class="branch-card" role="listitem">
              <div class="card-glow"></div>

              <header class="card-head">
                <div class="head-left">
                  <div class="branch-name">{{ b.name }}</div>
                  <div class="branch-manager" *ngIf="b.managerName">Manager: {{ b.managerName }}</div>
                </div>
                <div class="branch-meta">
                  <div class="status-badge" [class.active]="b.active">{{ b.active ? 'Open' : 'Closed' }}</div>
                </div>
              </header>

              <div class="card-body">
                <p class="address">{{ b.address }}</p>
                <div class="contact-info">
                  <span *ngIf="b.phone">📞 {{ b.phone }}</span>
                  <span *ngIf="b.email">✉️ {{ b.email }}</span>
                </div>
                 <div class="hours" *ngIf="b.openingHours">🕒 {{ b.openingHours }}</div>
                <div class="features-list">
                  <span class="feature-chip" *ngFor="let f of b.facilities">{{ f }}</span>
                </div>
              </div>

              <footer class="card-foot">
                <div class="actions">
                  <button (click)="populateEdit(b)" class="btn btn-sm">✎ Edit</button>
                  <button (click)="remove(b)" class="btn btn-danger btn-sm">✖ Delete</button>
                </div>
              </footer>
            </article>
          </ng-container>
        </div>
      </section>
    </div>
  `,
    styles: [
        `
    :host { display: block; padding: 0.25rem; }

    /* Header */
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: end;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }
    .header-left { display: flex; flex-direction: column; gap: 0.5rem; }
    .page-title { display: flex; flex-direction: column; gap: 0.2rem; }
    .title-main { font-size: 2rem; font-weight: 700; background: linear-gradient(90deg, #fff, #94a3b8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .title-accent { height: 4px; width: 60px; background: #0ea5a8; border-radius: 999px; display: block; margin-top: 0.5rem; }
    .page-sub { color: #94a3b8; font-size: 1rem; }
    .header-actions { display: flex; gap: 1rem; }

    /* Modal */
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(8px); z-index: 50;
      animation: fadeIn 0.3s ease-out;
    }
    .modal {
      position: fixed; inset: 0; display: grid; place-items: center; z-index: 60; padding: 1rem;
      pointer-events: none;
    }
    .modal-card {
      pointer-events: auto;
      width: min(700px, 95vw);
      background: #1e293b;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      padding: 2rem;
      animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }

    .modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .modal-head h3 { font-size: 1.5rem; font-weight: 700; color: #fff; }
    .modal-close {
      background: rgba(255, 255, 255, 0.05); border: none; color: #94a3b8;
      width: 36px; height: 36px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: all 0.2s;
    }
    .modal-close:hover { background: rgba(239, 68, 68, 0.1); color: #ef4444; }

    /* Form */
    .modal-form { display: flex; flex-direction: column; gap: 1.5rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-items: start; }
    .form-row.two { grid-template-columns: 1fr; }
    .field { display: flex; flex-direction: column; gap: 0.5rem; }
    .label { font-size: 0.85rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
    
    input, textarea {
      width: 100%; padding: 0.8rem 1rem;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      color: #fff; font-family: inherit; font-size: 0.95rem;
      transition: all 0.2s;
    }
    input:focus, textarea:focus {
      outline: none; border-color: #0ea5a8;
      box-shadow: 0 0 0 3px rgba(14, 165, 168, 0.2);
    }
    textarea { min-height: 100px; resize: vertical; }

    /* Toggle */
    .toggle { display: inline-flex; align-items: center; cursor: pointer; padding-top: 0.5rem; }
    .toggle input { position: absolute; opacity: 0; width: 0; height: 0; }
    .toggle-track {
      width: 48px; height: 26px; background: #334155;
      border-radius: 999px; position: relative; transition: all 0.2s;
    }
    .toggle-thumb {
      position: absolute; top: 3px; left: 3px; width: 20px; height: 20px;
      border-radius: 50%; background: #fff; transition: all 0.2s;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    .toggle input:checked + .toggle-track { background: #22c55e; }
    .toggle input:checked + .toggle-track .toggle-thumb { transform: translateX(22px); }

    /* Features */
    .features-edit { display: flex; flex-direction: column; gap: 1rem; }
    .feature-chips { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .feature-chip.editable {
      background: rgba(14, 165, 168, 0.15); color: #0ea5a8;
      padding: 0.4rem 0.8rem; border-radius: 8px; font-size: 0.9rem; font-weight: 500;
      display: flex; align-items: center; gap: 0.5rem;
    }
    .chip-remove {
      background: none; border: none; color: currentColor; opacity: 0.7; cursor: pointer; padding: 0; font-size: 1.1rem;
    }
    .chip-remove:hover { opacity: 1; }
    .feature-add { display: flex; gap: 0.5rem; }
    .feature-add input { flex: 1; }

    /* Actions */
    .form-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; padding-top: 1.5rem; border-top: 1px solid rgba(255,255,255,0.05); }
    
    /* Buttons */
    .btn {
      padding: 0.7rem 1.2rem; border-radius: 10px; font-weight: 600; cursor: pointer;
      display: inline-flex; align-items: center; gap: 0.5rem; transition: all 0.2s; border: none;
    }
    .btn:hover { transform: translateY(-1px); }
    .btn-primary {
      background: linear-gradient(135deg, #0ea5a8, #009688); color: #fff;
      box-shadow: 0 4px 6px -1px rgba(14, 165, 168, 0.3);
    }
    .btn-primary:hover { box-shadow: 0 10px 15px -3px rgba(14, 165, 168, 0.4); }
    .btn-outline {
      background: transparent; border: 1px solid rgba(255,255,255,0.1); color: #e2e8f0;
    }
    .btn-outline:hover { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.2); }
    .btn-danger { background: rgba(239, 68, 68, 0.15); color: #fca5a5; }
    .btn-danger:hover { background: rgba(239, 68, 68, 0.25); color: #f87171; }
    .btn-sm { padding: 0.4rem 0.8rem; font-size: 0.85rem; }

    /* Branches Cards List */
    .branches-list { margin-top: 2rem; }
    .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
    .branch-card {
      background: #1e293b; border: 1px solid rgba(255,255,255,0.05); border-radius: 16px;
      padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem;
      transition: all 0.3s;
    }
    .branch-card:hover { transform: translateY(-5px); border-color: rgba(14, 165, 168, 0.4); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3); }
    
    .card-head { display: flex; justify-content: space-between; align-items: flex-start; }
    .branch-name { font-size: 1.25rem; font-weight: 700; color: #fff; }
    .branch-manager { font-size: 0.85rem; color: #94a3b8; }
    
    .branch-meta { text-align: right; }
    .status-badge { 
      font-size: 0.75rem; padding: 0.2rem 0.6rem; border-radius: 999px; 
      background: #334155; color: #94a3b8; font-weight: 600;
    }
    .status-badge.active { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
    
    .card-body { flex: 1; display: flex; flex-direction: column; gap: 0.5rem; }
    .address { color: #cbd5e1; font-size: 0.95rem; line-height: 1.4; }
    .contact-info { display: flex; flex-direction: column; font-size: 0.9rem; color: #94a3b8; gap: 0.2rem; }
    .hours { margin-top: 0.5rem; font-size: 0.9rem; color: #e2e8f0; font-weight: 500; }

    .features-list { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1rem; }
    .feature-chip {
      background: rgba(255,255,255,0.05); color: #94a3b8; padding: 0.3rem 0.6rem;
      border-radius: 6px; font-size: 0.85rem;
    }
    
    .card-foot {
      display: flex; justify-content: flex-end; align-items: center; padding-top: 1rem;
      border-top: 1px solid rgba(255,255,255,0.05); margin-top: auto;
    }
    .actions { display: flex; gap: 0.5rem; }

    @media (max-width: 768px) {
      .form-row { grid-template-columns: 1fr; }
    }
    `
    ]
})
export class BranchesComponent implements OnInit {
    branches: any[] = [];
    form: any;

    editId: string | null = null;
    showModal = false;

    private readonly confirm = inject(ConfirmService);
    private readonly toast = inject(ToastService);

    constructor(
        public store: AdminStoreService,
        private fb: FormBuilder,
        private route: ActivatedRoute,
        private router: Router
    ) {
        this.form = this.fb.group({
            name: ['', Validators.required],
            address: ['', Validators.required],
            phone: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            managerName: [''],
            facilities: this.fb.array<string>([]),
            active: [true],
            openingHours: ['6:00 AM - 10:00 PM']
        });
    }

    ngOnInit() {
        this.store.branches$.subscribe((b: any[]) => {
            this.branches = b || [];
            this.checkEditParam();
        });

        this.route.queryParams.subscribe(params => {
            this.editParamId = params['editId'];
            this.checkEditParam();
        });

        this.store.refreshBranches();
    }

    editParamId: string | null = null;

    checkEditParam() {
        if (this.editParamId && this.branches.length > 0 && !this.showModal) {
            const b = this.branches.find(x => x._id === this.editParamId);
            if (b) {
                this.populateEdit(b);
            }
        }
    }

    get facilities() {
        return this.form.get('facilities') as FormArray;
    }

    addFacilityText(value: string) {
        const v = (value || '').trim();
        if (!v) return;
        this.facilities.push(this.fb.control(v));
    }

    removeFacility(i: number) {
        this.facilities.removeAt(i);
    }

    populateEdit(b: any) {
        this.editId = b._id;
        this.form.patchValue({
            name: b.name,
            address: b.address,
            phone: b.phone,
            email: b.email,
            managerName: b.managerName,
            active: !!b.active,
            openingHours: b.openingHours
        });
        // reset facilities
        while (this.facilities.length) this.facilities.removeAt(0);
        (b.facilities || []).forEach((f: string) => this.facilities.push(this.fb.control(f)));
        this.openModal();
    }

    submit() {
        if (this.form.invalid) return;
        const payload = this.form.value;
        if (this.editId) {
            this.store.updateBranch(this.editId, payload).subscribe(() => { this.resetForm(); this.closeModal(); });
        } else {
            this.store.createBranch(payload).subscribe(() => { this.resetForm(); this.closeModal(); });
        }
    }

    resetForm() {
        this.editId = null;
        this.form.reset({ name: '', address: '', phone: '', email: '', managerName: '', facilities: [], active: true, openingHours: '6:00 AM - 10:00 PM' });
        while (this.facilities.length) this.facilities.removeAt(0);
    }

    openCreate() {
        this.resetForm();
        this.openModal();
    }

    openModal() {
        this.showModal = true;
    }

    closeModal() {
        this.showModal = false;
        this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { editId: null },
            queryParamsHandling: 'merge'
        });
    }

    remove(b: any) {
        this.confirm.confirm('Delete branch ' + b.name + '?', 'Delete', 'Cancel').then(ok => {
            if (!ok) return;
            this.store.deleteBranch(b._id).subscribe(() => {
                this.toast.success('Branch deleted');
                this.store.refreshBranches();
            });
        });
    }
}
