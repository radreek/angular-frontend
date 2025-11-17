import { HttpClient } from '@angular/common/http';
import { computed, HostListener, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
// import { ChatConversation } from '../chat.interface';
import { groupChatsByDynamicDate } from '../utils/chat.utils';
import { Router } from '@angular/router';
import printJS from 'print-js';
import { BehaviorSubject, Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  chatIdSubject: BehaviorSubject<string> = new BehaviorSubject<string>('')
  username = localStorage.getItem('username') ?? ''
  influenceMappingsSubject: BehaviorSubject<any[]> = new BehaviorSubject<any[]>([])
  uploadedImagesVideosSubject: BehaviorSubject<File[]> = new BehaviorSubject<File[]>([])
  chats = signal<any[]>([]);
  currentPage = signal<number>(1);
  totalPages = signal<number>(1);
  readonly isLoading = signal<boolean>(false);
  scrollContainer: HTMLElement | null = null;
  chatExport: HTMLElement | null = null;
  chatHistoryTotalCount = signal<number>(0);
  panelfirstWidth = signal<number>(0);
  panelsecondWidth = signal<number>(0);
  panelWidth = signal<number>(0);
  private scrollTimeout: any = null;

  readonly webSearchEnabled = signal<boolean>(false);
  readonly menuVisible = signal<boolean>(false); // Signal holding the Chat History Panel Active Status
  readonly isCitationVisible = signal<boolean>(false); // Signal holding the Chat Citation Panel Active Status
  readonly citationData = signal<any>(null); // Signal holding the Chat Citation Panel Active Status
  query = signal<string | null>(null); // Signal holding the Current User Query
  readonly querySent = signal<boolean>(false); // Signal holding the User Query Sent Action
  readonly stream = signal<boolean>(false); // Signal holding the User Query Sent Action
  readonly collapsed = signal<boolean>(true); // Signal holding the User Sql Query panel open close Action
  chatId = signal<string | null>(null); // Signal holding the Active Chat Id
  chatConversations = signal<any[]>([]); // Signal holding the list of chat conversations
  activeChatData = signal<{
    chat_id: string;
    title: string;
    updated_on: Date;
  } | null>(null);

  constructor(
    private http: HttpClient,
    private router: Router,
  ) { }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.setCitationWidth();
  }

  scrollToTop() {
    this.scrollContainer?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  scrollToBottom() {
    if (!this.scrollContainer) return;

    // Use instant scroll during streaming to avoid conflicts
    this.scrollContainer.scrollTop = this.scrollContainer.scrollHeight;
  }

  // Add a smooth scroll method for non-streaming scenarios
  scrollToBottomSmooth() {
    if (!this.scrollContainer) return;

    this.scrollContainer?.scrollTo({
      top: this.scrollContainer.scrollHeight,
      behavior: 'smooth',
    });
  }

  // Add a debounced scroll method for streaming
  scrollToBottomDebounced() {
    if (!this.scrollContainer) return;

    // Clear existing timeout to prevent multiple calls
    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }

    // Use requestAnimationFrame for smooth updates
    this.scrollTimeout = requestAnimationFrame(() => {
      if (this.scrollContainer) {
        this.scrollContainer.scrollTop = this.scrollContainer.scrollHeight;
      }
    });
  }

  // Method to check if user is near bottom
  isUserNearBottom(): boolean {
    if (!this.scrollContainer) return true;

    const threshold = 100; // pixels from bottom
    const { scrollTop, scrollHeight, clientHeight } = this.scrollContainer;
    return scrollHeight - scrollTop - clientHeight < threshold;
  }

  readonly groupedChats = computed(() => {
    return groupChatsByDynamicDate(this.chats());
  });

  loadHistory(username: string, page = 1): void {
    if (this.isLoading()) return;

    page == 1 ? this.chats.set([]) : '';
    this.isLoading.set(true);
    this.http
      .get<{
        data: any[];
        totalCount: number;
        current_page: number;
        total_pages: number;
      }>(environment.apiendpoint + `history?username=${username}&page=${page}&size=10`)
      .subscribe((res) => {
        this.chats.update((prev) => [...prev, ...res.data]);
        this.currentPage.set(res.current_page);
        this.totalPages.set(res.total_pages);
        this.chatHistoryTotalCount.set(res.totalCount);
        this.isLoading.set(false);
        this.chatHistoryTotalCount() == 0
          ? this.menuVisible.set(false)
          : this.menuVisible.set(true);
      });
  }

  loadNextPage(): void {
    const nextPage = this.currentPage() + 1;
    if (nextPage <= this.totalPages()) {
      this.loadHistory(this.username, nextPage);
    }
  }

  deleteChat(id: string | null): Observable<any> {
    return this.http.delete(
      environment.apiendpoint + `session/${id}`, {
      responseType: 'json',
    })
  }

  getChatId = (username: string) => {
    return this.http.post(
      environment.apiendpoint + 'id',
      username
    );
  }

  getChat(id: string | null) {
    return this.http.get(environment.apiendpoint + `chat/${id}`, {
      responseType: 'json',
    });
  }

  getChatMessage(id: string | null, message_id: string) {
    return this.http.get(environment.apiendpoint + `chat/${id}/${message_id}`, {
      responseType: 'json',
    });
  }

  getTranslation = (reqBody: any) => {
    return this.http.post(
      `${environment.apiendpoint}translate`,
      reqBody
    )
  }

  feedback(formdata: any) {
    return this.http.post(environment.apiendpoint + 'feedback', formdata, {
      responseType: 'json',
    });
  }

  // getSAS() {
  //   return this.http.get(environment.apiendpoint + 'generate-sas', {
  //     responseType: 'json',
  //   });
  // }

  isSasTokenExpired(sasUrl: string): boolean {
    const url = new URL(sasUrl);
    const expiryParam = url.searchParams.get('se');
    const expiryDate = new Date(expiryParam ?? '');
    return new Date() > expiryDate;
  }

  cleanAllChatSignals() {
    this.panelfirstWidth.set(0);
    this.panelsecondWidth.set(0);
    this.panelWidth.set(0);
    this.isCitationVisible.set(false);
    this.query.set(null);
    this.querySent.set(false);
    this.stream.set(false);
    this.chatId.set(null);
    this.chatConversations.set([]);
    this.activeChatData.set(null);
  }

  setCitationWidth() {
    const first = document.getElementById('first') as HTMLElement;
    if (!first) return;
    // Set initial sizes (optional, can be skipped if set in CSS)
    this.panelfirstWidth.set(first.offsetWidth);
    this.panelWidth.set(first.offsetWidth - (window.innerWidth - first.offsetWidth));
    this.calculatePanelWidth();

    const second = document.getElementById('second') as HTMLElement;
    if (!second) return;
    this.panelsecondWidth.set(second.offsetWidth);
    this.calculatePanelWidth();
  }

  exportHtmlAsText(content: any): void {
    var data = new Blob([content], { type: 'text/plain;charset=utf-8' });

    let url = window.URL.createObjectURL(data);

    let a = document.createElement('a');
    document.body.appendChild(a);

    a.setAttribute('style', 'display: none');
    a.href = url;
    a.download = 'AIXPONENT-' + this.activeChatData()?.title + '.txt';
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  }

  exportHtmlToPdf(id: string) {
    this.collapsed.set(false)
    setTimeout(() => {
      printJS({
        printable: id,
        type: 'html',
        header: this.activeChatData()?.title,
        targetStyles: ['*'], // include Tailwind, PrimeNG styles
        scanStyles: false, // optional, may be required if styles are missing
        documentTitle: `AiXponent-${this.activeChatData()?.title}`
      })
      this.collapsed.set(true)
    }, 300);
  }
  // exportHtmlToPdf(content: any): void {
  //   if(content){
  //     html2canvas((content), { scale: 2 }).then((canvas) => {
  //       const imgData = canvas.toDataURL('image/png');
  //       const pdf = new jsPDF('p', 'mm', 'a4');
  //       const imgProps = (pdf as any).getImageProperties(imgData);
  //       const pdfWidth = pdf.internal.pageSize.getWidth();
  //       const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

  //       let heightLeft = pdfHeight;
  //       let position = 0;

  //       pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
  //       heightLeft -= pdf.internal.pageSize.getHeight();

  //       while (heightLeft > 0) {
  //         position -= pdf.internal.pageSize.getHeight();
  //         pdf.addPage();
  //         pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
  //         heightLeft -= pdf.internal.pageSize.getHeight();
  //       }

  //       pdf.save('student-report.pdf');
  //     });
  //   }
  // }

  exportHtmlToWord(content: any) {
    const header =
      "<html xmlns:o='urn:schemas-microsoft-com:office:office' " +
      "xmlns:w='urn:schemas-microsoft-com:office:word' " +
      "xmlns='http://www.w3.org/TR/REC-html40'>" +
      "<head><meta charset='utf-8'><title>Export</title></head><body>";
    const footer = '</body></html>';
    const sourceHTML = header + content + footer;

    const blob = new Blob(['\ufeff', sourceHTML], {
      type: 'application/msword',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'AIXPONENT-' + this.activeChatData()?.title + '.doc';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // exportHtmlToWord() {
  //   const doc = new Document({
  //     sections: [
  //       {
  //         properties: {},
  //         children: [
  //           new Paragraph("Hello Word Document from Angular!"),
  //         ],
  //       },
  //     ],
  //   });

  //   Packer.toBlob(doc).then((blob) => {
  //     saveAs(blob, "example.docx");
  //   });
  // }

  // exportHtmlToWord() {
  //   const tableElement = document.querySelector('#contentToExport table');
  //   const headerCells = tableElement?.querySelectorAll('thead th');
  //   const bodyRows = tableElement?.querySelectorAll('tbody tr');

  //   if (!tableElement || !headerCells || !bodyRows) return;

  //   // Convert HTML table to docx Table
  //   const docxTable = new Table({
  //     rows: [
  //       // Header row
  //       new TableRow({
  //         children: Array.from(headerCells).map((cell) =>
  //           new TableCell({
  //             children: [
  //               new Paragraph({
  //                 children: [
  //                   new TextRun({
  //                     text: cell.textContent || '',
  //                     bold: true,
  //                     color: 'FFFFFF',
  //                   }),
  //                 ],
  //               }),
  //             ],
  //             shading: {
  //               fill: '4472C4', // Blue header background
  //             },
  //           })
  //         ),
  //       }),

  //       // Body rows
  //       ...Array.from(bodyRows).map((row) => {
  //         const cells = row.querySelectorAll('td');
  //         return new TableRow({
  //           children: Array.from(cells).map((cell) =>
  //             new TableCell({
  //               children: [new Paragraph(cell.textContent || '')],
  //             })
  //           ),
  //         });
  //       }),
  //     ],
  //     width: {
  //       size: 100,
  //       type: WidthType.PERCENTAGE,
  //     },
  //     borders: {
  //       top: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
  //       bottom: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
  //       left: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
  //       right: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
  //       insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
  //       insideVertical: { style: BorderStyle.SINGLE, size: 1, color: '000000' },
  //     },
  //   });

  //   const doc = new Document({
  //     sections: [
  //       {
  //         children: [
  //           new Paragraph({
  //             text: 'Employee Report',
  //             heading: 'Heading1',
  //           }),
  //           docxTable,
  //         ],
  //       },
  //     ],
  //   });

  //   Packer.toBlob(doc).then((blob) => {
  //     saveAs(blob, 'EmployeeReport.docx');
  //   });
  // }

  dragElement(element: HTMLElement, direction: 'H' | 'V'): void {
    const first = document.getElementById('first') as HTMLElement;
    const second = document.getElementById('second') as HTMLElement;
    if (!first || !second || !element) return;

    // Set initial sizes (optional, can be skipped if set in CSS)
    first.style.width = '60%';
    second.style.width = '40%';
    this.panelfirstWidth.set(first.offsetWidth);
    this.panelWidth.set(first.offsetWidth - 100);
    this.panelsecondWidth.set(second.offsetWidth);

    let startX: number, startWidthFirst: number, startWidthSecond: number;

    const onMouseDown = (e: MouseEvent) => {
      startX = e.clientX;
      startWidthFirst = first.offsetWidth;
      startWidthSecond = second.offsetWidth;

      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
      e.preventDefault();
    };

    const onMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startX;
      let newWidthFirst = startWidthFirst + deltaX;
      let newWidthSecond = startWidthSecond - deltaX;

      const containerWidth =
        first.parentElement?.offsetWidth || window.innerWidth;

      const minPercent = 35; // Minimum panel width in percent
      const minWidth = (minPercent / 100) * containerWidth;

      if (newWidthFirst < minWidth) {
        newWidthFirst = minWidth;
        newWidthSecond = containerWidth - minWidth;
      } else if (newWidthSecond < minWidth) {
        newWidthSecond = minWidth;
        newWidthFirst = containerWidth - minWidth;
      }

      // Apply new widths
      first.style.width = `${(newWidthFirst / containerWidth) * 100}%`;
      second.style.width = `${(newWidthSecond / containerWidth) * 100}%`;

      // Optional: move the draggable handle itself
      element.style.left = `${first.offsetWidth}px`;
      this.onPanelResize(newWidthFirst, newWidthSecond);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    element.addEventListener('mousedown', onMouseDown);
  }

  onPanelResize(newWidthFirst: any, newWidthSecond: any) {
    this.panelfirstWidth.set(newWidthFirst);
    this.panelsecondWidth.set(newWidthSecond);
    this.calculatePanelWidth();
  }

  calculatePanelWidth() {
    if (this.menuVisible() == true && this.isCitationVisible() == false) {
      this.panelWidth.set(this.panelfirstWidth() - 100);
    } else if (this.menuVisible() == true && this.isCitationVisible() == true) {
      this.panelWidth.set(this.panelfirstWidth() - 100);
    } else if (
      this.menuVisible() == false &&
      this.isCitationVisible() == false
    ) {
      this.panelWidth.set(window.innerWidth - 200);
    } else if (
      this.menuVisible() == false &&
      this.isCitationVisible() == true
    ) {
      this.panelWidth.set(this.panelfirstWidth() - 100);
    }
  }

  getDocumentsTree = () => {
    const username = localStorage.getItem('username') ?? '';

    return this.http.get(
      `${environment.apiendpoint}viewer/document-tree?username=${username}`
    )
  }

  getInfluenceMappingsFromQuestion = (reqBody: any) => {
    return this.http.post(
      `${environment.apiendpoint}influence_map/by_question`,
      reqBody
    )
  }

  getPresignedUrl = (reqBody: any) => {
    return this.http.post(
      `${environment.apiendpoint}chat/generate-preview-url?username=${this.username}`,
      reqBody
    )
  }

  getQueryFromAudio = (formData: FormData) => {
    return this.http.post(
      `${environment.apiendpoint}audio/query`,
      formData
    )
  }

  uploadToS3 = (file: File, presignedUrl: string) => {
    return this.http.put(presignedUrl, file, {
      headers: {
        'Content-Type': file.type,
      },
      reportProgress: true,
      observe: 'events'
    });
  }

  downloadCSV = (query: string) => {
    return this.http.post(
      `${environment.apiendpoint}sql/text-to-sql/download-csv`,
      {
        query: query
      },
      {
        responseType: 'blob',
        observe: 'response',
      }
    );
  }
}
