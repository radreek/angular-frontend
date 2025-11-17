import { Component, OnInit } from '@angular/core';
import { DocumentsViewerCreateDeleteComponent } from "../documents-viewer-create-delete/documents-viewer-create-delete.component";
import { DocumentsViewerFoldersComponent } from "../documents-viewer-folders/documents-viewer-folders.component";
import { DocumentsViewerFilesComponent } from "../documents-viewer-files/documents-viewer-files.component";
import { DocumentsViewerUploadComponent } from "../documents-viewer-upload/documents-viewer-upload.component";
import { DocumentsViewerReportComponent } from "../documents-viewer-report/documents-viewer-report.component";
import { DocumentsViewerDetailsComponent } from "../documents-viewer-details/documents-viewer-details.component";
import { MessageService } from 'primeng/api';
import { DocumentsViewerService } from '../services/documents-viewer.service';

@Component({
  selector: 'app-documents-viewer-main',
  imports: [
    DocumentsViewerCreateDeleteComponent,
    DocumentsViewerFoldersComponent,
    DocumentsViewerFilesComponent,
    DocumentsViewerUploadComponent,
    DocumentsViewerReportComponent,
    DocumentsViewerDetailsComponent
  ],
  providers: [
    MessageService
  ],
  templateUrl: './documents-viewer-main.component.html',
  styleUrl: './documents-viewer-main.component.scss'
})
export class DocumentsViewerMainComponent implements OnInit {
  selectedFolder = '';

  constructor (
    private readonly documentsViewerService: DocumentsViewerService
  ) {}

  ngOnInit(): void {
    this.documentsViewerService.selectedFolderSubject.subscribe(value => {
      this.selectedFolder = value
    })
  }
}
