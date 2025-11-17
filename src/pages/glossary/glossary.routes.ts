import { Routes } from '@angular/router';
import { GlossaryMainComponent } from './glossary-main/glossary-main.component';

export default [
  {
    path: '',
    loadComponent: () =>
      import('./glossary-layout/glossary-layout.component').then(
        (c) => c.GlossaryLayoutComponent,
      ),
    children: [
      { path: '', component: GlossaryMainComponent },
    ],
  },
] as Routes;