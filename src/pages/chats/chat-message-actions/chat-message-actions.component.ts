import {
  Component,
  EventEmitter,
  Output,
  Signal,
  ViewChild,
  input,
  signal,
} from '@angular/core';
import { trigger, style, animate, transition } from '@angular/animations';
import { Menu } from 'primeng/menu';
import { Popover, PopoverModule } from 'primeng/popover';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { TextareaModule } from 'primeng/textarea';
import { MenuItem, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { NgClass, NgIf } from '@angular/common';
import { ChatService } from '../services/chat.service';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
// import jsPDF from 'jspdf';
// import html2canvas from 'html2canvas';
@Component({
  selector: 'app-chat-message-actions',
  imports: [
    NgIf,
    NgClass,
    ButtonModule,
    Menu,
    PopoverModule,
    SelectButtonModule,
    FormsModule,
    TextareaModule,
    SelectModule,
    ToastModule,
  ],
  providers: [
    MessageService,
  ],
  templateUrl: './chat-message-actions.component.html',
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.95)' }),
        animate(
          '600ms 100ms ease-in-out',
          style({ opacity: 1, transform: 'scale(1)' }),
        ),
      ]),
      transition(':leave', [
        animate(
          '1500ms ease-out',
          style({ opacity: 0, transform: 'scale(0.95)' }),
        ),
      ]),
    ]),
  ],
})
export class ChatMessageActionsComponent {
  @ViewChild('oplike') oplike!: Popover;
  @ViewChild('opdislike') opdislike!: Popover;
  readonly convodata = input<{
    chat_id: string | null;
    message_id: string | null | undefined;
    response_number: number | null | undefined;
    message_content: string | null | undefined,
  } | null>(null);
  readonly feedbackActiondata = input<any>(null);
  assessment: string = 'Incorrect';
  description: string = '';
  items: MenuItem[] | undefined;
  stateOptions: any[] = [
    { label: 'Incorrect', value: 'Incorrect' },
    { label: 'Partially Correct', value: 'Partially Correct' },
  ];
  showTooltip = false;
  feedbackData = signal<any>(null);
  isTranslating = signal<boolean>(false);
  selectedSourceLanguage: any = { name: 'English', code: 'en' }
  selectedTargetLanguage: any = { name: 'English', code: 'en' }
  sourceLanguages: any[] = [
    { name: 'English', code: 'en' },
    // { name: 'German', code: 'de' },
    // { name: 'French', code: 'fr' },
    // { name: 'Spanish', code: 'es' },
    // { name: 'Chinese', code: 'zh' },
    // { name: 'Japanese', code: 'ja' },
  ]
  targetLanguages: any[] = [
    { name: 'English', code: 'en' },
    { name: 'German', code: 'de' },
    { name: 'French', code: 'fr' },
    { name: 'Spanish', code: 'es' },
    { name: 'Chinese', code: 'zh' },
    { name: 'Japanese', code: 'ja' },
  ]
  @Output() chatMessageActionsEventEmitter = new EventEmitter<any>();
  constructor(
    private readonly messageService: MessageService,
    private readonly chatService: ChatService
  ) { }

  ngOnInit(): void {
    this.items = [
      {
        id: '0',
        label: 'Text',
        icon: 'pi pi-file',
        command: () => {
          const messageExport = document.getElementById(
            'message-export' + this.convodata()?.message_id,
          );
          this.chatService.exportHtmlAsText(messageExport?.innerText);
        },
      },
      {
        id: '1',
        label: 'PDF',
        icon: 'pi pi-file-pdf',
        severity: 'danger',
        command: () => {
          // this.chatService.exportHtmlToPdf(messageExport)
          this.chatService.exportHtmlToPdf(
            'message-export' + this.convodata()?.message_id,
          );
        },
      },
      {
        id: '2',
        label: 'Word',
        icon: 'pi pi-file-word',
        severity: 'info',
        command: () => {
          const messageExport = document.getElementById(
            'message-export' + this.convodata()?.message_id,
          );
          this.chatService.exportHtmlToWord(messageExport?.innerHTML);
        },
      },
    ];
    this.feedbackData.set(this.feedbackActiondata());
  }

  toggleLike(event: Event) {
    if (this.feedbackData()?.feedback == 2) {
      this.description = '';
      this.oplike.toggle(event);
    }
  }

  toggleDisLike(event: Event) {
    if (this.feedbackData()?.feedback == 2) {
      this.assessment = 'Incorrect';
      this.description = '';
      this.opdislike.toggle(event);
    }
  }

  saveFeedback(type: number) {
    this.feedbackData.update((feedback) => {
      return {
        ...feedback,
        feedback: type,
        assessment: type == 0 ? this.assessment : null,
        feedback_description: this.description,
        chat_id: this.convodata()?.chat_id,
        message_id: this.convodata()?.message_id,
        response_number: this.convodata()?.response_number,
      };
    });
    type == 1 ? this.oplike.toggle(event) : this.opdislike.toggle(event);
    this.chatService.feedback(this.feedbackData()).subscribe({
      next: (data: any) => {
        this.showTooltip = true;
        setTimeout(() => {
          this.showTooltip = false;
        }, 1500);
      },
      error: (err) => {
        this.feedbackData.set(this.feedbackActiondata());
      },
    });
  }

  onTranslateClick = (languageOp: Popover) => {
    // Start loading state
    this.isTranslating.set(true);

    // Get the original message content
    let textToTranslate = this.convodata()?.message_content ?? '';

    // Remove citation tags but keep the text inside them
    textToTranslate = textToTranslate.replace(/]*>(.*?)<\/antml:cite>/g, '$1');

    // Remove any other HTML tags that shouldn't be translated
    textToTranslate = textToTranslate.replace(/<\/?[^>]+(>|$)/g, "");

    const reqBody = {
      "text": textToTranslate,
      "source_language": "en",
      "target_language": this.selectedTargetLanguage.code
    }

    this.chatService.getTranslation(reqBody).subscribe({
      next: (getTranslationRes: any) => {
        // Stop loading state
        this.isTranslating.set(false);

        // Close the popover
        languageOp.hide();

        // Emit the translation result to parent component
        this.chatMessageActionsEventEmitter.emit(getTranslationRes);

        // Wait longer for the DOM to update with translated content
        setTimeout(() => {
          // Use the chat service's scrollToBottom method if available
          if (this.chatService.scrollContainer) {
            this.chatService.scrollToBottomSmooth();
          } else {
            // Fallback: scroll the window to bottom
            window.scrollTo({
              top: document.documentElement.scrollHeight,
              behavior: 'smooth'
            });
          }
        }, 500); // Increased timeout to allow content to render
      },
      error: (getTranslationErr: any) => {
        // Stop loading state
        this.isTranslating.set(false);

        console.error(
          'Something went wrong while translating the response. ERROR -> ',
          getTranslationErr
        );

        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while translating the response'
        });
      }
    })
  }
}
