export interface Service {
  id: number;
  title: string;
  description: string;
  icon: string;
  image: string;
}

export interface PricingPlan {
  id: number;
  name: string;
  sessions: string;
  price: number;
  billing: string;
  features: string[];
  popular?: boolean;
}

export interface Testimonial {
  id: number;
  name: string;
  age: number;
  role: string;
  image: string;
  rating: number;
  text: string;
}

export interface Statistic {
  id: number;
  percentage: number;
  label: string;
}

export interface WhyChooseUs {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export interface BookingForm {
  fullName: string;
  email: string;
  phone: string;
  package: string;
}

export interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}