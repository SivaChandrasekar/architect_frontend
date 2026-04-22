import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Portfolio } from './pages/portfolio/portfolio';
import { About } from './pages/about/about';
import { Contact } from './pages/contact/contact';
import { Login } from './auth/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'portfolio', component: Portfolio },
  { path: 'about', component: About },
  { path: 'contact', component: Contact },
  { 
    path: 'login', 
    component: Login, 
    canActivate: [guestGuard] 
  },
  { 
    path: 'dashboard', 
    component: Dashboard,
    canActivate: [authGuard]
  }
];