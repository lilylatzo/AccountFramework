import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage),
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes), 
  },
  {
    path: 'register-name',
    loadComponent: () => import('./register/register-name/register-name.page').then( m => m.RegisterNamePage)
  },
  {
    path: 'register-email',
    loadComponent: () => import('./register/register-email/register-email.page').then( m => m.RegisterEmailPage)
  },
  {
    path: 'register-phone',
    loadComponent: () => import('./register/register-phone/register-phone.page').then( m => m.RegisterPhonePage)
  },
  {
    path: 'register-password',
    loadComponent: () => import('./register/register-password/register-password.page').then( m => m.RegisterPasswordPage)
  },
];