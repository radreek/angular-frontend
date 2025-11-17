import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { DocumentsViewerService } from '../services/documents-viewer.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { SelectModule } from 'primeng/select';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'app-documents-viewer-create-delete',
  imports: [
    FormsModule,
    InputTextModule,
    ButtonModule,
    ToastModule,
    SelectModule,
    DialogModule
  ],
  providers: [
    MessageService
  ],
  templateUrl: './documents-viewer-create-delete.component.html',
  styleUrl: './documents-viewer-create-delete.component.scss'
})
export class DocumentsViewerCreateDeleteComponent implements OnInit {
  newFolderName: string = '';
  username = localStorage.getItem('username') ?? ''
  allFolders: any[] = [];
  selectedFolder: any = {};
  displayCreateFolderModal: boolean = false;

  constructor(
    private readonly messageService: MessageService,
    private readonly documentsViewerService: DocumentsViewerService
  ) { }

  ngOnInit(): void {
    this.documentsViewerService.allFoldersSubject.subscribe(value => {
      if (value?.length) {
        this.allFolders = value?.map((val: any) => {
          return { "name": val }
        })
      }
    })

  }

  onCreateNewFolder = () => {
    this.displayCreateFolderModal = false;
    this.documentsViewerService.folderOperationInProgress.next(true);

    this.documentsViewerService.createNewFolder(this.username, this.newFolderName).subscribe({
      next: (createNewFolderRes: any) => {
        // Update with hierarchical structure from response
        this.documentsViewerService.allFoldersSubject.next(createNewFolderRes.folders);

        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: `Folder "${this.newFolderName}" created successfully`
        });

        this.newFolderName = '';
      },
      error: (createNewFolderErr: any) => {
        console.error('Something went wrong while creating a new folder. ERROR -> ', createNewFolderErr);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while creating a new folder'
        });
        this.documentsViewerService.folderOperationInProgress.next(false);

      }
    });
  }
}
