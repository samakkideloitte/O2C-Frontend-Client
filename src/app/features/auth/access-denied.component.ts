import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="text-center py-20 px-4">
      <h1 class="text-6xl font-bold text-red-600">403</h1>
      <h2 class="text-xl font-semibold mt-2 mb-3">Access Denied</h2>
      <p class="text-gray-500 mb-6">You don't have permission to view this page.</p>
      <a routerLink="/catalog"
         class="inline-block px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
        Go to Catalog
      </a>
    </div>
  `
})
export class AccessDeniedComponent {}
