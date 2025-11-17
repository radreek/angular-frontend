import { Routes } from '@angular/router';
import { DocumentsViewerMainComponent } from './documents-viewer-main/documents-viewer-main.component';

export default [
  {
    path: '',
    loadComponent: () =>
      import('./documents-viewer-layout/documents-viewer-layout.component').then(
        (c) => c.DocumentsViewerLayoutComponent,
      ),
    children: [
      { path: '', component: DocumentsViewerMainComponent },
    ],
  },
] as Routes;