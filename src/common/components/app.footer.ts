import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: '[app-footer]',
  standalone: true,
  // imports: [RouterModule, CommonModule, StyleClassModule, FormsModule, AppSidebar, InputText, ButtonModule, IconField, InputIcon],
  imports: [CommonModule],
  template: `<span
    class="text-xs p-2 font-medium text-gray-800 dark:text-gray-400"
    >  2025 | Machine Mesh AI | All Rights Reserved
  </span>`,
})
export class AppFooter {}
