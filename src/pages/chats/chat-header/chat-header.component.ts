import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChatService } from '../services/chat.service';
import { ButtonModule } from 'primeng/button';
import { MenuItem, MessageService } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { NgClass, NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chat-header',
  imports: [
    NgIf,
    NgClass,
    ButtonModule,
    Menu,
    TooltipModule,
    DialogModule,
    TableModule,
  ],
  styleUrl: './chat-header.component.scss',
  templateUrl: './chat-header.component.html',
  providers: [MessageService],
})
export class ChatHeaderComponent implements OnInit, OnDestroy {
  influenceMappings: any[] = []
  isInfluenceMapVisible = false;
  items: MenuItem[] | undefined;
  influenceMappingsSubjectSubscription = new Subscription()

  constructor(
    private readonly chatService: ChatService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.influenceMappingsSubjectSubscription =
      this.chatService.influenceMappingsSubject.subscribe(value => {
        if (value?.length) {
          this.influenceMappings = value ?? []
        }
      })
    this.items = [
      {
        id: '0',
        label: 'Export as Text',
        icon: 'pi pi-file',
        command: () => {
          this.chatService.exportHtmlAsText(
            this.chatService.chatExport?.innerText,
          );
        },
      },
      {
        id: '1',
        label: 'Export as PDF',
        icon: 'pi pi-file-pdf',
        command: () => {
          // this.chatService.exportHtmlToPdf(this.chatService.chatExport)
          this.chatService.exportHtmlToPdf('pdf-content');
        },
      },
      {
        id: '2',
        label: 'Export as Word',
        icon: 'pi pi-file-word',
        command: () => {
          this.chatService.exportHtmlToWord(
            this.chatService.chatExport?.innerHTML,
          );
        },
      },
      {
        id: '3',
        label: 'Delete',
        icon: 'pi pi-trash',
        command: () => {
          this.chatService.deleteChat(this.chatService.chatId());
        },
      },
    ];
  }

  chatId = () => {
    return this.chatService.chatId();
  };

  title = () => {
    return this.chatService.activeChatData()?.title;
  };

  isMenuVisible = () => {
    return this.chatService.menuVisible();
  };

  openNewChat() {
    if (!this.chatService.querySent() && !this.chatService.stream()) {
      this.chatService.cleanAllChatSignals();
      this.router.navigate(['/chatbot']);
    }
  }

  toggleChatHistory() {
    this.chatService.menuVisible.set(!this.chatService.menuVisible());
    this.chatService.setCitationWidth();
    // if(this.chatService.isCitationVisible() == true){
    //   this.chatService.setCitationWidth()
    // }else{
    //   this.chatService.calculatePanelWidth()
    // }
  }

  onViewInfluenceMapClick = () => {
    this.isInfluenceMapVisible = true
  }

  ngOnDestroy(): void {
    this.influenceMappingsSubjectSubscription.unsubscribe()
  }
}
