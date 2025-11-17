import { Routes } from '@angular/router';
import { HomeMainComponent } from './home-main/home-main.component';

export default [
  {
    path: '',
    loadComponent: () =>
      import('./home-layout/home-layout.component').then(
        (c) => c.HomeLayoutComponent,
      ),
    children: [
      { path: '', component: HomeMainComponent },
    ],
  },
] as Routes;