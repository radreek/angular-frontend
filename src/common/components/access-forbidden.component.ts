import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-access-forbidden',
  imports: [RouterLink],
  template:`  
  <div class="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
  <div class="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
    <div class="text-red-500 mb-4">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M18.364 5.636l-1.414-1.414L12 9.172 7.05 4.222 5.636 5.636 10.586 10.586 5.636 15.536l1.414 1.414L12 12.828l4.95 4.95 1.414-1.414-4.95-4.95z" />
      </svg>
    </div>
    <h1 class="text-2xl font-bold text-gray-800 mb-2">403 - Unauthorized</h1>
    <p class="text-gray-600 mb-6">You do not have permission to view this page.</p>
    <a routerLink="/chatbot" class="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
      Go to Home
    </a>
  </div>
</div>`
})
export class AccessForbiddenComponent {

}
