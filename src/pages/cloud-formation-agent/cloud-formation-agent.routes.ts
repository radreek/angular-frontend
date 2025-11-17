import { Routes } from '@angular/router';
import { CloudFormationAgentMainComponent } from './cloud-formation-agent-main/cloud-formation-agent-main.component';

export default [
  {
    path: '',
    loadComponent: () =>
      import('./cloud-formation-agent-layout/cloud-formation-agent-layout.component').then(
        (c) => c.CloudFormationAgentLayoutComponent,
      ),
    children: [
      { path: '', component: CloudFormationAgentMainComponent },
    ],
  },
] as Routes;