import { Component, ElementRef, OnInit, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { DocumentsViewerService } from '../services/documents-viewer.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-documents-viewer-upload',
  imports: [
    FormsModule,
    InputTextModule,
    ButtonModule,
    ToastModule
  ],
  providers: [
    MessageService
  ],
  templateUrl: './documents-viewer-upload.component.html',
  styleUrl: './documents-viewer-upload.component.scss'
})
export class DocumentsViewerUploadComponent implements OnInit {
  selectedFolder = '';
  allowedFormats = '.pdf'
  selectedFiles: File[] = [];
  isUploading = false; 
  username = localStorage.getItem('username') ?? ''

  constructor (
    private readonly documentsViewerService: DocumentsViewerService,
    private readonly messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.documentsViewerService.selectedFolderSubject.subscribe(value => {
      this.selectedFolder = value
    })
  }

  onSampleFilesUpload = (event: any) => {
    const fileList = event.target.files as FileList;
    const fileArray = Array.from(fileList);

    this.selectedFiles = [...this.selectedFiles, ...fileArray]
  }

  deleteUploadedSampleFile = (fileIndex: number) => {
    this.selectedFiles.splice(fileIndex, 1)
  }

  uploadSelectedFiles = () => {
    this.isUploading = true;
    const formData = new FormData();
    formData.append('folder', this.selectedFolder)
    formData.append('version', 'v1.0')
    formData.append('uploaded_by', this.username)
    formData.append('username', this.username) 
    formData.append('file', this.selectedFiles[0])

    this.documentsViewerService.uploadFile(formData).subscribe({
      next: () => {
        this.selectedFiles = []
        this.isUploading = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'File uploaded successfully'
        });

        this.documentsViewerService.getFiles(this.selectedFolder).subscribe({
          next: (getFilesRes: any) => {
            this.documentsViewerService.selectedFilesSubject.next((getFilesRes?.files ?? []))
          },
          error: (getFilesErr: any) => {
            console.error(
              'Something went wrong while fetching the files. ERROR -> ',
              getFilesErr
            )
          }
        })
      },
      error: (uploadFileErr: any) => {
        this.isUploading = false;
        console.error(
          'Something went wrong while uploading the file. ERROR -> ',
          uploadFileErr
        )
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while uploading the file'
        });
      }
    })
  }
}
