import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <div class="admin-layout">
      <!-- Bubbles Background -->
      <div class="background-bubbles">
        <div class="bubble"></div>
        <div class="bubble"></div>
        <div class="bubble"></div>
      </div>

      <aside class="admin-sidebar">
        <div class="brand">
          <svg class="brand-icon" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 0C8.954 0 0 8.954 0 20s8.954 20 20 20 20-8.954 20-20S31.046 0 20 0zm0 36c-8.837 0-16-7.163-16-16S11.163 4 20 4s16 7.163 16 16-7.163 16-16 16z" fill="url(#adminGrad1)"/>
            <path d="M26.5 13.5L16 28l1.5-10H13l10.5-14.5L22 13.5h4.5z" fill="url(#adminGrad2)"/>
            <defs>
              <linearGradient id="adminGrad1" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                <stop stop-color="#0ea5a8"/>
                <stop offset="1" stop-color="#22c55e"/>
              </linearGradient>
              <linearGradient id="adminGrad2" x1="13" y1="3.5" x2="26.5" y2="28" gradientUnits="userSpaceOnUse">
                <stop stop-color="#fff"/>
                <stop offset="1" stop-color="#dcfce7"/>
              </linearGradient>
            </defs>
          </svg>
          <div class="brand-text">
            <span class="text-fit">FIT</span><span class="text-soul">SOUL</span>
          </div>
        </div>
        
        <nav>
          <ul>
            <li>
              <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
                <span class="icon">🏠</span>
                <span class="label">Dashboard</span>
              </a>
            </li>
            <li>
              <a routerLink="/admin/plans" routerLinkActive="active">
                <span class="icon">📋</span>
                <span class="label">Manage Plans</span>
              </a>
            </li>
            <li>
              <a routerLink="/admin/branches" routerLinkActive="active">
                <span class="icon">🏢</span>
                <span class="label">Manage Branches</span>
              </a>
            </li>
            <li>
              <a routerLink="/admin/users" routerLinkActive="active">
                <span class="icon">👥</span>
                <span class="label">Manage User</span>
              </a>
            </li>
            <li>
              <a routerLink="/admin/contacts" routerLinkActive="active">
                <span class="icon">📩</span>
                <span class="label">Contact</span>
              </a>
            </li>
          </ul>
        </nav>

        <div class="sidebar-footer">
          <button class="logout-btn" (click)="logout()">
            <span class="icon">🚪</span>
            <span class="label">Log Out</span>
          </button>
        </div>
      </aside>

      <main class="admin-main">
        <header class="top-bar">
          <div class="breadcrumbs">Admin Panel / <span>Overview</span></div>
          <div class="user-profile">
            <div class="avatar">A</div>
          </div>
        </header>
        <div class="content-wrapper">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [
    `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,600;1,600&display=swap');

    :host {
      display: block;
      font-family: 'Inter', sans-serif;
      --primary: #0ea5a8;
      --secondary: #22c55e;
      --dark-bg: #0f172a;
      --sidebar-bg: rgba(15, 23, 42, 0.85);
      --glass-border: rgba(255, 255, 255, 0.08);
      --text-main: #e2e8f0;
      --text-muted: #94a3b8;
    }

    .admin-layout {
      position: relative;
      display: flex;
      min-height: 100vh;
      background-color: #020617;
      color: var(--text-main);
      overflow-x: hidden;
    }

    /* Background Bubbles Animation */
    .background-bubbles {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 0;
      overflow: hidden;
      pointer-events: none;
    }
    .bubble {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.4;
      animation: float 20s infinite;
    }
    .bubble:nth-child(1) {
      width: 400px;
      height: 400px;
      background: var(--primary);
      top: -100px;
      left: -100px;
    }
    .bubble:nth-child(2) {
      width: 300px;
      height: 300px;
      background: var(--secondary);
      bottom: -50px;
      right: -50px;
      animation-delay: -5s;
    }
    .bubble:nth-child(3) {
      width: 250px;
      height: 250px;
      background: #8b5cf6;
      top: 40%;
      left: 30%;
      opacity: 0.2;
      animation-duration: 25s;
    }
    @keyframes float {
      0%, 100% { transform: translate(0, 0); }
      50% { transform: translate(30px, -30px); }
    }

    /* Sidebar */
    .admin-sidebar {
      position: relative;
      width: 280px;
      background: var(--sidebar-bg);
      backdrop-filter: blur(12px);
      border-right: 1px solid var(--glass-border);
      display: flex;
      flex-direction: column;
      z-index: 10;
      padding: 1.5rem;
      transition: all 0.3s ease;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 3rem;
      padding: 0 0.5rem;
      text-decoration: none;
    }
    
    .brand-icon {
      width: 40px;
      height: 40px;
      filter: drop-shadow(0 0 8px rgba(34, 197, 94, 0.4));
    }

    .brand-text {
      display: flex;
      align-items: center;
      font-size: 1.4rem;
      letter-spacing: -0.02em;
    }

    .text-fit {
      font-weight: 800;
      color: #fff;
      font-family: 'Inter', sans-serif;
    }

    .text-soul {
      font-weight: 300;
      color: var(--secondary);
      font-style: italic;
      font-family: 'Playfair Display', serif;
      margin-left: 1px;
    }

    nav ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    nav a {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.8rem 1rem;
      border-radius: 12px;
      color: var(--text-muted);
      text-decoration: none;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }
    nav a .icon {
      font-size: 1.2rem;
      transition: transform 0.3s ease;
    }
    
    nav a:hover, nav a.active {
      color: #fff;
      background: rgba(255, 255, 255, 0.05);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }
    nav a.active {
      background: linear-gradient(90deg, rgba(14, 165, 168, 0.15), transparent);
      border-left: 3px solid var(--primary);
    }
    nav a.active .icon, nav a:hover .icon {
      transform: scale(1.1);
      color: var(--primary);
    }

    .sidebar-footer {
      margin-top: auto;
      padding-top: 2rem;
      border-top: 1px solid var(--glass-border);
    }
    .logout-btn {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.8rem 1rem;
      background: none;
      border: none;
      color: #fca5a5; /* Soft red */
      font-family: inherit;
      font-size: 1rem;
      cursor: pointer;
      border-radius: 12px;
      transition: all 0.2s;
    }
    .logout-btn:hover {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    /* Main Content */
    .admin-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      z-index: 5;
    }

    .top-bar {
      height: 70px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      border-bottom: 1px solid var(--glass-border);
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(8px);
    }
    .breadcrumbs {
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .breadcrumbs span {
      color: var(--text-main);
      font-weight: 600;
    }
    .user-profile {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, #475569, #1e293b);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      border: 2px solid rgba(255,255,255,0.1);
    }

    .content-wrapper {
      padding: 2rem;
      flex: 1;
      overflow-y: auto;
    }
    
    @media (max-width: 768px) {
      .admin-layout { flex-direction: column; }
      .admin-sidebar { width: 100%; height: auto; border-right: none; border-bottom: 1px solid var(--glass-border); }
      .background-bubbles { display: none; }
    }
    `
  ]
})
export class AdminShellComponent {
  constructor(private auth: AuthService, private router: Router) { }

  logout() {
    this.auth.logout();
    this.router.navigate(['/']); // Redirect to home on logout
  }
}
