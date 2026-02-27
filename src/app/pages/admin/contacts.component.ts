import { Component, OnInit, inject } from '@angular/core';
import { AdminStoreService } from '../../services/admin-store.service';
import { CommonModule, SlicePipe } from '@angular/common';

@Component({
  selector: 'app-admin-contacts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="contacts-container">
      <div class="header">
        <h1>Contacts</h1>
        <div class="badge">{{ contacts.length }} Messages</div>
      </div>
      
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Subject</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of contacts" class="row-item">
              <td class="font-medium">{{ c.name }}</td>
              <td class="text-muted">{{ c.email }}</td>
              <td>
                <span class="subject-tag">{{ c.subject || 'No Subject' }}</span>
              </td>
              <td class="text-muted text-sm">{{ c.createdAt | date:'MMM d, y' }}</td>
              <td>
                <button (click)="view(c)" class="btn-view">
                  View
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        
        <div *ngIf="contacts.length === 0" class="empty-state">
          No messages found.
        </div>
      </div>

      <!-- Detail Modal -->
      <div class="modal-backdrop" *ngIf="selectedContact" (click)="closeView()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Message Details</h2>
            <button class="btn-close" (click)="closeView()">×</button>
          </div>
          
          <div class="modal-body">
            <div class="detail-row">
              <label>From</label>
              <div class="detail-value">
                <span class="name">{{ selectedContact.name }}</span>
                <span class="email">&lt;{{ selectedContact.email }}&gt;</span>
              </div>
            </div>

            <div class="detail-row">
              <label>Subject</label>
              <div class="detail-value subject">{{ selectedContact.subject || 'No Subject' }}</div>
            </div>

            <div class="detail-row">
              <label>Date</label>
              <div class="detail-value">{{ selectedContact.createdAt | date:'medium' }}</div>
            </div>

            <div class="detail-row message-row">
              <label>Message</label>
              <div class="message-box">
                {{ selectedContact.message }}
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-primary" (click)="closeView()">Close</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; padding: 1rem; }
    
    .contacts-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    h1 {
      font-size: 2rem;
      font-weight: 700;
      background: linear-gradient(90deg, #fff, #94a3b8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0;
    }

    .badge {
      background: rgba(134, 239, 172, 0.1);
      color: #86efac;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.875rem;
      font-weight: 500;
      border: 1px solid rgba(134, 239, 172, 0.2);
    }

    .table-container {
      background: #111827;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(255,255,255,0.05);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }

    .table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
    }

    .table th {
      background: rgba(255,255,255,0.02);
      padding: 1rem 1.5rem;
      text-align: left;
      font-size: 0.875rem;
      font-weight: 600;
      color: #94a3b8;
      border-bottom: 1px solid rgba(255,255,255,0.05);
    }

    .table td {
      padding: 1rem 1.5rem;
      border-bottom: 1px solid rgba(255,255,255,0.05);
      color: #e2e8f0;
      font-size: 0.95rem;
      transition: background 0.2s;
    }

    .row-item:hover td {
      background: rgba(255,255,255,0.02);
    }

    .row-item:last-child td {
      border-bottom: none;
    }

    .font-medium { font-weight: 500; color: #fff; }
    .text-muted { color: #94a3b8; }
    .text-sm { font-size: 0.875rem; }

    .subject-tag {
      display: inline-block;
      padding: 0.25rem 0.6rem;
      background: rgba(59, 130, 246, 0.1);
      color: #60a5fa;
      border-radius: 6px;
      font-size: 0.8rem;
      border: 1px solid rgba(59, 130, 246, 0.2);
    }

    .btn-view {
      background: rgba(134, 239, 172, 0.1);
      color: #86efac;
      border: 1px solid rgba(134, 239, 172, 0.2);
      padding: 0.4rem 0.8rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.875rem;
      transition: all 0.2s;
    }

    .btn-view:hover {
      background: rgba(134, 239, 172, 0.2);
      transform: translateY(-1px);
    }

    .empty-state {
      padding: 4rem;
      text-align: center;
      color: #94a3b8;
      font-style: italic;
    }

    /* Modal Styles */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(8px);
      z-index: 50;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      animation: fadeIn 0.2s ease-out;
    }

    .modal-content {
      background: #1e293b;
      width: 100%;
      max-width: 600px;
      border-radius: 20px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2);
      border: 1px solid rgba(255,255,255,0.1);
      overflow: hidden;
      animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .modal-header {
      padding: 1.5rem;
      border-bottom: 1px solid rgba(255,255,255,0.05);
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(255,255,255,0.02);
    }

    .modal-header h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #fff;
    }

    .btn-close {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 1.5rem;
      cursor: pointer;
      padding: 0.25rem;
      line-height: 1;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .btn-close:hover {
      background: rgba(255,255,255,0.1);
      color: #fff;
    }

    .modal-body {
      padding: 2rem;
    }

    .detail-row {
      margin-bottom: 1.5rem;
    }

    .detail-row:last-child {
      margin-bottom: 0;
    }

    .detail-row label {
      display: block;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #94a3b8;
      margin-bottom: 0.5rem;
      font-weight: 600;
    }

    .detail-value {
      color: #f1f5f9;
      font-size: 1rem;
    }

    .name { font-weight: 600; margin-right: 0.5rem; }
    .email { color: #94a3b8; font-size: 0.9rem; }
    .subject { font-size: 1.1rem; font-weight: 500; }

    .message-box {
      background: rgba(0,0,0,0.2);
      padding: 1rem;
      border-radius: 12px;
      border: 1px solid rgba(255,255,255,0.05);
      color: #e2e8f0;
      line-height: 1.6;
      white-space: pre-wrap;
      max-height: 300px;
      overflow-y: auto;
    }

    .modal-footer {
      padding: 1rem 1.5rem;
      background: rgba(0,0,0,0.1);
      border-top: 1px solid rgba(255,255,255,0.05);
      text-align: right;
    }

    .btn-primary {
      background: #3b82f6;
      color: white;
      border: none;
      padding: 0.6rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
    }

    .btn-primary:hover {
      background: #2563eb;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `]
})
export class ContactsComponent {
  contacts: any[] = [];
  selectedContact: any = null;

  constructor(private store: AdminStoreService) { }

  ngOnInit() {
    this.store.contacts$.subscribe((c: any[]) => (this.contacts = c || []));
    this.store.refreshContacts();
  }

  view(c: any) {
    // If we have an ID, we can try to fetch updated details, but typically the list has the message too.
    // If the list item 'c' already contains the message, we can just show it.
    // However, if the API list endpoint doesn't return the full message, we'd need to fetch it.
    // Assuming 'c' has the message or we fetch it.
    this.selectedContact = c;
    if (c._id) {
      this.store.viewContact(c._id).subscribe({
        next: (full: any) => {
          if (full) {
            this.selectedContact = { ...c, ...full };
          }
        },
        error: () => {
          console.log('Could not fetch full contact details, showing what we have.');
        }
      });
    }
  }

  closeView() {
    this.selectedContact = null;
  }
}
