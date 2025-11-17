import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DocumentsViewerService } from '../services/documents-viewer.service';
import { ToastModule } from 'primeng/toast';
import { ButtonModule } from 'primeng/button';
import { PopoverModule } from 'primeng/popover';
import { MessageService } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { BlockUIModule } from 'primeng/blockui';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

@Component({
  selector: 'app-documents-viewer-folders',
  imports: [
    FormsModule,
    ToastModule,
    ButtonModule,
    PopoverModule,
    CommonModule,
    InputTextModule,
    BlockUIModule,
    ProgressSpinnerModule,
  ],
  providers: [],
  templateUrl: './documents-viewer-folders.component.html',
  styleUrl: './documents-viewer-folders.component.scss'
})
export class DocumentsViewerFoldersComponent implements OnInit {
  value: any;
  allFolders: any[] = [];
  filteredFolders: any[] = [];
  username = localStorage.getItem('username') ?? '';
  selectedFolder: any = "";
  hoveredItem: any = "";
  expandedFolders: Set<string> = new Set();
  isDeletingFolder: boolean = false;
  isCreatingFolder: boolean = false;
  isLoadingFolders: boolean = true;
  private searchDebounceTimer: any;

  constructor(
    private readonly documentsViewerService: DocumentsViewerService,
    private readonly messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.isLoadingFolders = true;
    this.documentsViewerService.getFoldersTree().subscribe({
      next: (response: any) => {
        this.allFolders = response.folders || [];
        this.filteredFolders = [...this.allFolders];
        this.flattenFoldersForSearch();
        this.isLoadingFolders = false; 

      },
      error: (error) => {
        console.error('Error loading folders:', error);
        this.isLoadingFolders = false; 
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load folders. Please refresh the page.'
        });
      }
    });

    this.documentsViewerService.allFoldersSubject.subscribe(value => {
      if (value?.length) {
        // Update both filtered and all folders
        // this.filteredFolders = value;
        // this.flattenFoldersForSearch();
        this.handleFolderUpdates(value);
        this.isCreatingFolder = false;
      }
    });
    this.documentsViewerService.folderOperationInProgress.subscribe(inProgress => {
      this.isCreatingFolder = inProgress;
    });
  }

  private flattenFoldersForSearch() {
    // Create a flat list for search functionality
    const flatten = (folders: any[]): any[] => {
      let result: any[] = [];
      folders.forEach(folder => {
        result.push({
          name: folder.name,
          full_path: folder.full_path,
          originalName: folder.name.toLowerCase(),
          level: folder.full_path.split('/').length - 1
        });
        if (folder.children && folder.children.length > 0) {
          result = result.concat(flatten(folder.children));
        }
      });
      return result;
    };

    this.allFolders = flatten(this.filteredFolders);
  }

  onFolderSelect = (folder: any, event?: Event) => {
    if (folder.has_children) {
      // Toggle expansion for parent folders
      if (this.expandedFolders.has(folder.full_path)) {
        this.expandedFolders.delete(folder.full_path);
      } else {
        this.expandedFolders.add(folder.full_path);
      }
    } else {
      // Select folder for file listing
      this.selectedFolder = folder.full_path;
      this.documentsViewerService.selectedFolderSubject.next(folder.full_path);
    }
  }

  isExpanded(folderPath: string): boolean {
    return this.expandedFolders.has(folderPath);
  }

  onDeleteFolder = (folderName: string, event: Event) => {
    event.stopPropagation();
    this.isDeletingFolder = true;

    this.documentsViewerService.deleteFolder(this.username, folderName).subscribe({
      next: (deleteFolderRes: any) => {
        // Just update with the response, same as create folder
        this.documentsViewerService.allFoldersSubject.next(deleteFolderRes?.folders ?? []);

        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: `Folder "${folderName}" deleted successfully`
        });
        this.isDeletingFolder = false;
      },
      error: (deleteFolderErr: any) => {
        console.error('Something went wrong while deleting folder. ERROR -> ', deleteFolderErr);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while deleting folder'
        });
        this.isDeletingFolder = false;
      }
    });
  }

  private handleFolderUpdates(folders: any[]) {
    // Handle hierarchical structure directly
    this.filteredFolders = folders;
    this.flattenFoldersForSearch();
  }

  onGlobalFilter(event: Event) {
    const input = event.target as HTMLInputElement;
    const searchTerm = input.value.trim().toLowerCase();

    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
    }

    this.searchDebounceTimer = setTimeout(() => {
      if (!searchTerm) {
        this.filteredFolders = [...this.allFolders];
      } else {
        this.filteredFolders = this.allFolders.filter(folder =>
          folder.name.toLowerCase().includes(searchTerm)
        );
      }
    }, 300);
  }

}
