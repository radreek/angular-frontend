import { Routes } from '@angular/router';
import { UserNotesMainComponent } from './user-notes-main/user-notes-main.component';

export default [
  {
    path: '',
    loadComponent: () =>
      import('./user-notes-layout/user-notes-layout.component').then(
        (c) => c.UserNotesLayoutComponent,
      ),
    children: [
      { path: '', component: UserNotesMainComponent },
    ],
  },
] as Routes;