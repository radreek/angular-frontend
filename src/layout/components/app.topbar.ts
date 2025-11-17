import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { LayoutService } from '../service/layout.service';
import { InputText } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { FormsModule } from '@angular/forms';
import { AppSidebar } from './app.sidebar';
import { ChatService } from '../../pages/chats/services/chat.service';

@Component({
  selector: '[app-topbar]',
  standalone: true,
  // imports: [RouterModule, CommonModule, StyleClassModule, FormsModule, AppSidebar, InputText, ButtonModule, IconField, InputIcon],
  imports: [
    RouterModule,
    CommonModule,
    StyleClassModule,
    FormsModule,
    AppSidebar,
    ButtonModule,
  ],
  template: `
    <div class="topbar-start">
      <button
        pButton
        #menubutton
        type="button"
        class="topbar-menubutton p-trigger duration-300"
        (click)="onMenuButtonClick()"
      >
        <i class="pi pi-bars"></i>
      </button>
    </div>

    <div class="layout-topbar-menu-section">
      <div app-sidebar></div>
    </div>
    <div class="topbar-end">
      <ul class="topbar-menu">
        <li></li>
      </ul>
    </div>
  `,
  host: {
    class: 'layout-topbar',
  },
})
export class AppTopbar {
  layoutService = inject(LayoutService);

  el = inject(ElementRef);

  @ViewChild('menubutton') menuButton!: ElementRef;

  @ViewChild(AppSidebar) appSidebar!: AppSidebar;

  constructor(private readonly chatService: ChatService) {}

  onMenuButtonClick() {
    this.layoutService.onMenuToggle();
  }

  onRightMenuButtonClick() {
    // this.chatService.setIsRightDrawerVisibleSubject(true)
  }

  onTopbarItemClick() {
    document.body.click();
  }
}
