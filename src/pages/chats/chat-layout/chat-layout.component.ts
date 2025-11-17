import {
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
// import { ChatSuggestedQuestionsComponent } from '../chat-suggested-questions/chat-suggested-questions.component';
import { ChatMessageEntryComponent } from '../chat-message-entry/chat-message-entry.component';
import { ChatSidebarComponent } from '../chat-sidebar/chat-sidebar.component';
import { ChatHeaderComponent } from '../chat-header/chat-header.component';
import { ChatService } from '../services/chat.service';
import { trigger, style, animate, transition } from '@angular/animations';
import { Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
// import { SplitterModule } from 'primeng/splitter';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { ChatCitationComponent } from '../chat-citation/chat-citation.component';
import { AppFooter } from '../../../common/components/app.footer';
import { MenuItem, MessageService } from 'primeng/api';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-chat-layout',
  imports: [
    NgIf,
    // NgFor,
    NgClass,
    RouterOutlet,
    ButtonModule,
    // SplitterModule,
    ChatSidebarComponent,
    ChatMessageEntryComponent,
    ChatHeaderComponent,
    ChatCitationComponent,
    AppFooter,
  ],
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-30px) scale(0.95)' }),
        animate(
          '600ms ease-out',
          style({ opacity: 1, transform: 'translateX(0) scale(1)' }),
        ),
      ]),
      transition(':leave', [
        animate(
          '600ms ease-in',
          style({ opacity: 0, transform: 'translateX(-30px) scale(0.95)' }),
        ),
      ]),
    ]),
  ],
  templateUrl: './chat-layout.component.html',
  styles: `
    /* start resizer */
    .splitter {
      display: none;

      @media (min-width: 991px) {
        width: 100%;
        height: auto;
        display: flex;
      }
    }

    #separator {
      cursor: col-resize;
      background-repeat: no-repeat;
      background-position: center;
      -moz-user-select: none;
      -ms-user-select: none;
      user-select: none;
    }

    #first {
      width: 60%;
      min-width: 10px;
    }

    .first-100 {
      width: 100% !important;
    }

    #second {
      width: 40%;
      min-width: 10px;
    }
    /* end resizer */
  `,
})
export class ChatLayoutComponent implements OnInit, OnDestroy {
  username = localStorage.getItem('username') ?? ''
  items: MenuItem[] | undefined;
  @ViewChild('scrollContainer') scrollContainer!: ElementRef<HTMLDivElement>;
  constructor(private readonly chatService: ChatService) {}

  ngOnInit(): void {
    this.chatService.loadHistory(this.username, 1);
    this.items = [
      { id: '0', label: 'Text', icon: 'pi pi-file' },
      { id: '1', label: 'PDF', icon: 'pi pi-file-pdf', severity: 'danger' },
      { id: '2', label: 'Word', icon: 'pi pi-file-word', severity: 'info' },
    ];
  }

  ngAfterViewInit(): void {
    this.chatService.scrollContainer = this.scrollContainer.nativeElement;
    this.chatService.dragElement(
      document.getElementById('separator') as HTMLElement,
      'H',
    );
  }

  ngAfterViewChecked(){
    this.chatService.setCitationWidth();
  }

  chatId = () => {
    return this.chatService.chatId();
  };

  isMenuVisible = () => {
    return this.chatService.menuVisible();
  };

  isCitationVisible = () => {
    return this.chatService.isCitationVisible();
  };

  openCitationWindow(e: any) {
    this.chatService.isCitationVisible.set(e?.isWindowOpen);
    setTimeout(() => {
      this.chatService.setCitationWidth();
    }, 300);
  }

  ngOnDestroy(): void {}
}
