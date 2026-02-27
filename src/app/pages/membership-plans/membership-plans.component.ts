import { Component, ChangeDetectionStrategy, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { PlansService } from '../../services/plans.service';


export interface MembershipPlan {
  id: number;
  name: string;
  bestFor: string;
  price?: number;
  billing?: string;
  features: string[];
  popular?: boolean;
  durationMonths?: number;
}

// Plans are now fetched from the server. The shape returned by the API is used to render these cards.
// Keep a small placeholder while fetch is in progress.
export const MEMBERSHIP_PLANS: MembershipPlan[] = [];

@Component({
  selector: 'app-membership-plans',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './membership-plans.component.html',
  styleUrls: ['./membership-plans.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MembershipPlansComponent implements OnInit {
  plans = signal<MembershipPlan[]>(MEMBERSHIP_PLANS);

  private readonly USD_TO_INR = 1; // Input is now treated as INR directly

  constructor(private router: Router, private plansService: PlansService) { }

  ngOnInit() {
    this.plansService.list().subscribe((r: any) => {
      const p = (r && r.plans) || [];
      // Map server fields to local shape
      const mapped = p.map((x: any, idx: number) => {
        let billingText = 'PER MONTH';
        const d = x.durationMonths || 1;
        if (d === 3) billingText = 'PER QUARTER';
        else if (d === 6) billingText = 'HALF YEARLY';
        else if (d === 12) billingText = 'PER YEAR';
        else if (d > 100) billingText = 'ONE TIME';
        else if (d > 1) billingText = `EVERY ${d} MONTHS`;

        // If it's one-time, ensure it's marked
        if (x.name.toLowerCase().includes('lifetime') || d > 60) {
          billingText = 'ONE TIME';
        }

        return {
          id: x._id,
          name: x.name,
          bestFor: x.description || '',
          price: x.priceUSD,
          durationMonths: d,
          billing: billingText,
          features: x.features || [],
          popular: !!x.isPopular,
        };
      });
      // Sort in ascending order of price
      mapped.sort((a: any, b: any) => (a.price || 0) - (b.price || 0));
      this.plans.set(mapped);
    }, () => {
      // On error, keep the plans empty or show a fallback
      this.plans.set([]);
    });
  }
  getPlanIcon(planName: string): string {
    return '💪';
  }

  getPriceValue(price: number | string | undefined): number {
    if (typeof price === 'number') return price;
    if (!price) return 0;
    const numeric = parseFloat(String(price).replace(/[^0-9.]/g, ''));
    return isNaN(numeric) ? 0 : numeric;
  }

  formatINRFromUSD(price: number | string | undefined): string {
    const amount = this.getPriceValue(price);
    // No multiplication needed as admin now inputs INR
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  }

  formatBilling(billing: string | undefined): string {
    return billing || '';
  }

  getPlanDescription(planName: string, bestFor: string): string {
    const descriptions: { [key: string]: string } = {
      'Day Pass': 'Perfect for travelers and visitors. Full access, no commitment required.',
      'Student Saver': 'Affordable fitness for students. Get fit while you study.',
      'Basic Monthly': 'Everything you need to start your fitness journey. Simple and effective.',
      'Group Pro': 'Unlimited classes for fitness enthusiasts. Transform your body together.',
      'Performance': 'Elite training for serious athletes. Push your limits every day.',
      'Total VIP': 'The ultimate fitness experience. Premium service, premium results.'
    };
    return descriptions[planName] || `Perfect for ${bestFor.toLowerCase()}. Start your fitness journey today.`;
  }

  hasYearlyEquivalent(billing: string | undefined): boolean {
    if (!billing) return false;
    // Exclude 'Day Pass' or clear 'One-time' if identified, but for now allow most if they look recurring
    // checking for "one-time" string in billing is a good heuristic
    return !billing.toLowerCase().includes('one-time');
  }

  getYearlyBilling(price: number | string | undefined, plan: MembershipPlan): string {
    if (!price || !this.hasYearlyEquivalent(plan.billing)) return '';
    const monthlyPrice = this.getPriceValue(price);

    // If it's literally per month (durationMonths=1), then *12
    // If it's quarterly (durationMonths=3), then *4
    // Generally: (billing cycle price) * (12 / durationMonths)
    // However, the Price displayed is likely the per-duration price. 
    // And logic shows 'per month' for all, so users likely perceive the BIG number as monthly price.
    // If the big number is 1000, and it says PER MONTH, yearly is 12000.
    // So calculation is always price * 12.
    // Wait, if "Annual plan" says "100000", displayed as "100000 PER MONTH (BILLED ANNUALLY)", 
    //   then yearly is 100000. 100000 * 12 would be wrong if it's already yearly.
    //   BUT `formatBilling` says "PER MONTH (BILLED ANNUALLY)" if filename includes annually.

    // Let's rely on durationMonths.
    const duration = plan.durationMonths || 1;
    let multiplier = 12;

    // If duration is 12 months, and price is X. If text says "X per month", it implies X is monthly cost.
    // If text says "X per month (billed annually)", it implies X is monthly cost? NO, usually implies Total/12 is X.
    // But our `formatBilling` blindly returns "PER MONTH (BILLED ANNUALLY)" if it includes 'annually'.
    // If the admin entered Price=120000 for 1 year plan.
    // Display: 120000. formatBilling: PER MONTH (BILLED ANNUALLY).
    // User sees: 120000 PER MONTH. This is confusing. 
    // But assuming the user sees what they see:

    // If the user wants "Billed as X yearly".
    // If the plan is Monthly (1 month): X = price * 12.
    // If the plan is Quarterly (3 months): X = price * 4.
    // If the plan is Yearly (12 months): X = price.

    // Since we simplified mapping to calculate based on duration:
    if (duration > 0) {
      multiplier = 12 / duration;
    }

    const yearlyPrice = monthlyPrice * multiplier;
    return `Billed as ${this.formatINRFromUSD(yearlyPrice)} yearly`;
  }

  join(plan: MembershipPlan) {
    // Navigate to payment and pass selected plan as a query param
    const price = this.formatINRFromUSD(plan.price);
    this.router.navigate(['/payment'], {
      queryParams: {
        plan: plan.name,
        price: price,
        planId: plan.id
      }
    });
  }
}
