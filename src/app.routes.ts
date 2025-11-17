import { Routes } from '@angular/router';
import { AppLayout } from './layout/components/app.layout';
import { authGuard } from './common/guard/auth.guard';
import { pageGuard } from './common/guard/page.guard';
import { UnauthorizedComponent } from './common/components/unauthorized.component';
import { AccessForbiddenComponent } from './common/components/access-forbidden.component';
// import { OnboardedUsersComponent } from './pages/useronboarding/onboarded-users/onboarded-users.component';

export const routes: Routes = [
  { path: 'auth', loadChildren: () => import('./auth/auth.routes') },
  {
    path:'unauthorized',
    component: UnauthorizedComponent
  },
  {
    path: '',
    component: AppLayout,
    canActivate: [authGuard],
    children: [
      {
        canActivate: [pageGuard],
        path: '',
        loadChildren: () => import('./pages/home/home.routes'),
        data: { roles: ['user', 'admin'] },
      },
      {
        canActivate: [pageGuard],
        path: 'chatbot',
        loadChildren: () => import('./pages/chats/chat.routes'),
        data: { roles: ['user', 'admin'] },
      },
      {
        canActivate: [pageGuard],
        path: 'documents-viewer',
        loadChildren: () => import('./pages/documents-viewer/documents-viewer.routes'),
        data: { roles: ['user', 'admin'] },
      },
      {
        canActivate: [pageGuard],
        path: 'glossary',
        loadChildren: () => import('./pages/glossary/glossary.routes'),
        data: { roles: ['user', 'admin'] },
      },
      {
        canActivate: [pageGuard],
        path: 'user-notes',
        loadChildren: () => import('./pages/user-notes/user-notes.routes'),
        data: { roles: ['user', 'admin'] },
      },
      {
        canActivate: [pageGuard],
        path: 'cloud-formation-agent',
        loadChildren: () => import('./pages/cloud-formation-agent/cloud-formation-agent.routes'),
        data: { roles: ['user', 'admin'] },
      },
      {
        canActivate: [pageGuard],
        path: 'copilot',
        loadChildren: () => import('./pages/copilot/copilot.routes'),
        data: { roles: ['user', 'admin'] },
      },
      // {
      //   canActivate: [pageGuard],
      //   path: 'users',
      //   component: OnboardedUsersComponent,
      //   data: { roles: ['admin'] },
      // },
      {
        path:'no-access',
        component: AccessForbiddenComponent
      },
      {
        path: '**',
        redirectTo: '/',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '/',
    pathMatch: 'full',
  },
];
