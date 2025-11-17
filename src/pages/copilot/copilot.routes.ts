import { Routes } from '@angular/router';
import { CopilotMainComponent } from './copilot-main/copilot-main.component';

export default [
  {
    path: '',
    loadComponent: () =>
      import('./copilot-layout/copilot-layout.component').then(
        (c) => c.CopilotLayoutComponent,
      ),
    children: [
      { path: '', component: CopilotMainComponent },
    ],
  },
] as Routes;