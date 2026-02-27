import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <div class="welcome-section">
        <h1 class="page-title">Dashboard</h1>
        <p class="subtitle">Welcome back, <span class="highlight">{{ auth.currentUser()?.name }}</span></p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="icon-box blue">👥</div>
          <div class="stat-info">
            <h3>Total Users</h3>
            <p class="value">1,234</p>
            <span class="trend up">+12% this week</span>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="icon-box green">💪</div>
          <div class="stat-info">
            <h3>Active Plans</h3>
            <p class="value">856</p>
            <span class="trend up">+5% this week</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="icon-box purple">📩</div>
          <div class="stat-info">
            <h3>New Contacts</h3>
            <p class="value">28</p>
            <span class="trend">Pending review</span>
          </div>
        </div>
      </div>

      <div class="recent-activity">
        <h2>Quick Actions</h2>
        <div class="actions-grid">
          <button routerLink="/admin/users" class="action-btn">
            <span>Manage Users</span>
            <span class="arrow">→</span>
          </button>
          <button routerLink="/admin/plans" class="action-btn">
            <span>Update Plans</span>
            <span class="arrow">→</span>
          </button>
          <button routerLink="/admin/contacts" class="action-btn">
            <span>View Messages</span>
            <span class="arrow">→</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
    :host { display: block; }
    .dashboard-container {
      max-width: 1200px;
    }
    
    .welcome-section {
      margin-bottom: 2rem;
    }
    .page-title {
      font-size: 2.2rem;
      font-weight: 700;
      color: #fff;
      margin-bottom: 0.5rem;
    }
    .subtitle {
      color: #94a3b8;
      font-size: 1.1rem;
    }
    .highlight {
      color: #0ea5a8;
      font-weight: 600;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 3rem;
    }
    .stat-card {
      background: rgba(30, 41, 59, 0.7);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.5rem;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .stat-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.3);
      border-color: rgba(255, 255, 255, 0.1);
    }
    .icon-box {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
    }
    .icon-box.blue { background: rgba(14, 165, 168, 0.1); color: #0ea5a8; }
    .icon-box.green { background: rgba(34, 197, 94, 0.1); color: #22c55e; }
    .icon-box.purple { background: rgba(139, 92, 246, 0.1); color: #8b5cf6; }

    .stat-info h3 {
      font-size: 0.9rem;
      color: #94a3b8;
      margin-bottom: 0.3rem;
      font-weight: 500;
    }
    .stat-info .value {
      font-size: 1.8rem;
      font-weight: 700;
      color: #fff;
      margin-bottom: 0.3rem;
    }
    .trend {
      font-size: 0.8rem;
      color: #94a3b8;
    }
    .trend.up { color: #22c55e; }

    .recent-activity h2 {
      font-size: 1.5rem;
      color: #fff;
      margin-bottom: 1.5rem;
    }
    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
    }
    .action-btn {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.05);
      padding: 1rem 1.5rem;
      border-radius: 12px;
      color: #e2e8f0;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: all 0.2s;
      font-family: inherit;
      font-size: 1rem;
    }
    .action-btn:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.2);
      transform: translateX(5px);
    }
    `
  ]
})
export class AdminComponent {
  constructor(public auth: AuthService) { }
}
