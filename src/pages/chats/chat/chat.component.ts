import { CommonModule } from '@angular/common';
import {
  AfterViewChecked,
  Component,
  effect,
  ElementRef,
  // signal,
  ViewChild,
} from '@angular/core';
import { ChatService } from '../services/chat.service';
import { NgFor, NgIf } from '@angular/common';
// import { ChatConversation, AssistantResponse } from '../chat.interface';
import { ButtonModule } from 'primeng/button';
import { Panel } from 'primeng/panel';
import { ActivatedRoute } from '@angular/router';
import { StreamService } from '../services/stream.service';
import { HighlightService } from '../services/highlight.service';
import { ReplaceWithCitationPipe } from '../../../common/pipe/replace-with-citation.pipe';
import { SafePipe } from '../../../common/pipe/safe.pipe';
// import { MsalService } from '@azure/msal-angular';
import { HttpEventType } from '@angular/common/http';
import { filter } from 'rxjs/operators';

import { ChatMessageActionsComponent } from '../chat-message-actions/chat-message-actions.component';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { forkJoin, map, Subscription, switchMap } from 'rxjs';
import { DialogModule } from 'primeng/dialog';
import { SkeletonModule } from 'primeng/skeleton';
import { PlotlyModule } from 'angular-plotly.js';
import * as PlotlyJS from 'plotly.js-dist-min';

PlotlyModule.plotlyjs = PlotlyJS;

@Component({
  selector: 'app-chat',
  imports: [
    CommonModule,
    NgIf,
    NgFor,
    Panel,
    ButtonModule,
    ReplaceWithCitationPipe,
    SafePipe,
    ChatMessageActionsComponent,
    ToastModule,
    DialogModule,
    SkeletonModule,
    PlotlyModule,
  ],
  providers: [
    MessageService,
  ],
  templateUrl: './chat.component.html',
  styles: `
    ::ng-deep {
      .citation-badge {
        display: inline-block;
        text-align: center;
        background: var(--primary-color);
        width: 18px;
        height: 18px;
        border-radius: 50%;
        font-size: 12px;
        font-weight: 600;
        color: var(--primary-color-text);
        cursor: pointer;
      }
    }
    .visualization-toggle {
  background: none;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
}

    .streaming-loader {
      width: 33px;
      aspect-ratio: 2;
      --_g: no-repeat radial-gradient(circle closest-side, var(--primary-color) 90%, #0000);
      background: 
        var(--_g) 0%   50%,
        var(--_g) 50%  50%,
        var(--_g) 100% 50%;
      background-size: calc(100%/3) 50%;
      animation: streaming-animation 1s infinite linear;
    }

    @keyframes streaming-animation {
      20% { background-position: 0%   0%, 50%  50%, 100%  50% }
      40% { background-position: 0% 100%, 50%   0%, 100%  50% }
      60% { background-position: 0%  50%, 50% 100%, 100%   0% }
      80% { background-position: 0%  50%, 50%  50%, 100% 100% }
    }

    .thinking-loader {
      width: 20px;
      aspect-ratio: 4;
      background: radial-gradient(circle closest-side, var(--primary-color) 90%, #0000) 0/calc(100%/3) 100% space;
      clip-path: inset(0 100% 0 0);
      animation: thinking-animation 1s steps(4) infinite;
    }

    @keyframes thinking-animation { to { clip-path: inset(0 -34% 0 0) } }
  `,
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('chatExport', { static: false }) chatExport!: ElementRef;
  messageList: any = [];
  uploadedImagesVideos: File[] = [];
  uploadedImagesVideosInfo: any[] = []
  lastIndex = this.messageList.length;
  isDownloading: boolean = false;
  btnCopyText = 'Copy';
  btnCopyIconName = 'pi pi-copy';
  btnSeverity: any = 'secondary';
  username = localStorage.getItem('username') ?? ''
  shouldAutoScroll = true;
  isImageModalVisible = false;
  modalImageUrl = '';
  botStatus = 'Thinking';
  timeout1: any = null;
  timeout2: any = null;
  timeout3: any = null;
  getInfluenceMappingsFromQuestionSub = new Subscription()
  rectangles = new Array(5);
  private sqlVisibility: Record<string, boolean> = {};
  private chartVisibility: Record<string, boolean> = {};

  constructor(
    private route: ActivatedRoute,
    private readonly messageService: MessageService,
    private readonly chatService: ChatService,
    private readonly streamService: StreamService,
    private readonly highlightService: HighlightService,
    // private authService: MsalService,
  ) {
    effect(() => {
      if (this.chatService.chatId() != null && this.chatService.querySent()) {
        this.streamMessage();
      }
    });
  }

  ngOnInit(): void {
    this.chatService.uploadedImagesVideosSubject.subscribe(value => {
      if (value.length) {
        this.uploadedImagesVideos = value
      }
    })

    this.route.paramMap.subscribe((params) => {
      this.chatService.chatId.set(params.get('id'));
      this.chatService.chatIdSubject.next((params.get('id') ?? ''))
      params.get('id') == null ? this.chatService.cleanAllChatSignals() : '';
      if (params.get('id') != null && this.chatService.querySent() == false) {
        this.getChat();
      }
      if (params.get('id') != null && this.chatService.querySent() == true) {
        this.streamMessage();
      }
      this.chatService.setCitationWidth();
    });
  }

  ngAfterViewInit(): void {
    this.chatService.chatExport = this.chatExport?.nativeElement;
  }

  ngAfterViewChecked(): void {
    this.highlightService.highlightAll();
  }

  getUserName = () => {
    // return this.authService.instance.getActiveAccount()?.name;
    return (localStorage.getItem('username')?.split('@')[0] ?? '');
  };

  chatConversations = () => {
    return this.chatService.chatConversations();
  };

  collapsed = () => { return this.chatService.collapsed() }

  panelwidth() {
    return `${this.chatService.panelWidth()}px`;
  }

  copyInputMessage(copyText: any) {
    this.btnCopyText = 'Copied';
    this.btnCopyIconName = 'pi pi-check';
    this.btnSeverity = 'primary';

    let selBox = document.createElement('textarea');
    selBox.style.position = 'absolute';
    selBox.style.left = '-9999px'; // Push off-screen
    selBox.style.top = '0';
    selBox.value = copyText;
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);

    setTimeout(() => {
      this.btnCopyText = 'Copy';
      this.btnCopyIconName = 'pi pi-copy';
      this.btnSeverity = 'secondary';
    }, 1000);
  }

  getChat() {
    this.chatService.getChat(this.chatService.chatId()).subscribe({
      next: (data: any) => {
        const lastUserQuestion =
          data?.chat_conversations[data?.chat_conversations?.length - 1]?.data?.content ?? ''

        const influenceMappingsReqBody = {
          "chat_id": data?.chat_id ?? '',
          "prompt": lastUserQuestion ?? ''
        }

        this.chatService.chatConversations.set(data.chat_conversations);
        this.chatService.activeChatData.set({
          chat_id: data?.chat_id,
          title: data?.title,
          updated_on: data?.updated_on,
        });
        this.chatService.scrollToBottom();

        this.getInfluenceMappingsFromQuestionSub =
          this.chatService.getInfluenceMappingsFromQuestion(influenceMappingsReqBody).subscribe({
            next: (res: any) => {
              this.chatService.influenceMappingsSubject.next(res?.data?.influence_mappings ?? [])
            },
            error: (err: any) => {
              console.error(
                'Something went wrong while getting the influence mappings. ERROR -> ',
                err
              )
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Something went wrong while getting the influence mappings'
              });
            }
          })
      },
      error: (getChatErr: any) => {
        console.error(
          'Something went wrong while getting the chat. ERROR -> ',
          getChatErr
        )
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while getting the chat'
        });
      },
    });
  }

  uploadImagesVideosToS3 = (): Promise<any[]> => {
    if (this.uploadedImagesVideos.length) {
      const uploadRequests = this.uploadedImagesVideos.map(uploadedImgVid => {
        const getPresignedUrlReqBody = {
          file_name: uploadedImgVid.name,
          file_type: uploadedImgVid.type,
          username: this.username ?? '',
        };

        return this.chatService.getPresignedUrl(getPresignedUrlReqBody).pipe(
          switchMap((getPresignedUrlRes: any) => {
            const presignedUrl = getPresignedUrlRes?.data?.presigned_url ?? '';

            return this.chatService.uploadToS3(uploadedImgVid, presignedUrl).pipe(
              map(uploadEvent => ({
                file: uploadedImgVid,
                presignedUrl,
                uploadEvent
              }))
            );
          })
        );
      });

      return new Promise((resolve, reject) => {
        forkJoin(uploadRequests).subscribe({
          next: (results) => {
            const uploadedFilesInfo = results.map(r => ({
              "file_s3_url": r.presignedUrl.split('?')[0],
              "file_type": r.file.type,
            }));

            this.uploadedImagesVideosInfo = uploadedFilesInfo
            resolve(uploadedFilesInfo);
          },
          error: (err) => {
            console.error(
              'Something went wrong while uploading the file(s). ERROR -> ',
              err
            )
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Something went wrong while uploading the file(s)'
            });
            reject(err)
          },
        });
      });
    } else {
      return new Promise((resolve) => {
        resolve([])
      })
    }
  }

  async streamMessage() {
    this.chatService.querySent.set(false);
    this.chatService.stream.set(true);
    this.shouldAutoScroll = true;

    await this.uploadImagesVideosToS3()

    const chatQueryStreamingReqBody: any = {
      "chat_id": this.chatService.chatId() ?? '',
      "query": this.chatService.query() ?? '',
      "uploaded_files": this.uploadedImagesVideosInfo,
      "username": this.username ?? '',
      "web_search_enabled": this.chatService.webSearchEnabled(),
    }

    if (this.chatService.chatConversations().length == 0) {
      chatQueryStreamingReqBody.flag = true
    } else {
      chatQueryStreamingReqBody.flag = false
    }

    this.lastIndex = this.messageList.length;
    const newConversation: any = {
      message_id: null,
      role: 'user',
      isVisible: true,
      parent_message_id: null,
      data: {
        content: this.chatService.query(),
        mod_user_query: null,
        uploaded_files: this.uploadedImagesVideosInfo
      },
      assistant_responses: [],
      loading: 1,
      isStreaming: true,
    };
    this.chatService.chatConversations.update((convs) => [
      ...convs,
      newConversation,
    ]);
    this.chatService.setCitationWidth();
    this.uploadedImagesVideos = [];
    this.uploadedImagesVideosInfo = []

    this.timeout1 = setTimeout(() => {
      this.botStatus = 'Retrieving Data'

      this.timeout2 = setTimeout(() => {
        this.botStatus = 'Analysing Data'

        this.timeout3 = setTimeout(() => {
          this.botStatus = 'Preparing The Response'
        }, 5000)
      }, 5000);
    }, 5000);

    this.chatService.uploadedImagesVideosSubject.next([])

    setTimeout(() => {
      this.chatService.scrollToBottomSmooth();
    }, 200);

    const reader = await this.streamService.chatQueryStreaming(chatQueryStreamingReqBody);
    const decoder = new TextDecoder('utf-8');
    let sqlchunks = '';
    let datachunks = '';
    let message_id: string = '';

    if (reader) {
      try {
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            this.chatService
              .getChatMessage(this.chatService.chatId(), message_id)
              .subscribe({
                next: (data: any) => {
                  if (this.timeout1) {
                    clearTimeout(this.timeout1)
                  }

                  if (this.timeout2) {
                    clearTimeout(this.timeout2)
                  }

                  if (this.timeout3) {
                    clearTimeout(this.timeout3)
                  }

                  this.botStatus = 'Thinking'
                  this.chatService.stream.set(false);
                  this.updateLastConvo(data?.chat_conversations[0]);
                  this.chatService.activeChatData.set({
                    chat_id: data?.chat_id,
                    title: data?.title,
                    updated_on: data?.updated_on,
                  });
                  this.chatService.querySent.set(false);
                  this.chatService.chatConversations().length == 1
                    ? this.chatService.chats.update((prev) => [
                      this.chatService.activeChatData(),
                      ...prev,
                    ])
                    : '';

                  //  Final smooth scroll
                  setTimeout(() => {
                    this.chatService.scrollToBottomSmooth();
                  }, 200);
                },
                error: (err) => {
                  this.chatService.stream.set(false);
                },
              });
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          // SSE events are separated by double newline
          const lines = buffer.split('\n\n');
          buffer = lines.pop() ?? ''; // Keep the last incomplete event in buffer

          const parseLines = lines
            .map((line) => line.replace('data:', '').trim())
            .filter((line) => line !== '')
            .map((line) => {
              return JSON.parse(line);
            });

          parseLines.forEach((parseLine: any) => {
            if (typeof parseLine?.sql !== 'undefined') {
              sqlchunks += parseLine?.sql;
              this.patchSqlChunks(sqlchunks);

              // Use debounced scroll during streaming
              if (this.chatService.isUserNearBottom()) {
                this.chatService.scrollToBottomDebounced();
              }
            }
            if (typeof parseLine?.data != 'undefined') {
              datachunks += parseLine?.data;
              this.patchDataChunks(datachunks);

              // Use debounced scroll during streaming
              if (this.chatService.isUserNearBottom()) {
                this.chatService.scrollToBottomDebounced();
              }
            }
            if (typeof parseLine?.message_id != 'undefined') {
              message_id = parseLine?.message_id;
            }
            if (parseLine?.influence_mappings?.length) {
              this.chatService.influenceMappingsSubject.next(parseLine?.influence_mappings)
            }
          });
        }
      } catch (error) {
        this.chatService.stream.set(false);
        console.error('Stream reading error:', error);
      }
    } else {
      this.chatService.stream.set(false);
    }
  }

  updateLastConvo(convoData: any) {
    this.chatService.chatConversations.update((convs) => {
      const lastIndex = convs.length - 1;

      return convs.map((conv, index) => {
        if (index === lastIndex) {
          // Update internal keys (e.g., data and assistant_responses[0])
          const updatedAssistantResponses = [...conv.assistant_responses];
          updatedAssistantResponses[0] = {
            ...updatedAssistantResponses[0],
            response_number: convoData?.assistant_responses[0].response_number,
            feedback: convoData?.assistant_responses[0].feedback,
            data: {
              ...updatedAssistantResponses[0].data,
              file_location:
                convoData?.assistant_responses[0].data?.file_location,
              graph_type: convoData?.assistant_responses[0].data?.graph_type,
              citations: convoData?.assistant_responses[0].data?.citations,
              graphjson: convoData?.data?.graphjson,
            },
          };
          return {
            ...conv,
            message_id: convoData?.message_id,
            data: {
              ...conv.data,
              mod_user_query: convoData?.data?.mod_user_query,
              graphjson: convoData?.data?.graphjson,
            },
            assistant_responses: updatedAssistantResponses,
            isStreaming: false,
          };
        }

        return conv;
      });
    });
  }

  patchSqlChunks(chunks: any) {
    // New assistant response to push
    const newAssistantResponse: any = {
      response_number: null,
      role: 'assistant',
      isVisible: true,
      child: null,
      created_on: new Date().toISOString(),
      data: {
        content: null,
        citations: [],
        sql_query: chunks,
        file_location: null,
        graph_type: null,
      },
      feedback: {
        feedback: 2,
        assessment: null,
        feedback_description: null,
        feedback_date: new Date().toISOString(),
      },
    };
    this.chatService.chatConversations.update((convs) => {
      if (convs.length === 0) return convs;

      const lastConvIndex = convs.length - 1;
      const lastConv = convs[lastConvIndex];

      if (lastConv.assistant_responses.length == 0) {
        const updatedLastConv: any = {
          ...lastConv,
          loading: 0,
          assistant_responses: [
            ...lastConv.assistant_responses,
            newAssistantResponse,
          ],
        };

        const updatedConvs = [...convs];
        updatedConvs[lastConvIndex] = updatedLastConv;

        return updatedConvs;
      } else {
        const lastRespIndex = lastConv.assistant_responses.length - 1;
        const updatedAssistantResponses = [...lastConv.assistant_responses];
        const lastResponse = updatedAssistantResponses[lastRespIndex];
        // Only update the content
        updatedAssistantResponses[lastRespIndex] = {
          ...lastResponse,
          data: {
            ...lastResponse.data,
            sql_query: chunks, // 🔁 Set new content here
          },
        };

        const updatedConv: any = {
          ...lastConv,
          loading: 0,
          assistant_responses: updatedAssistantResponses,
        };

        const updatedConvs = [...convs];
        updatedConvs[lastConvIndex] = updatedConv;

        return updatedConvs;
      }
    });
  }

  patchDataChunks(chunks: any) {
    // New assistant response to push
    const newAssistantResponse: any = {
      response_number: null,
      role: 'assistant',
      isVisible: true,
      child: null,
      created_on: new Date().toISOString(),
      data: {
        content: chunks,
        citations: [],
        sql_query: null,
        file_location: null,
        graph_type: null,
      },
      feedback: {
        feedback: 2,
        assessment: null,
        feedback_description: null,
        feedback_date: new Date().toISOString(),
      },
    };
    this.chatService.chatConversations.update((convs) => {
      if (convs.length === 0) return convs;

      const lastConvIndex = convs.length - 1;
      const lastConv = convs[lastConvIndex];

      if (lastConv.assistant_responses.length == 0) {
        const updatedLastConv: any = {
          ...lastConv,
          loading: 0,
          assistant_responses: [
            ...lastConv.assistant_responses,
            newAssistantResponse,
          ],
        };

        const updatedConvs = [...convs];
        updatedConvs[lastConvIndex] = updatedLastConv;

        return updatedConvs;
      } else {
        const lastRespIndex = lastConv.assistant_responses.length - 1;
        const updatedAssistantResponses = [...lastConv.assistant_responses];
        const lastResponse = updatedAssistantResponses[lastRespIndex];
        // Only update the content
        updatedAssistantResponses[lastRespIndex] = {
          ...lastResponse,
          data: {
            ...lastResponse.data,
            content: chunks, // 🔁 Set new content here
          },
        };

        const updatedConv: any = {
          ...lastConv,
          loading: 0,
          assistant_responses: updatedAssistantResponses,
        };

        const updatedConvs = [...convs];
        updatedConvs[lastConvIndex] = updatedConv;

        return updatedConvs;
      }
    });
  }

  isMenuVisible = () => {
    return this.chatService.menuVisible();
  };

  citationEvent(evt: any, citation: any) {
    if (evt.target.classList.contains('citation-badge')) {
      const index = evt.target.dataset.index;
      const filtered = citation.filter(
        (item: any) => item.citation_num == index,
      );
      this.chatService.isCitationVisible.set(true);
      this.chatService.citationData.set(filtered[0]);
      setTimeout(() => {
        this.chatService.setCitationWidth();
      }, 500);

      // plotyly resiser logic needs to added here
    }
  }

  openCitation(item: any) {
    if (item?.source_path) {
      window.open(item?.source_path, '_blank')
    }
    // this.chatService.menuVisible.set(false)// hide chat history panel
    // this.chatService.isCitationVisible.set(true);
    // this.chatService.citationData.set(item);
    // setTimeout(() => {
    //   this.chatService.setCitationWidth();
    // }, 500);
  }

  chatId = () => {
    return this.chatService.chatId();
  };

  chatEventReceiver = (event: any) => {
    this.chatConversations()[this.chatConversations().length - 1]
      ?.assistant_responses.push(event)
  }

  ngOnDestroy(): void {
    this.getInfluenceMappingsFromQuestionSub.unsubscribe();
  }

  openImageModal(imageUrl: string) {
    this.modalImageUrl = imageUrl;
    this.isImageModalVisible = true;
  }

  // SQL Toggle Methods
  toggleSqlVisibility(messageId: string): void {
    this.sqlVisibility[messageId] = !this.sqlVisibility[messageId];
  }

  isSqlVisible(messageId: string): boolean {
    return !!this.sqlVisibility[messageId];
  }

  getSqlToggleIcon(messageId: string): string {
    return this.isSqlVisible(messageId) ? 'pi pi-chevron-down' : 'pi pi-chevron-right';
  }

  // Chart Toggle Methods  
  toggleChartVisibility(messageId: string): void {
    this.chartVisibility[messageId] = !this.chartVisibility[messageId];
  }

  isChartVisible(messageId: string): boolean {
    return !!this.chartVisibility[messageId];
  }

  getChartToggleIcon(messageId: string): string {
    return this.isChartVisible(messageId) ? 'pi pi-chevron-down' : 'pi pi-chevron-right';
  }

  downloadCSV(query: string) {
    if (!query || query.trim() === '') {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'No query found for CSV download'
      });
      return;
    }

    this.isDownloading = true;

    this.chatService.downloadCSV(query).subscribe({
      next: (response: any) => {
        try {
          const blob = new Blob([response.body], { type: 'text/csv' });

          let filename = 'query-results.csv';
          const contentDisposition = response.headers.get('Content-Disposition');
          if (contentDisposition) {
            const filenameMatch = contentDisposition.match(/filename="([^"]+)"/);
            if (filenameMatch) {
              filename = filenameMatch[1];
            }
          }

          const downloadUrl = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(downloadUrl);

          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'CSV file downloaded successfully'
          });
        } catch (downloadError) {
          console.error('Error processing download:', downloadError);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to process CSV download'
          });
        } finally {
          this.isDownloading = false;
        }
      },
      error: (error) => {
        console.error('Error downloading CSV:', error);

        let errorMessage = 'Failed to download CSV file';
        if (error.status === 0) {
          errorMessage = 'Network error. Please check your connection.';
        } else if (error.status === 404) {
          errorMessage = 'Download service not available.';
        } else if (error.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (error.error instanceof Error) {
          errorMessage = error.error.message;
        }

        this.messageService.add({
          severity: 'error',
          summary: 'Download Failed',
          detail: errorMessage
        });

        this.isDownloading = false;
      }
    });
  }

  findUserQuery(messageId: string): string {
    const convoIndex = this.chatConversations().findIndex(convo => convo.message_id === messageId);

    if (convoIndex >= 0) {
      if (this.chatConversations()[convoIndex].role === 'user') {
        return this.chatConversations()[convoIndex].data?.mod_user_query ||
          this.chatConversations()[convoIndex].data?.content || '';
      }

      for (let i = convoIndex - 1; i >= 0; i--) {
        if (this.chatConversations()[i].role === 'user') {
          return this.chatConversations()[i].data?.mod_user_query ||
            this.chatConversations()[i].data?.content || '';
        }
      }
    }
    return '';
  }
}
