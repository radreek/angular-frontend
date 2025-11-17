import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Popover, PopoverModule } from 'primeng/popover';
import { ButtonModule } from 'primeng/button';
import { ChatService } from '../services/chat.service';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-chat-history-list',
  imports: [CommonModule, PopoverModule, ButtonModule, ToastModule],
  standalone: true,
  templateUrl: './chat-history-list.component.html',
})
export class ChatHistoryListComponent {
  @ViewChild('historyScrollContainer')
  historyScrollContainer!: ElementRef<HTMLDivElement>;
  constructor(
    private readonly chatService: ChatService,
    private router: Router,
    private messageService: MessageService,
  ) { }

  onScroll(): void {
    const { scrollTop, scrollHeight, clientHeight } =
      this.historyScrollContainer.nativeElement;
    const nearBottom = scrollTop + clientHeight >= scrollHeight - 100;

    if (nearBottom && !this.chatService.isLoading()) {
      this.chatService.loadNextPage();
    }
  }
  openChat(id: string) {
    if (!this.chatService.querySent() && !this.chatService.stream()) {
      this.chatService.isCitationVisible.set(false)
      this.router.navigate([`chatbot/${id}`]);
    }
  }

  deleteChat(id: string) {
    this.chatService.deleteChat(id).subscribe({
      next: () => {
        this.chatService.chats.update((prev) =>
          prev.filter((chat) => chat.chat_id !== id),
        );
        this.chatService.chatId.set(null);
        this.router.navigate([`/chatbot`]);
      },
      error: (deleteChatErr: any) => {
        console.error(
          'Something went wrong while deleting the chat. ERROR -> ',
          deleteChatErr
        )
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while deleting the chat',
        });
      },
    });
  }

  chatId = () => {
    return this.chatService.chatId();
  };

  groupedChats = () => {
    return this.chatService.groupedChats();
  };

  isLoading = () => {
    return this.chatService.isLoading();
  };
}
