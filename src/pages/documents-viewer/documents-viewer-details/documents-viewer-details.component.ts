import { Component, OnInit } from '@angular/core';
import { DocumentsViewerService } from '../services/documents-viewer.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { MultiSelectModule } from 'primeng/multiselect';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-documents-viewer-details',
  imports: [
    FormsModule,
    ToastModule,
    DropdownModule,
    MultiSelectModule,
    ButtonModule,
  ],
  providers: [
    MessageService
  ],
  templateUrl: './documents-viewer-details.component.html',
  styleUrl: './documents-viewer-details.component.scss'
})
export class DocumentsViewerDetailsComponent implements OnInit {
  selectedFileName = ''
  selectedFolderName = ''
  fileDetails: any = {}
  selectedPrimaryMachine: any = { name: 'Machine Chest', code: 'machine chest' }
  selectedInfluencedMachines: any[] = []

  primaryMachines: any[] = [
    { name: 'Machine Chest', code: 'machine chest' },
    { name: 'Blend Chest', code: 'blend chest' },
    { name: 'Thick Stock Pump', code: 'thick stock pump' },
    { name: 'Cleaner', code: 'cleaner' },
    { name: 'Fan Pump', code: 'fan pump' },
    { name: 'Pressure Screen', code: 'pressure screen' },
    { name: 'Headbox', code: 'headbox' },
    { name: 'Wire Section', code: 'wire section' },
    { name: 'Press Section', code: 'press section' },
    { name: 'Dryer Section', code: 'Dryer section' },
    { name: 'Reel-up', code: 'reel-up' },
  ]
  influencedMachines: any[] = [
    { name: 'Machine Chest', code: 'machine chest' },
    { name: 'Blend Chest', code: 'blend chest' },
    { name: 'Thick Stock Pump', code: 'thick stock pump' },
    { name: 'Cleaner', code: 'cleaner' },
    { name: 'Fan Pump', code: 'fan pump' },
    { name: 'Pressure Screen', code: 'pressure screen' },
    { name: 'Headbox', code: 'headbox' },
    { name: 'Wire Section', code: 'wire section' },
    { name: 'Press Section', code: 'press section' },
    { name: 'Dryer Section', code: 'Dryer section' },
    { name: 'Reel-up', code: 'reel-up' },
  ]

  constructor (
    private readonly messageService: MessageService,
    private readonly documentsViewerService: DocumentsViewerService
  ) {}

  ngOnInit(): void {
    this.documentsViewerService.selectedFolderSubject.subscribe(value => {
      this.selectedFolderName = value
    })

    this.documentsViewerService.selectedFileSubject.subscribe(value => {
      this.selectedFileName = value

      if (this.selectedFileName) {
        this.documentsViewerService
          .getFileDetails(this.selectedFolderName, this.selectedFileName)
          .subscribe({
            next: (getFileDetailsRes: any) => {
              this.fileDetails = getFileDetailsRes;
            },
            error: (getFileDetailsErr: any) => {
              console.error(
                'Something went wrong while fetching file details. ERROR -> ',
                getFileDetailsErr
              )
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Something went wrong while fetching file details'
              });
            }
          })
      }
    })
  }

  isNonEmptyObject(obj: any): boolean {
    return obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).length > 0;
  }

  onSaveInfluenceMapping = () => {
    const reqBody = {
      "key": `${this.selectedFolderName}/${this.selectedFileName}`,
      "primary_machine": this.selectedPrimaryMachine?.name ?? '',
      "influenced_machines": this.selectedInfluencedMachines.map(item => item.name)
    }

    this.documentsViewerService.saveInfluenceMapping(reqBody).subscribe({
      next: (saveInfluenceMappingRes: any) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: saveInfluenceMappingRes?.message ?? 'Influence mappings saved successfully'
        });
      },
      error: (saveInfluenceMappingErr: any) => {
        console.error(
          'Something went wrong while saving influence mappings. ERROR -> ',
          saveInfluenceMappingErr
        )
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while saving influence mappings'
        });
      }
    })
  }
}
