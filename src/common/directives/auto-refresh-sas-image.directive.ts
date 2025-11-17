// import {
//   Directive,
//   ElementRef,
//   Input,
//   OnInit,
//   Renderer2
// } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { environment } from '../../environments/environment';

// // @Directive({
// //   selector: '[appAutoRefreshSasImage]'
// // })
// // export class AutoRefreshSasImageDirective implements OnInit {
// //   @Input('appAutoRefreshSasImage') blobName!: string;
// //   @Input() initialSasUrl!: string;
// //   @Input() blobpath!: string;

// //   private imgEl: HTMLImageElement;

// //   constructor(
// //     private el: ElementRef,
// //     private http: HttpClient,
// //     private renderer: Renderer2
// //   ) {
// //     this.imgEl = this.el.nativeElement;
// //   }

// //   ngOnInit(): void {
// //     this.loadImage(this.initialSasUrl);

// //     this.renderer.listen(this.imgEl, 'error', () => {
// //       console.warn('SAS token may have expired. Refreshing...');
// //       this.refreshSasUrlAndReload();
// //     });
// //   }

// //   private loadImage(url: string) {
// //     this.renderer.setAttribute(this.imgEl, 'src', url);
// //   }

// //   private refreshSasUrlAndReload() {
// //     this.http
// //       .get(environment.apiendpoint + 'generate-sas', { responseType: 'json' })
// //       .subscribe({
// //         next: (res: any) => {
// //           this.loadImage(this.blobpath+'?'+res?.sas_token);
// //         },
// //         error: err => {
// //           console.error('Failed to refresh SAS token:', err);
// //         }
// //       });
// //   }
// // }

// @Directive({
//   selector: '[appAutoRefreshSasImage]'
// })
// export class AutoRefreshSasImageDirective implements OnInit {
//   @Input('appAutoRefreshSasImage') blobName!: string;
//   @Input() initialSasUrl!: string;
//   @Input() blobpath!: string;
//   @Input() fallbackImageUrl: string = 'assets/default-image.png';
//   @Input() maxRetries: number = 1;

//   private imgEl: HTMLImageElement;
//   private retryCount = 0;

//   constructor(
//     private el: ElementRef,
//     private http: HttpClient,
//     private renderer: Renderer2
//   ) {
//     this.imgEl = this.el.nativeElement;
//   }

//   ngOnInit(): void {
//     this.loadImage(this.initialSasUrl);

//     this.renderer.listen(this.imgEl, 'error', () => {
//       if (this.retryCount >= this.maxRetries) {
//         console.warn('Max retry attempts reached. Loading fallback image.');
//         this.loadImage(this.fallbackImageUrl);
//         return;
//       }

//       this.retryCount++;
//       console.warn(`Retrying to refresh SAS token... attempt #${this.retryCount}`);

//       this.refreshSasUrlAndReload();
//     });
//   }

//   private loadImage(url: string) {
//     this.renderer.setAttribute(this.imgEl, 'src', url);
//   }

//   private refreshSasUrlAndReload() {
//     this.http
//       .get(environment.apiendpoint + 'generate-sas', { responseType: 'json' })
//       .subscribe({
//         next: (res:any) => {
//             console.log(this.blobpath+'?'+res?.sas_token)
//           this.loadImage(this.blobpath+'?'+res?.sas_token);
//         },
//         error: err => {
//           console.error('SAS refresh failed:', err);
//           this.loadImage(this.fallbackImageUrl);
//         }
//       });
//   }
// }

import {
  Directive,
  ElementRef,
  Input,
  OnInit,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  Renderer2,
  signal,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Directive({
  selector: '[appAutoRefreshSasImage]',
})
export class AutoRefreshSasImageDirective
  implements OnInit, OnChanges, OnDestroy
{
  @Input('appAutoRefreshSasImage') blobName!: string; // used for API call
  @Input() initialSasUrl!: string; // first image URL with SAS
  @Input() blobpath!: string; // blob base path (without SAS)
  @Input() fallbackImageUrl: string = 'assets/default-image.png'; // optional fallback
  @Input() maxRetries: number = 1;
  sasToken = signal('');
  private imgEl: HTMLImageElement;
  private retryCount = 0;
  private errorListener?: () => void;

  constructor(
    private el: ElementRef,
    private http: HttpClient,
    private renderer: Renderer2,
  ) {
    this.imgEl = this.el.nativeElement;
  }

  ngOnInit(): void {
    this.attachErrorHandler();
    this.loadImage(this.initialSasUrl + '?' + this.sasToken());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialSasUrl'] && !changes['initialSasUrl'].isFirstChange()) {
      this.retryCount = 0;
      this.loadImage(this.initialSasUrl + '?' + this.sasToken());
    }
  }

  ngOnDestroy(): void {
    if (this.errorListener) this.errorListener();
  }

  private attachErrorHandler() {
    this.errorListener = this.renderer.listen(this.imgEl, 'error', () => {
      if (this.retryCount >= this.maxRetries) {
        console.warn('Max retry attempts reached. Loading fallback image.');
        this.loadImage(this.fallbackImageUrl);
        return;
      }

      this.retryCount++;
      console.warn(
        `Retrying to refresh SAS token... attempt #${this.retryCount}`,
      );
      // this.refreshSasUrlAndReload();
    });
  }

  private loadImage(url: string) {
    const cacheBustedUrl = `${url}&ts=${Date.now()}`; // Avoid caching
    this.renderer.setAttribute(this.imgEl, 'src', cacheBustedUrl);
  }

  // private refreshSasUrlAndReload() {
  //   this.http
  //     .get(environment.apiendpoint + 'generate-sas', { responseType: 'json' })
  //     .subscribe({
  //       next: (res: any) => {
  //         this.sasToken.set(res?.sas_token);
  //         this.loadImage(this.blobpath + '?' + res?.sas_token);
  //       },
  //       error: (err) => {
  //         console.error('SAS token refresh failed:', err);
  //         this.loadImage(this.fallbackImageUrl);
  //       },
  //     });
  // }
}
