import { Component, signal, HostListener, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit, OnDestroy {
  isMenuOpen = signal(false);
  isScrolled = signal(false);
  currentRoute = signal('');
  private routerSubscription: any;

  constructor(private router: Router, public auth: AuthService) {}

  ngOnInit() {
    // Get current route
    this.currentRoute.set(this.router.url.split('?')[0]);
    
    // Load user from storage (service handles it on construction as well)
    // Subscribe to route changes
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        if (event instanceof NavigationEnd) {
          this.currentRoute.set(event.urlAfterRedirects.split('?')[0]);
        }
      });
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  menuItems = [
    { label: 'Home', route: '/home' },
    { label: 'About', route: '/about' },
    { label: 'Classes', route: '/classes' },
    { label: 'Membership Plans', route: '/membership-plans' },
    { label: 'Contact', route: '/contact' }
  ];

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled.set(window.scrollY > 50);
  }

  toggleMenu() {
    this.isMenuOpen.update(value => !value);
  }

  closeMenu() {
    this.isMenuOpen.set(false);
  }

  scrollToSection(sectionId: string) {
    // Map route names to section IDs
    const sectionMap: { [key: string]: string } = {
      'home': 'hero',
      'about': 'about',
      'classes': 'classes',
      'membership-plans': 'membership-plans',
      'contact': 'contact'
    };

    const targetSection = sectionMap[sectionId] || sectionId;
    const isOnHomePage = this.currentRoute() === '/home' || this.currentRoute() === '';

    // If not on home page, navigate to home first, then scroll
    if (!isOnHomePage) {
      this.router.navigate(['/home']).then(() => {
        setTimeout(() => {
          this.performScroll(targetSection);
        }, 100);
      });
    } else {
      // Already on home page, just scroll
      this.performScroll(targetSection);
    }
    this.closeMenu();
  }

  private performScroll(targetSection: string) {
    if (targetSection === 'hero' || targetSection === '') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const element = document.getElementById(targetSection);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Update URL hash without triggering scroll
        window.history.replaceState(null, '', `#${targetSection}`);
      } else {
        // If element not found, scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  navigateToHome() {
    if (this.currentRoute() === '/home' || this.currentRoute() === '') {
      // Already on home page, scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Navigate to home page
      this.router.navigate(['/home']);
    }
    this.closeMenu();
  }

  navigateToLogin() {
    this.router.navigate(['/login']);
    this.closeMenu();
  }

  navigateToProfile() {
    this.router.navigate(['/profile']);
    this.closeMenu();
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/home']);
    this.closeMenu();
  }
}