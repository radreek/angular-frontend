import { Routes } from '@angular/router';
import { ChatComponent } from './chat/chat.component';

export default [
  {
    path: '',
    loadComponent: () =>
      import('./chat-layout/chat-layout.component').then(
        (c) => c.ChatLayoutComponent,
      ),
    children: [
      { path: '', component: ChatComponent },
      { path: ':id', component: ChatComponent },
    ],
  },
] as Routes;
