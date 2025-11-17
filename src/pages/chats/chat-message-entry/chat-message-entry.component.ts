import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  effect,
  ElementRef,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TextareaModule } from 'primeng/textarea';
import { ChatService } from '../services/chat.service';
import { MessageModule } from 'primeng/message';
import { Router } from '@angular/router';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { SpeechService } from '../services/speech.service';
import { InputSwitchModule } from 'primeng/inputswitch';

@Component({
  selector: 'app-chat-message-entry',
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    SelectButtonModule,
    TextareaModule,
    MessageModule,
    TooltipModule,
    ProgressSpinnerModule,
    ToastModule,
    InputSwitchModule,
  ],
  providers: [
    MessageService
  ],
  templateUrl: './chat-message-entry.component.html',
  styleUrl: './chat-message-entry.component.scss',
})
export class ChatMessageEntryComponent implements OnInit {
  query = '';
  allowedFormats = '.png, .jpg, .jpeg , .mp4, .webm, .mov';
  username = localStorage.getItem('username') ?? ''
  domain = localStorage.getItem('domain') ?? '';
  querySent: any;
  emptyError: any;
  isFocused = false;
  isCanceledRecording = false;
  isProcessingRecording = false;
  webSearchEnabled = false;
  isRecording = false;
  audioChunks: Blob[] = [];
  base64Urls: string[] = []
  uploadedImages: File[] = []
  uploadedVideos: File[] = [];
  videoUrls: string[] = []
  mediaRecorder: MediaRecorder | null = null;
  activeClass:
    | string
    | string[]
    | Set<string>
    | { [klass: string]: any }
    | null
    | undefined;
  @ViewChild('messageBox', { read: ElementRef }) messageBox!: ElementRef;

  constructor(
    private router: Router,
    private readonly cdr: ChangeDetectorRef,
    private readonly chatService: ChatService,
    private readonly messageService: MessageService,
    private readonly speechService: SpeechService
  ) {
    effect(() => {
      this.query = this.chatService.chatId() ? '' : ''
    })
  }

  ngOnInit(): void {
  }
  // onValueChange(event: any) {
  //   event.target.value != ''
  //     ? (this.activeClass = 'activeicon')
  //     : (this.activeClass = '');

  //     // FIX #3: Dynamic height adjustment that shrinks on backspace
  //   this.adjustTextareaHeight();

  //   if (event.target.value != '') {
  //     // this.messageBox.nativeElement.style.overflowY = 'scroll';
  //     if (this.messageBox.nativeElement.scrollHeight >= 130) {
  //       this.messageBox.nativeElement.style.height = '130px';
  //       this.messageBox.nativeElement.classList.remove('autogrow-box');
  //     } else {
  //       this.messageBox.nativeElement.style.height = !this.emptyError
  //         ? this.messageBox.nativeElement.scrollHeight + 'px'
  //         : '24px';
  //       this.messageBox.nativeElement.classList.add('autogrow-box');
  //     }
  //   } else {
  //     this.emptyText();
  //   }
  // }
onValueChange(event: any) {
    event.target.value != ''
      ? (this.activeClass = 'activeicon')
      : (this.activeClass = '');

    if (event.target.value === '') {
      this.emptyText();
    }
  }
  emptyText() {
    this.query = '';
    this.messageBox.nativeElement.style.height = '24px';
    // this.messageBox.nativeElement.style.overflowY = 'hidden';
    this.messageBox.nativeElement.classList.remove('autogrow-box');
    this.activeClass = '';
  }

  emptyErrorFlag() {
    this.emptyError = true;
    setTimeout(() => {
      this.emptyError = false;
    }, 2000);
  }

  onKeyUpChange(event: any) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      this.query.replace(/[\n\r\s\t]+/g, '') == '' &&
      !this.chatService.querySent()
    ) {
      event.preventDefault();
      this.emptyErrorFlag();
      this.emptyText();
    }
  }
  // onKeyDownChange(event: any) {
  //   if (
  //     event.key === 'Enter' &&
  //     !event.shiftKey &&
  //     this.query.replace(/[\n\r\s\t]+/g, '') == ''
  //   ) {
  //     this.emptyErrorFlag();
  //     this.emptyText();
  //   } else {
  //     if (
  //       event.key === 'Enter' &&
  //       !event.shiftKey &&
  //       this.query.replace(/[\n\r\s\t]+/g, '') != ''
  //     ) {
  //       this.getChatId(this.username)
  //     }
  //   }
  // }

  onKeyDownChange(event: any) {
    // FIX #1: Prevent textarea expansion on Enter submission
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault(); // Prevent default newline behavior
      
      if (this.query.replace(/[\n\r\s\t]+/g, '') === '') {
        this.emptyErrorFlag();
        this.emptyText();
      } else if (this.query.replace(/[\n\r\s\t]+/g, '') !== '') {
        this.getChatId(this.username);
      }
    }
  }

  getChatId = (username: string) => {
    if (!this.chatService.querySent() && !this.chatService.stream() && this.query != '') {
      const uploadedImagesVideos = [...this.uploadedImages, ...this.uploadedVideos]
      this.chatService.query.set(this.query);
      this.chatService.querySent.set(true);
      this.chatService.webSearchEnabled.set(this.webSearchEnabled);

      this.chatService.uploadedImagesVideosSubject.next(uploadedImagesVideos)

      if (this.chatService.chatConversations().length === 0) {
        this.chatService.getChatId(username).subscribe({
          next: (getChatIdRes: any) => {
            this.base64Urls = []
            this.uploadedImages = []
            this.uploadedVideos = []
            this.router.navigate([`chatbot/${getChatIdRes?.chat_id}`]);
          },
          error: (getChatIdErr: any) => {
            console.error(
              'Something went wrong while fetching Chat ID. ERROR -> ',
              getChatIdErr
            )
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Something went wrong while fetching Chat ID'
            });
          },
        })
      } else {
        this.base64Urls = []
        this.uploadedImages = []
        this.uploadedVideos = []
      }

      setTimeout(() => {
        this.emptyText();
      }, 300);
    }
  }

  convertFileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  }

  onSampleFilesUpload = (event: any) => {
    const files = (event.target.files as FileList)

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (file.type.startsWith('image/')) {
        // if selected file is image
        this.convertFileToBase64(file).then(base64 => {
          this.base64Urls.push(base64);
          this.uploadedImages.push(file);
        }).catch(err => {
          console.error('Error converting image file:', err);
        });
      } else if (file.type.startsWith('video/')) {
        this.uploadedVideos.push(file);
      } else {
        console.warn('Unsupported file type:', file.type);
      }
    }

    event.target.value = null;
  }

  onDeleteImageClick = (index: number) => {
    this.base64Urls.splice(index, 1);
    this.uploadedImages.splice(index, 1);
  }


  onDeleteVideoClick = (index: number) => {
    this.videoUrls.splice(index, 1);
    this.uploadedVideos.splice(index, 1);
  }

  onDictateClick = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    this.audioChunks = [];
    this.isRecording = true;
    this.isCanceledRecording = false;
    this.mediaRecorder = new MediaRecorder(stream);
    this.cdr.detectChanges();

    this.mediaRecorder.ondataavailable = (event) => {
      this.audioChunks.push(event.data);
    };

    this.mediaRecorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      this.isRecording = false;

      if (this.isCanceledRecording) {
        return;
      }

      if (this.audioChunks.length > 0) {
        const formData = new FormData()
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });

        formData.append('file', audioBlob, 'recording.webm');

        this.chatService.getQueryFromAudio(formData).subscribe({
          next: (getQueryFromAudioRes: any) => {
            this.isProcessingRecording = false
            this.query = getQueryFromAudioRes?.question ?? ''
            // if (this.query) {
            //   this.getChatId(this.username);
            // }
            this.cdr.detectChanges()
          },
          error: (getQueryFromAudioErr: any) => {
            this.isProcessingRecording = false
            console.log(
              'Something went wrong while fetching query from audio. ERROR -> ',
              getQueryFromAudioErr
            )
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Something went wrong while fetching query from audio'
            });
          }
        })
      }

      stream.getTracks().forEach((track) => track.stop());
      this.isRecording = false;
    };

    this.mediaRecorder.start();

    // this.isRecording = true;
    // this.isCanceledRecording = false;

    // if (this.isCanceledRecording) {
    //   return;
    // }

    // this.speechService.start((text: string) => {
    //   this.query = text;
    // });
  }

  onCancelClick = () => {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.isCanceledRecording = true;
      this.mediaRecorder.stop();
    }
    this.audioChunks = [];
    this.isRecording = false;
    this.cdr.detectChanges();

    // this.isCanceledRecording = true;
    // this.isRecording = false;

    // this.speechService.cancel();
    // this.query = '';
  }

  onSubmitClick = () => {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.isRecording = false;
      this.isCanceledRecording = false;
      this.isProcessingRecording = true;
      this.cdr.detectChanges();
      this.mediaRecorder.stop();
    }

    // this.isRecording = false;
    // this.isCanceledRecording = false;

    // this.speechService.stop();
    // this.messageBox.nativeElement.focus()
  }

  ngOnDestroy(): void { }

  adjustTextareaHeight() {
    const element = this.messageBox.nativeElement;
    
    // Force height reset to recalculate
    element.style.height = '24px';
    
    const scrollHeight = element.scrollHeight;
    
    if (this.query.trim() === '') {
      element.style.height = '24px';
      element.classList.remove('autogrow-box');
    } else if (scrollHeight >= 130) {
      element.style.height = '130px';
      element.classList.remove('autogrow-box');
    } else {
      element.style.height = scrollHeight + 'px';
      element.classList.add('autogrow-box');
    }
  }
  
}
