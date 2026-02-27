import { Component, inject, signal, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FitnessService } from '../../services/fitness.service';
import { ContactForm } from '../../models/fitness.models';
import { MembershipPlan } from '../membership-plans/membership-plans.component';
import { PlansService } from '../../services/plans.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, AfterViewInit {
  private fitnessService = inject(FitnessService);
  private readonly toast = inject(ToastService);

  services = this.fitnessService.getServices();
  pricingPlans = this.fitnessService.getPricingPlans();
  testimonials = this.fitnessService.getTestimonials();
  statistics = this.fitnessService.getStatistics();
  whyChooseUs = this.fitnessService.getWhyChooseUs();

  // Featured membership plans pulled from the membership plans list.
  // Ensure the most popular plan (if present) is centered visually on the Home page.
  featuredPlans: MembershipPlan[] = [];

  constructor(private plansService: PlansService, private router: Router) { }

  ngOnInit() {
    this.plansService.list().subscribe((response: any) => {
      // API might return { plans: [] } or just []
      const plans = Array.isArray(response) ? response : (response.plans || []);
      const activePlans = plans.filter((p: any) => p.active);
      // Randomly shuffle and pick 3
      const shuffled = [...activePlans].sort(() => 0.5 - Math.random());
      const selectedRaw = shuffled.slice(0, 3);

      // Map to View Model
      const selected = selectedRaw.map((p: any) => ({
        id: p._id,
        name: p.name,
        popular: p.isPopular,
        price: p.priceUSD,
        billing: p.durationMonths === 1 ? 'Month' : `${p.durationMonths} Months`,
        features: p.features,
        bestFor: p.description
      }));

      // Try to find a popular one to center, or defaults
      const popular = selected.find((p: any) => p.popular);
      if (selected.length === 3 && popular) {
        // Arrange: [non-pop, popular, non-pop]
        const others = selected.filter((p: any) => p !== popular);
        this.featuredPlans = [others[0], popular, others[1]];
      } else {
        this.featuredPlans = selected;
      }
    });

    // Handle hash routing on component init (SSR-safe)
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setTimeout(() => this.scrollToSection(hash), 100);
      }
    }
  }

  contactForm: ContactForm = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  isSubmitting = signal(false);

  ngAfterViewInit() {
    // Handle hash routing after view is initialized (SSR-safe)
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setTimeout(() => this.scrollToSection(hash), 300);
      }
    }
  }

  scrollToSection(sectionId: string) {
    if (typeof document === 'undefined') {
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  onSubmit() {
    if (this.isFormValid()) {
      this.isSubmitting.set(true);
      this.fitnessService.sendContactMessage(this.contactForm).subscribe({
        next: () => {
          this.toast.info('Message sent! We will get back to you shortly.');
          this.contactForm = {
            name: '',
            email: '',
            subject: '',
            message: ''
          };
          this.isSubmitting.set(false);
        },
        error: (err) => {
          console.error('Contact submit failed', err);
          this.toast.info('Failed to send message. Please try again.');
          this.isSubmitting.set(false);
        }
      });
    }
  }

  isFormValid(): boolean {
    return !!(
      this.contactForm.name &&
      this.contactForm.email &&
      this.contactForm.subject &&
      this.contactForm.message
    );
  }

  private readonly USD_TO_INR = 1; // Input is now treated as INR directly

  formatINRFromUSD(price: number | string | undefined): string {
    const amount = typeof price === 'number' ? price : parseFloat(String(price || '0').replace(/[^0-9.]/g, '')) || 0;
    // No multiplication needed as admin now inputs INR
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  }

  getStars(rating: number): number[] {
    return Array(rating).fill(0);
  }

  getStarted(plan: any) {
    const price = this.formatINRFromUSD(plan.price);
    this.router.navigate(['/payment'], {
      queryParams: {
        plan: plan.name,
        price: price
      }
    });
  }
}
