import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd, NavigationStart, NavigationCancel, NavigationError } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NavbarComponent } from './components/navbar/navbar.component';
import { LoaderComponent } from './components/loader/loader.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, LoaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('gym');
  showNavbar = signal(true);
  isLoading = signal(true); // Start true for initial load

  constructor(private router: Router) { }

  ngOnInit() {
    this.router.events.subscribe((event: any) => {
      if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // Only run this logic on the very first load or subsequent navigations to handle cleanup
        // But we won't set isLoading to true anymore on NavigationStart

        // Ensure loader is turned off (covers initial load case)
        if (this.isLoading()) {
          setTimeout(() => {
            this.isLoading.set(false);
          }, 2000); // Longer initial delay for aesthetic entrance
        }

        // Check for admin route after navigation ends
        if (event instanceof NavigationEnd) {
          this.showNavbar.set(!event.url.startsWith('/admin'));
          // Scroll to top on navigation end
          if (typeof window !== 'undefined') {
            window.scrollTo(0, 0);
          }
        }
      }
    });
  }
}
