import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-unauthorized',
  imports: [
    RouterLink, CardModule, ButtonModule
  ],
  template:`
 <div class="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900">
  <p-card class="w-full max-w-md shadow-xl rounded-2xl p-6">
    <div class="flex flex-col items-center text-center space-y-4">
    <div class="w-48 h-48">
    <!-- Save this as: assets/images/user-not-found.svg -->
    <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" aria-labelledby="title desc" role="img">
      <title>User Not Found</title>
      <desc>A placeholder icon showing user not found with a red cross</desc>
      
      <rect width="100%" height="100%" rx="20" fill="#F9FAFB"/>
      
      <!-- User Circle Avatar -->
      <circle cx="150" cy="100" r="40" fill="#9CA3AF"/>
      
      <!-- Shoulders -->
      <path d="M90 220c0-30 30-50 60-50s60 20 60 50v10H90v-10z" fill="#D1D5DB"/>
      
      <!-- Red Cross -->
      <line x1="110" y1="190" x2="190" y2="270" stroke="#EF4444" stroke-width="12" stroke-linecap="round"/>
      <line x1="190" y1="190" x2="110" y2="270" stroke="#EF4444" stroke-width="12" stroke-linecap="round"/>
      
      <!-- Optional Label -->
      <text x="150" y="295" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#6B7280">
        User Not Found
      </text>
    </svg>

      </div>

      <h2 class="text-2xl font-semibold text-gray-800 dark:text-white">User Not Found</h2>
      <p class="text-gray-600 dark:text-gray-300">
        We couldn't find your account in the system. Please reach out to your administrator for help.  
      </p>

      <div class="flex gap-4 mt-4">

        <button
          pButton
          type="button"
          label="Back to login"
          severity="info"
          class="p-button p-button-outlined"
          routerLink="/auth/login"
        ></button>
      </div>
    </div>
  </p-card>
</div>
`
})
export class UnauthorizedComponent {

    ngOnInit(): void {
      localStorage.clear()
    }
}
