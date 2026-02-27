import { Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="loader-overlay" [class.hidden]="!active">
      <div class="loader-content">
        <div class="loader-logo">
          <svg class="loader-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="gradLoader" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:1" />
                <stop offset="100%" style="stop-color:#22c55e;stop-opacity:1" />
              </linearGradient>
            </defs>
            <circle class="circle-track" cx="50" cy="50" r="45" fill="none" stroke-width="4" stroke="#222"></circle>
            <circle class="circle-progress" cx="50" cy="50" r="45" fill="none" stroke-width="4" stroke="url(#gradLoader)"></circle>
            <path class="bolt-icon" d="M55 25 L35 55 L48 55 L40 75 L65 45 L52 45 Z" fill="url(#gradLoader)"></path>
          </svg>
        </div>
        <div class="loader-text">
          <span>F</span><span>I</span><span>T</span><span class="italic">S</span><span class="italic">O</span><span class="italic">U</span><span class="italic">L</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .loader-overlay {
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: #020617;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: opacity 0.5s ease-out, visibility 0.5s ease-out;
      opacity: 1;
      visibility: visible;
    }
    .loader-overlay.hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .loader-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5rem;
    }

    .loader-svg {
      width: 120px;
      height: 120px;
      overflow: visible;
    }

    .circle-progress {
      stroke-dasharray: 283;
      stroke-dashoffset: 283;
      transform-origin: center;
      transform: rotate(-90deg);
      animation: progress 1.5s ease-in-out infinite;
      stroke-linecap: round;
      filter: drop-shadow(0 0 8px rgba(59, 130, 246, 0.5));
    }

    .bolt-icon {
      transform-origin: center;
      animation: pulse 1.5s ease-in-out infinite;
    }

    .loader-text {
      font-family: 'Poppins', sans-serif;
      font-weight: 800;
      font-size: 1.5rem;
      letter-spacing: 0.2em;
      color: #fff;
      display: flex;
      gap: 2px;
    }

    .loader-text span {
      opacity: 0;
      transform: translateY(10px);
      animation: fadeInUp 0.5s ease forwards;
    }

    .loader-text .italic {
      font-family: 'Playfair Display', serif;
      font-style: italic;
      font-weight: 400;
      color: #22c55e;
    }

    .loader-text span:nth-child(1) { animation-delay: 0.1s; }
    .loader-text span:nth-child(2) { animation-delay: 0.15s; }
    .loader-text span:nth-child(3) { animation-delay: 0.2s; }
    .loader-text span:nth-child(4) { animation-delay: 0.25s; }
    .loader-text span:nth-child(5) { animation-delay: 0.3s; }
    .loader-text span:nth-child(6) { animation-delay: 0.35s; }
    .loader-text span:nth-child(7) { animation-delay: 0.4s; }

    @keyframes progress {
      0% { stroke-dashoffset: 283; transform: rotate(-90deg); }
      50% { stroke-dashoffset: 70; transform: rotate(90deg); }
      100% { stroke-dashoffset: 283; transform: rotate(270deg); }
    }

    @keyframes pulse {
      0%, 100% { transform: scale(0.9); opacity: 0.7; }
      50% { transform: scale(1.1); opacity: 1; }
    }

    @keyframes fadeInUp {
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class LoaderComponent {
  @Input() active = false;
}
