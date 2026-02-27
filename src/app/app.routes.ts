import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { MembershipPlansComponent } from './pages/membership-plans/membership-plans.component';
import { AdminComponent } from './pages/admin/admin.component';
import { AdminShellComponent } from './pages/admin/admin-shell.component';
import { DashboardComponent } from './pages/admin/dashboard.component';
import { UsersComponent } from './pages/admin/users.component';
import { PlansComponent } from './pages/admin/plans.component';
import { BranchesComponent } from './pages/admin/branches.component';
import { ContactsComponent } from './pages/admin/contacts.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { AdminGuard } from './guards/admin.guard';

import { PaymentComponent } from './pages/payment/payment';
import { LocationsComponent } from './pages/locations/locations.component';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'about', component: HomeComponent },
  { path: 'classes', component: HomeComponent },
  { path: 'membership-plans', component: MembershipPlansComponent },
  { path: 'locations', component: LocationsComponent },
  { path: 'contact', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'payment', component: PaymentComponent },
  {
    path: 'admin', component: AdminShellComponent, canActivate: [AdminGuard], children: [
      { path: '', component: DashboardComponent },
      { path: 'users', component: UsersComponent },
      { path: 'plans', component: PlansComponent },
      { path: 'branches', component: BranchesComponent },
      { path: 'contacts', component: ContactsComponent },
    ]
  }
];
