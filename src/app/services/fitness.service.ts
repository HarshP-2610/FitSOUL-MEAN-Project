import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Service, PricingPlan, Testimonial, Statistic, WhyChooseUs, ContactForm } from '../models/fitness.models';

@Injectable({
  providedIn: 'root'
})
export class FitnessService {
  private http = inject(HttpClient);

  private services = signal<Service[]>([
    {
      id: 1,
      title: 'PERSONALIZED TRAINING PROGRAMS',
      description: 'Custom workout plans tailored to your fitness goals and lifestyle.',
      icon: '💪',
      image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&h=400&fit=crop'
    },
    {
      id: 2,
      title: 'NUTRITIONAL COACHING & GUIDANCE',
      description: 'Expert nutrition advice to fuel your fitness journey.',
      icon: '🥗',
      image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600&h=400&fit=crop'
    },
    {
      id: 3,
      title: 'YOGA & MINDFULNESS CLASSES',
      description: 'Find balance and inner peace through mindful movement.',
      icon: '🧘',
      image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=400&fit=crop'
    },
    {
      id: 4,
      title: 'HIGH-INTENSITY INTERVAL TRAINING',
      description: 'Burn maximum calories with our HIIT training sessions.',
      icon: '🔥',
      image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&h=400&fit=crop'
    }
  ]);

  private pricingPlans = signal<PricingPlan[]>([
    {
      id: 1,
      name: 'BASIC',
      sessions: '20 Sessions/Month',
      price: 49.99,
      billing: 'Billed Monthly',
      features: [
        'Personalized Workout Programs',
        'Access to Group Fitness Classes',
        'Nutritional Guidance'
      ]
    },
    {
      id: 2,
      name: 'PLUS',
      sessions: '30 Sessions/Month',
      price: 59.99,
      billing: 'Billed Monthly',
      popular: true,
      features: [
        'Personalized Workout Programs',
        'Access to Group Fitness Classes',
        'Nutritional Guidance',
        'Dedicated Coach'
      ]
    },
    {
      id: 3,
      name: 'PRO',
      sessions: 'Unlimited Sessions/Month',
      price: 69.99,
      billing: 'Billed Monthly',
      features: [
        'Personalized Workout Programs',
        'Access to Group Fitness Classes',
        'Nutritional Guidance',
        'Dedicated Coach',
        'Priority Scheduling'
      ]
    }
  ]);

  private testimonials = signal<Testimonial[]>([
    {
      id: 1,
      name: 'Alex Taylor',
      age: 33,
      role: 'Professional',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop',
      rating: 5,
      text: 'Achieved my fitness goals with personalized training and consistent support.'
    },
    {
      id: 2,
      name: 'Mark Davids',
      age: 45,
      role: 'Entrepreneur',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
      rating: 5,
      text: 'The personalized approach transformed my fitness journey at 45.'
    },
    {
      id: 3,
      name: 'Sarah Oliver',
      age: 30,
      role: 'Marketing Executive',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
      rating: 5,
      text: 'Integrated fitness seamlessly into my busy schedule with amazing results.'
    }
  ]);

  private statistics = signal<Statistic[]>([
    { id: 1, percentage: 95, label: 'Sustainable Results' },
    { id: 2, percentage: 92, label: 'Client Satisfaction' },
    { id: 3, percentage: 97, label: 'Long-term Results' }
  ]);

  private whyChooseUs = signal<WhyChooseUs[]>([
    {
      id: 1,
      title: 'Assurance of Certified Expertise',
      description: 'Our certified professionals are committed to helping you achieve your fitness goals with proven methods and personalized attention.',
      icon: '🛡️'
    },
    {
      id: 2,
      title: 'Proven Success Stories',
      description: 'We have a track record of success with countless client transformations and positive testimonials from satisfied members.',
      icon: '💬'
    },
    {
      id: 3,
      title: 'Personalized Approach',
      description: 'Every fitness journey is unique. We provide a personalized approach tailored to your specific needs, goals, and lifestyle.',
      icon: '👤'
    },
    {
      id: 4,
      title: 'Supportive Community',
      description: 'Join a vibrant community of like-minded individuals who motivate and inspire each other to reach new heights.',
      icon: '🤝'
    }
  ]);

  getServices() {
    return this.services.asReadonly();
  }

  getPricingPlans() {
    return this.pricingPlans.asReadonly();
  }

  getTestimonials() {
    return this.testimonials.asReadonly();
  }

  getStatistics() {
    return this.statistics.asReadonly();
  }

  getWhyChooseUs() {
    return this.whyChooseUs.asReadonly();
  }

  sendContactMessage(data: ContactForm) {
    return this.http.post('/api/contact', data);
  }

  getBranches() {
    return this.http.get<{ branches: any[] }>('/api/branches');
  }
}
