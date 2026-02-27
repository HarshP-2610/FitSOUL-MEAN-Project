import { Component, OnInit } from '@angular/core';
import { AdminStoreService } from '../../services/admin-store.service';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { ConfirmService } from '../../services/confirm.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="dashboard-container">
      <div class="welcome-section">
        <h1 class="page-title">Dashboard</h1>
        <p class="subtitle">Overview of your gym's performance.</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="icon-box blue">👥</div>
          <div class="stat-info">
            <h3>Total Users</h3>
            <p class="value">{{ stats?.usersCount ?? '—' }}</p>
            <span class="trend">Registered Members</span>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="icon-box green">💪</div>
          <div class="stat-info">
            <h3>Membership Plans</h3>
            <p class="value">{{ stats?.plansCount ?? '—' }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="icon-box orange">🏢</div>
          <div class="stat-info">
            <h3>Gym Branches</h3>
            <p class="value">{{ stats?.branchesCount ?? '—' }}</p>
            <span class="trend">Locations</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="icon-box purple">📩</div>
          <div class="stat-info">
            <h3>Contact Messages</h3>
            <p class="value">{{ stats?.contactsCount ?? '—' }}</p>
            <span class="trend">Inquiries</span>
          </div>
        </div>
      </div>

      <section class="recent-activity">
        <h2>Recent Users</h2>
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let u of recentUsers">
                <td>
                  <div class="user-cell">
                    <div class="avatar-sm">{{ u.name.charAt(0) }}</div>
                    <span>{{ u.name }}</span>
                  </div>
                </td>
                <td>{{ u.email }}</td>
                <td><span class="badge plan">{{ u.membership?.planName || 'None' }}</span></td>
                <td>
                  <span class="badge status" [class.active]="u.membership?.status === 'active'" [class.inactive]="u.membership?.status !== 'active'">
                    {{ u.membership?.status || 'Inactive' }}
                  </span>
                </td>
                <td>{{ u.createdAt | date:'mediumDate' }}</td>
              </tr>
              <tr *ngIf="recentUsers.length === 0">
                <td colspan="5" class="empty-state">No recent users found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="recent-plans">
        <h2>Recent Membership Plans</h2>
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Plan Name</th>
                <th>Price</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of recentPlans">
                <td>
                   <div class="plan-cell">
                      <span>{{ p.name }}</span>
                   </div>
                </td>
                <td>₹{{ p.priceUSD }}</td>
                <td>{{ p.durationMonths }} Month(s)</td>
                <td>
                  <span class="badge status" [class.active]="p.active" [class.inactive]="!p.active">
                    {{ p.active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td>
                  <div class="actions">
                    <button class="btn-action edit" (click)="editPlan(p)" title="Edit">✎</button>
                    <button class="btn-action delete" (click)="deletePlan(p)" title="Delete">✖</button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="recentPlans.length === 0">
                <td colspan="5" class="empty-state">No recent plans found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="recent-messages">
        <h2>Recent Messages</h2>
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Subject</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let m of recentMessages">
                <td>
                  <div class="user-cell">
                    <div class="avatar-sm" style="background: linear-gradient(135deg, #8b5cf6, #7c3aed)">{{ m.name.charAt(0) }}</div>
                    <div style="display: flex; flex-direction: column;">
                      <span>{{ m.name }}</span>
                      <span style="font-size: 0.75rem; color: #94a3b8;">{{ m.email }}</span>
                    </div>
                  </div>
                </td>
                <td>{{ m.subject }}</td>
                <td>{{ m.createdAt | date:'mediumDate' }}</td>
                <td>
                  <button class="btn-action edit" (click)="viewMessage(m)" title="View">👁️</button>
                </td>
              </tr>
              <tr *ngIf="recentMessages.length === 0">
                <td colspan="4" class="empty-state">No recent messages found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: [
    `
    :host { display: block; animation: fadeIn 0.5s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    .dashboard-container {
      max-width: 1200px;
    }
    
    .welcome-section { margin-bottom: 2rem; }
    .page-title { font-size: 2rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
    .subtitle { color: #94a3b8; font-size: 1rem; }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }
    .stat-card {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.5rem;
      transition: all 0.3s ease;
    }
    .stat-card:hover {
      transform: translateY(-5px);
      background: rgba(30, 41, 59, 0.6);
      box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.3);
      border-color: rgba(14, 165, 168, 0.3);
    }
    .icon-box {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }
    .icon-box.blue { background: rgba(14, 165, 168, 0.15); color: #0ea5a8; }
    .icon-box.green { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
    .icon-box.orange { background: rgba(249, 115, 22, 0.15); color: #f97316; }
    .icon-box.purple { background: rgba(139, 92, 246, 0.15); color: #8b5cf6; }

    .stat-info h3 { font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.2rem; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em; }
    .stat-info .value { font-size: 1.8rem; font-weight: 700; color: #fff; margin-bottom: 0.2rem; }
    .trend { font-size: 0.8rem; color: #64748b; }

    .recent-activity h2, .recent-plans h2, .recent-messages h2 { font-size: 1.4rem; color: #fff; margin-bottom: 1.5rem; }
    
    .table-container {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      overflow: hidden;
    }
    .table { width: 100%; border-collapse: collapse; }
    .table th {
      text-align: left;
      padding: 1rem 1.5rem;
      color: #94a3b8;
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      background: rgba(15, 23, 42, 0.5);
    }
    .table td {
      padding: 1rem 1.5rem;
      color: #e2e8f0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      font-size: 0.95rem;
    }
    .table tr:last-child td { border-bottom: none; }
    .table tr:hover td { background: rgba(255, 255, 255, 0.02); }

    .user-cell { display: flex; align-items: center; gap: 0.8rem; }
    .avatar-sm {
      width: 32px; height: 32px;
      border-radius: 50%;
      background: linear-gradient(135deg, #475569, #334155);
      display: flex; align-items: center; justify-content: center;
      font-size: 0.8rem; font-weight: 600; color: #fff;
    }
    
    .badge {
      display: inline-block;
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .badge.plan { background: rgba(255, 255, 255, 0.05); color: #cbd5e1; border: 1px solid rgba(255, 255, 255, 0.1); }
    .badge.status { background: rgba(239, 68, 68, 0.15); color: #fca5a5; }
    .badge.status.active { background: rgba(34, 197, 94, 0.15); color: #4ade80; }
    .badge.status.inactive { background: rgba(148, 163, 184, 0.15); color: #cbd5e1; }

    .empty-state { text-align: center; padding: 3rem; color: #64748b; }

    .actions { display: flex; gap: 0.5rem; }
    .btn-action {
      border: none; background: transparent; color: #94a3b8;
      cursor: pointer; padding: 0.4rem; border-radius: 4px;
      transition: all 0.2s; font-size: 1rem;
    }
    .btn-action:hover { background: rgba(255, 255, 255, 0.1); color: #fff; }
    .btn-action.edit:hover { color: #0ea5a8; background: rgba(14, 165, 168, 0.15); }
    .btn-action.delete:hover { color: #ef4444; background: rgba(239, 68, 68, 0.15); }

    .recent-plans { margin-top: 3rem; }
    .recent-messages { margin-top: 3rem; }
    `
  ]
})
export class DashboardComponent implements OnInit {
  stats: any = null;
  recentUsers: any[] = [];
  recentPlans: any[] = [];
  recentMessages: any[] = [];

  constructor(
    private store: AdminStoreService,
    private router: Router,
    private confirm: ConfirmService,
    private toast: ToastService
  ) { }

  ngOnInit() {
    // Subscribe to store observables
    this.store.stats$.subscribe((s: any) => (this.stats = s));
    this.store.users$.subscribe((u: any[]) => (this.recentUsers = u || []));

    // Subscribe to plans and take top 5
    this.store.plans$.subscribe((plans: any[]) => {
      this.recentPlans = (plans || []).slice(0, 5);
    });

    // trigger initial fetches
    this.store.refreshStats();
    this.store.recentUsers(10);
    this.store.refreshStats();
    this.store.recentUsers(10);
    this.store.refreshPlans();
    this.store.refreshContacts();

    this.store.contacts$.subscribe((msgs: any[]) => {
      this.recentMessages = (msgs || []).slice(0, 5);
    });
  }

  editPlan(p: any) {
    this.router.navigate(['/admin/plans'], { queryParams: { editId: p._id } });
  }

  deletePlan(p: any) {
    this.confirm.confirm('Delete plan ' + p.name + '?', 'Delete', 'Cancel').then((confirmed) => {
      if (confirmed) {
        this.store.deletePlan(p._id).subscribe({
          next: () => {
            this.toast.success('Plan deleted successfully');
            this.store.refreshStats(); // Update counts
            // plans list already updates via store subscription
          },
          error: (err) => {
            console.error(err);
            this.toast.error('Failed to delete plan');
          }
        });
      }
    });
  }

  viewMessage(m: any) {
    this.router.navigate(['/admin/contacts'], { queryParams: { viewId: m._id } });
  }
}

