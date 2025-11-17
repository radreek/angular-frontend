import { Component, OnInit, ViewChild } from '@angular/core';
import { DocumentsViewerService } from '../services/documents-viewer.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { PopoverModule } from 'primeng/popover';
import { MultiSelectModule } from 'primeng/multiselect';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-documents-viewer-files',
  imports: [
    FormsModule,
    ToastModule,
    TableModule,
    InputTextModule,
    ButtonModule,
    TooltipModule,
    PopoverModule,
    MultiSelectModule,
  ],
  providers: [
    MessageService
  ],
  templateUrl: './documents-viewer-files.component.html',
  styleUrl: './documents-viewer-files.component.scss'
})
export class DocumentsViewerFilesComponent implements OnInit {
  selectedFolderName = '';
  files: any[] = [];
  selectedFiles: any[] = [];
  checkedFiles: any[] = [];

  cols: any[] = [
    { field: 'filename', header: 'File Name' },
    { field: 'size', header: 'Size' },
    { field: 'created_by', header: 'Created By' },
    { field: 'created_at', header: 'Created At' },
    { field: 'updated_by', header: 'Updated By' },
    { field: 'updated_at', header: 'Updated At' },
  ];
  
  selectedColumns: any[] = [
    { field: 'filename', header: 'File Name' },
    { field: 'size', header: 'Size' },
  ];
  
  @ViewChild('tblFiles') tblFiles: any;

  constructor (
    private readonly messageService: MessageService,
    private readonly documentsViewerService: DocumentsViewerService,
  ) {}

  ngOnInit(): void {
    this.documentsViewerService.selectedFilesSubject.subscribe(value => {
      this.files = value
    })

    this.documentsViewerService.selectedFilesSubject.subscribe(value => {
      this.selectedFiles = value
    })

    this.documentsViewerService.selectedFolderSubject.subscribe(value => {
      if (value) {
        this.selectedFolderName = value;

        this.documentsViewerService.getFiles(value).subscribe({
          next: (getFilesRes: any) => {
            this.files = getFilesRes?.files ?? []
            this.documentsViewerService.selectedFilesSubject.next(this.files)
          },
          error: (getFilesErr: any) => {
            console.error(
              'Something went wrong while getting files. ERROR -> ',
              getFilesErr
            )
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Something went wrong while getting files'
            });
          }
        })
      }
    })
  }

  onGlobalFilter = (event: Event) => {
    const input = event.target as HTMLInputElement;

    this.tblFiles.filterGlobal(input.value, 'contains');
  }

  setSelectedFileName = (fileName: string) => {
    this.documentsViewerService.selectedFileSubject.next(fileName)
  }

  onTextractSelected = () => {
    const reqBody = {
      "keys": this.checkedFiles.map(checkedFile => {
        return `${this.selectedFolderName}/${checkedFile?.filename}`
      })
    }

    this.documentsViewerService.getTextract(reqBody).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Textract generated successfully'
        });
      },
      error: (getTextractErr: any) => {
        console.error(
          'Something went wrong while textracting. ERROR -> ',
          getTextractErr
        );
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while textracting'
        });
      }
    })
  }

  deleteFile = (fileName: string) => {
    this.documentsViewerService.deleteFile(this.selectedFolderName, fileName).subscribe({
      next: () => {
        this.documentsViewerService.getFiles(this.selectedFolderName).subscribe({
          next: (getFilesRes: any) => {
            this.files = getFilesRes?.files ?? []
            this.documentsViewerService.selectedFilesSubject.next(this.files)
          },
          error: (getFilesErr: any) => {
            console.error(
              'Something went wrong while getting the files. ERROR -> ',
              getFilesErr
            )
          }
        })        
      },
      error: (deleteFileErr: any) => {
        console.error(
          'Something went wrong while deleting the file. ERROR -> ',
          deleteFileErr
        )
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while deleting the file'
        });
      }
    })
  }
}
