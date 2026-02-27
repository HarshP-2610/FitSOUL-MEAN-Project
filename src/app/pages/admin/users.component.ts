import { Component, OnInit, inject } from '@angular/core';
import { AdminStoreService } from '../../services/admin-store.service';
import { CommonModule, DatePipe } from '@angular/common';
import { PromptService } from '../../services/prompt.service';
import { ConfirmService } from '../../services/confirm.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div>
      <h1>Manage Users</h1>
      <table class="table">
        <thead><tr><th>Name</th><th>Email</th><th>Membership</th><th>Start</th><th>End</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let u of users">
            <td>{{ u.name }}</td>
            <td>{{ u.email }}</td>
            <td>{{ u.membership?.planName || '-' }}</td>
            <td>{{ u.membership?.startDate ? (u.membership.startDate | date:'shortDate') : '-' }}</td>
            <td>{{ u.membership?.endDate ? (u.membership.endDate | date:'shortDate') : '-' }}</td>
            <td>{{ u.membership?.status || 'inactive' }}</td>
            <td>
              <button (click)="view(u)" class="btn">View</button>
              <button (click)="remove(u)" class="btn btn-danger">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- View User Popup -->
      <div class="overlay" *ngIf="selectedUser" (click)="closeView()">
        <div class="popup" (click)="$event.stopPropagation()">
          <div class="popup-header">
            <h2>User Details</h2>
            <button class="close-btn" (click)="closeView()">×</button>
          </div>
          <div class="popup-body">
            <div class="info-group">
              <label>Full Name</label>
              <p>{{ selectedUser.name }}</p>
            </div>
            <div class="info-group">
              <label>Email</label>
              <p>{{ selectedUser.email }}</p>
            </div>
            <div class="info-group">
              <label>Phone</label>
              <p>{{ selectedUser.mobileNo || '-' }}</p>
            </div>
            <div class="info-group">
              <label>Gender</label>
              <p>{{ selectedUser.gender || '-' }}</p>
            </div>
             <div class="info-group">
              <label>DOB</label>
              <p>{{ selectedUser.dob ? (selectedUser.dob | date) : '-' }}</p>
            </div>
             <div class="info-group">
              <label>Address</label>
              <p>{{ selectedUser.address || '-' }}</p>
            </div>
            
            <div class="divider">Membership Details</div>
            
            <div class="info-group">
              <label>Plan</label>
              <p>{{ selectedUser.membership?.planName || 'No Active Plan' }}</p>
            </div>
            <div class="info-group">
              <label>Price</label>
              <p>{{ selectedUser.membership?.price || '-' }}</p>
            </div>
            <div class="info-group">
              <label>Transaction ID</label>
              <p>{{ selectedUser.membership?.transactionId || '-' }}</p>
            </div>
            <div class="info-group">
              <label>Payment Method</label>
              <p>{{ selectedUser.membership?.paymentMethod || '-' }}</p>
            </div>
            <div class="info-group">
              <label>Purchase Date</label>
              <p>{{ selectedUser.membership?.purchaseDate ? (selectedUser.membership.purchaseDate | date:'shortDate') : '-' }}</p>
            </div>
            <div class="info-group">
              <label>Status</label>
              <span class="status-badge" [class]="selectedUser.membership?.status">{{ selectedUser.membership?.status || 'inactive' }}</span>
            </div>
             <div class="info-group">
              <label>Start Date</label>
              <p>{{ selectedUser.membership?.startDate ? (selectedUser.membership.startDate | date:'mediumDate') : '-' }}</p>
            </div>
            <div class="info-group">
              <label>End Date</label>
              <p>{{ selectedUser.membership?.endDate ? (selectedUser.membership.endDate | date:'mediumDate') : '-' }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    :host{display:block}
    .table{width:100%;border-collapse:collapse}
    .table th,.table td{padding:0.6rem;border-bottom:1px solid rgba(255,255,255,0.04);text-align:left}
    .btn{background:transparent;border:1px solid #86efac;color:#86efac;padding:0.3rem 0.5rem;border-radius:6px;margin-right:0.3rem;cursor:pointer}
    .btn-danger{border-color:#ff6b6b;color:#ff6b6b}
    
    /* Popup Styles */
    .overlay {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0,0,0,0.7); backdrop-filter: blur(5px);
      display: flex; justify-content: center; align-items: center; z-index: 1000;
    }
    .popup {
      background: #1e293b; color: #fff; width: 600px; max-width: 90%;
      border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);
      box-shadow: 0 20px 40px rgba(0,0,0,0.4);
      animation: popIn 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28);
    }
    .popup-header {
      padding: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.1);
      display: flex; justify-content: space-between; align-items: center;
    }
    .popup-header h2 { margin: 0; font-size: 1.5rem; }
    .close-btn { background: none; border: none; color: #fff; font-size: 2rem; cursor: pointer; }
    
    .popup-body {
      padding: 2rem;
      display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;
    }
    .info-group label { display: block; color: #94a3b8; font-size: 0.85rem; margin-bottom: 0.25rem; }
    .info-group p { margin: 0; font-size: 1rem; font-weight: 500; }
    
    .divider {
      grid-column: 1 / -1; margin: 1rem 0 0.5rem;
      border-bottom: 1px solid rgba(255,255,255,0.1);
      padding-bottom: 0.5rem; color: #3b82f6; font-weight: 600;
    }
    
    .status-badge {
      display: inline-block; padding: 0.25rem 0.75rem; border-radius: 999px;
      font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .status-badge.active { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
    .status-badge.inactive { background: rgba(148, 163, 184, 0.2); color: #cbd5e1; }
    
    @keyframes popIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
    `
  ]
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  private readonly prompt = inject(PromptService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  constructor(private store: AdminStoreService) { }

  ngOnInit() {
    this.store.users$.subscribe((u: any[]) => (this.users = u || []));
    this.store.recentUsers(100);
  }

  selectedUser: any = null;

  view(u: any) {
    this.selectedUser = u;
  }

  closeView() {
    this.selectedUser = null;
  }

  remove(u: any) {
    this.confirm.confirm('Delete user ' + u.name + '?', 'Delete', 'Cancel').then(ok => {
      if (!ok) return;
      if (!u._id) {
        this.toast.error('Invalid user ID');
        return;
      }
      this.store.deleteUser(u._id).subscribe({
        next: () => {
          this.toast.success('User deleted successfully');
          // Refresh list is handled by store tap, but ensuring here doesn't hurt or just rely on store
        },
        error: (err) => {
          console.error('Delete failed', err);
          this.toast.error('Failed to delete user');
        }
      });
    });
  }
}
