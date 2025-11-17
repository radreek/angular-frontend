import { Component, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DocumentsViewerService } from '../services/documents-viewer.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-documents-viewer-report',
  imports: [
    ButtonModule,
    ToastModule,
  ],
  templateUrl: './documents-viewer-report.component.html',
  styleUrl: './documents-viewer-report.component.scss'
})
export class DocumentsViewerReportComponent implements OnInit {
  selectedFolder = ''
  selectedFiles: any[] = []

  constructor (
    private readonly messageService: MessageService,
    private readonly documentsViewerService: DocumentsViewerService,
  ) {}

  ngOnInit(): void {
    this.documentsViewerService.selectedFolderSubject.subscribe(value => {
      this.selectedFolder = value
    })

    this.documentsViewerService.selectedFilesSubject.subscribe(value => {
      this.selectedFiles = value
    })
  }

  onGenerateCombinedReportClick= () => {
    const reqBody = {
      "keys": this.selectedFiles.map((selectedFile: any) => {
        return `${this.selectedFolder}/${selectedFile?.filename}`
      })
    }
    
    this.documentsViewerService.getCombinedReport(reqBody).subscribe({
      next: (getCombinedReportRes: any) => {
        const { message, s3_path } = getCombinedReportRes

        if (message && s3_path) {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: `${message} in ${s3_path}`
          });
        } else {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Combined report generated successfully'
          });
        }
      },
      error: (getCombinedReportErr: any) => {
        console.error(
          'Something went wrong while fetching combined report. ERROR -> ',
          getCombinedReportErr
        )
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while fetching combined report'
        });
      }
    })
  }
}
