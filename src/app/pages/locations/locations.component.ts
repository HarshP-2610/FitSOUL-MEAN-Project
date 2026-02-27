import { Component, OnInit, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FitnessService } from '../../services/fitness.service';

@Component({
  selector: 'app-locations',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="locations-page">
      <div class="page-background">
        <div class="bg-gradient-1"></div>
        <div class="bg-gradient-2"></div>
        <div class="bg-gradient-3"></div>
      </div>

      <div class="container">
        <div class="locations-hero">
          <div class="hero-content">
            <h1 class="section-title">
              Our <span class="title-highlight">Locations</span>
            </h1>
            <p class="section-sub">
              Find a premium gym near you and start your fitness journey today with world-class facilities.
            </p>
          </div>
        </div>

        <div class="locations-grid">
          <ng-container *ngFor="let branch of branches()">
            <article class="location-card">
              <div class="card-glow"></div>
              
              <div class="card-image" [style.backgroundImage]="'url(' + (branch.imageUrl || 'assets/gym-placeholder.jpg') + ')'">
                <div class="status-badge" [class.open]="branch.active" [class.closed]="!branch.active">
                  {{ branch.active ? 'OPEN NOW' : 'COMING SOON' }}
                </div>
              </div>

              <div class="card-content">
                <header class="card-header">
                  <h2 class="branch-name">{{ branch.name }}</h2>
                  <p class="address">{{ branch.address }}</p>
                </header>

                <div class="info-grid">
                  <div class="info-item" *ngIf="branch.phone">
                    <span class="icon">📞</span>
                    <span>{{ branch.phone }}</span>
                  </div>
                  <div class="info-item" *ngIf="branch.openingHours">
                    <span class="icon">🕒</span>
                    <span>{{ branch.openingHours }}</span>
                  </div>
                  <div class="info-item" *ngIf="branch.email">
                    <span class="icon">✉️</span>
                    <span>{{ branch.email }}</span>
                  </div>
                </div>
                
                <div class="facilities" *ngIf="branch.facilities?.length">
                  <h3>Facilities</h3>
                  <div class="facility-tags">
                    <span class="tag" *ngFor="let f of branch.facilities">{{ f }}</span>
                  </div>
                </div>

                <div class="card-actions">
                  <a [href]="'https://maps.google.com/?q=' + branch.address" target="_blank" class="btn btn-outline">
                    <span>Get Directions</span>
                  </a>
                  <button class="btn btn-primary">
                    <span>Visit Us</span>
                  </button>
                </div>
              </div>
            </article>
          </ng-container>

          <div *ngIf="branches().length === 0" class="empty-state">
            <p>No locations found at the moment. Please check back later!</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    :root {
      --bg-primary: #000000;
      --accent-gradient: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      --accent-gradient-2: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
      --text-muted: #94a3b8;
    }

    :host { display: block; }

    .locations-page {
      position: relative;
      min-height: 100vh;
      padding: 120px 0 8rem;
      background: #000000;
      color: #fff;
      overflow: hidden;
    }

    /* Background Gradients */
    .page-background {
      position: absolute; inset: 0; pointer-events: none; z-index: 0;
    }
    .bg-gradient-1 {
      position: absolute; top: -20%; left: -10%; width: 600px; height: 600px;
      background: radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%);
      border-radius: 50%; filter: blur(80px); animation: float 20s infinite;
    }
    .bg-gradient-2 {
      position: absolute; top: 30%; right: -10%; width: 500px; height: 500px;
      background: radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%);
      border-radius: 50%; filter: blur(60px); animation: float 25s infinite reverse;
    }
    .bg-gradient-3 {
      position: absolute; bottom: -10%; left: 20%; width: 400px; height: 400px;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%);
      border-radius: 50%; filter: blur(50px); animation: float 30s infinite;
    }
    @keyframes float {
      0%, 100% { transform: translate(0, 0); }
      50% { transform: translate(30px, -30px); }
    }

    .container {
      position: relative; z-index: 1; max-width: 1400px; margin: 0 auto; padding: 0 2rem;
    }

    /* Hero */
    .locations-hero { text-align: center; margin-bottom: 5rem; }
    .hero-content { max-width: 800px; margin: 0 auto; }
    .section-title {
      font-size: clamp(2.5rem, 5vw, 4rem); font-weight: 900; margin-bottom: 1rem;
      background: linear-gradient(135deg, #ffffff 0%, #cbd5e1 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .title-highlight {
      background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .section-sub { font-size: 1.125rem; color: #94a3b8; line-height: 1.6; }

    /* Grid */
    .locations-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 2rem;
    }

    /* Card */
    .location-card {
      position: relative;
      background: linear-gradient(135deg, rgba(10, 10, 10, 0.9) 0%, rgba(0, 0, 0, 0.95) 100%);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 24px;
      overflow: hidden;
      display: flex; flex-direction: column;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .location-card:hover {
      transform: translateY(-8px);
      border-color: rgba(59, 130, 246, 0.4);
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
    }
    
    .card-glow {
      position: absolute; top: -50%; left: -50%; width: 200%; height: 200%;
      background: radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%);
      opacity: 0; transition: opacity 0.4s; pointer-events: none;
    }
    .location-card:hover .card-glow { opacity: 1; }

    .card-image {
      height: 220px; background-size: cover; background-position: center; position: relative;
    }
    .status-badge {
      position: absolute; top: 1rem; right: 1rem;
      padding: 0.4rem 0.8rem; border-radius: 20px;
      font-weight: 700; font-size: 0.75rem; letter-spacing: 0.5px;
      backdrop-filter: blur(4px);
    }
    .status-badge.open { background: rgba(59, 130, 246, 0.9); color: #fff; }
    .status-badge.closed { background: rgba(100, 116, 139, 0.9); color: #fff; }

    .card-content { padding: 2rem; display: flex; flex-direction: column; flex: 1; }
    
    .card-header { margin-bottom: 1.5rem; }
    .branch-name { font-size: 1.5rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; }
    .address { color: #94a3b8; font-size: 0.95rem; line-height: 1.5; }

    .info-grid { display: grid; gap: 0.8rem; margin-bottom: 1.5rem; }
    .info-item { display: flex; align-items: center; gap: 0.8rem; color: #cbd5e1; font-size: 0.9rem; }
    .icon { font-size: 1.1rem; filter: grayscale(1); transition: filter 0.3s; }
    .location-card:hover .icon { filter: grayscale(0); }

    .facilities { margin-bottom: 2rem; }
    .facilities h3 { 
      font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1px; color: #64748b; margin-bottom: 0.8rem; font-weight: 600;
    }
    .facility-tags { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .tag {
      background: rgba(255, 255, 255, 0.05); color: #cbd5e1;
      padding: 0.3rem 0.8rem; border-radius: 8px; font-size: 0.8rem; font-weight: 500;
      border: 1px solid rgba(255, 255, 255, 0.05);
    }

    .card-actions { margin-top: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .btn {
      display: flex; align-items: center; justify-content: center;
      padding: 0.8rem 1.2rem; border-radius: 12px; font-weight: 600; font-size: 0.9rem;
      cursor: pointer; transition: all 0.3s; text-decoration: none; border: none;
    }
    .btn-primary {
      background: linear-gradient(135deg, #3b82f6, #2563eb); color: #fff;
    }
    .btn-primary:hover { box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3); transform: translateY(-2px); }
    
    .btn-outline {
      background: transparent; border: 1px solid rgba(255, 255, 255, 0.1); color: #e2e8f0;
    }
    .btn-outline:hover { background: rgba(255, 255, 255, 0.05); border-color: rgba(255, 255, 255, 0.3); }

    .empty-state {
      grid-column: 1 / -1; text-align: center; padding: 4rem;
      border: 1px dashed rgba(255, 255, 255, 0.1); border-radius: 20px; color: #64748b;
    }

    @media (max-width: 768px) {
      .locations-grid { grid-template-columns: 1fr; }
      .section-title { font-size: 2rem; }
    }
  `]
})
export class LocationsComponent implements OnInit {
  branches = signal<any[]>([]);
  fitnessService = inject(FitnessService);

  ngOnInit() {
    this.fitnessService.getBranches().subscribe({
      next: (res: any) => {
        this.branches.set(res.branches || []);
      },
      error: (err) => {
        console.error('Failed to load branches', err);
      }
    });
  }
}
