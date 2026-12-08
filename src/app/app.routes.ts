import { Routes } from '@angular/router';
import { authGuard } from './core/auth/route-guard';

export const routes: Routes = [
    {path:'signin',loadComponent:() => import('./core/user-mgmt/user-signup-component/user-signup-component').then((m) => m.UserSignupComponent)},
    {path:'signup',loadComponent:() => import('./core/user-mgmt/user-login-component/user-login-component').then((m) => m.UserLoginComponent)},
    {
        path:'dashboard',
        canActivate:[authGuard],
        loadComponent:() => import('./core/user-mgmt/dashboard-component/dashboard-component').then((m)=> m.DashboardComponent),

    },
    {
        path:'', redirectTo:'signin', pathMatch:'full'
    }
];
