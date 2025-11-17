import { Component, HostListener, OnInit } from '@angular/core';
import { UserNotesService } from '../services/user-notes.service';
import { MessageService, ConfirmationService } from 'primeng/api';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { CommonModule } from '@angular/common';

export interface UserNote {
  filename: string;
  title: string;
  content: string;
  added_by: string;
  timestamp: string;
  s3_key?: string;
  presigned_url?: string;
  last_modified: string
}

export interface CreateNoteRequest {
  title: string;
  content: string;
  username: string;
}

export interface UpdateNoteRequest {
  content: string;
  username: string;
  role: string;
}


@Component({
  selector: 'app-user-notes-main',
  providers: [MessageService, ConfirmationService],
  imports: [
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    CommonModule,
  ],
  templateUrl: './user-notes-main.component.html',
  styleUrl: './user-notes-main.component.scss'
})
export class UserNotesMainComponent implements OnInit {
  userNotes: UserNote[] = [];
  filteredNotes: UserNote[] = [];
  searchQuery: string = '';
  loading: boolean = false;
  rows: number = 5;
  private resizeObserver: ResizeObserver | null = null;
  username = localStorage.getItem('username') ?? '';
  role = localStorage.getItem('role') ?? '';

  // Sorting
  sortField: string = '';
  sortOrder: number = 1; // 1 for asc, -1 for desc

  // Modal states
  displayAddModal: boolean = false;
  displayEditModal: boolean = false;
  displayViewModal: boolean = false;
  selectedNote: UserNote | null = null;
  viewNoteData: any = {};

  // Form data
  newNote: CreateNoteRequest = {
    title: '',
    content: '',
    username: '',
  };

  editNoteData: UpdateNoteRequest = {
    content: '',
    username: '',
    role: ''
  };
  editNoteTitle: string = '';
  editNoteFilename: string = '';

  constructor(
    private userNotesService: UserNotesService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {
    this.calculateRows();

  }

  ngOnInit() {
    this.loadUserNotes();
    // Set up resize observer for more accurate resizing
    this.resizeObserver = new ResizeObserver(() => {
      this.calculateRows();
    });

    const tableContainer = document.querySelector('.p-table-wrapper');
    if (tableContainer) {
      this.resizeObserver.observe(tableContainer);
    }
  }

  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.calculateRows();
  }

  private calculateRows() {
    // Approximate row height in pixels (adjust based on your actual row height)
    const rowHeight = 48; // Default PrimeNG row height
    // Calculate available height (viewport height - header - paginator - some padding)
    const availableHeight = window.innerHeight - 300; // Adjust 300px for headers, search, etc.
    // Calculate number of rows that can fit
    const calculatedRows = Math.max(3, Math.floor(availableHeight / rowHeight));
    this.rows = calculatedRows;
  }

  loadUserNotes() {
    this.loading = true;
    this.userNotesService.getNotes().subscribe({
      next: (notes) => {
        notes = notes.map(note => {
          note.content = note.content.replace('Author: apoorv', '').replace('Author: pushkar', '')
          return note
        })

        this.userNotes = notes.map(note => ({
          filename: note.filename,
          title: this.extractTitleFromFilename(note.filename),
          content: note.content,
          added_by: note.added_by,
          timestamp: note.last_modified,
          s3_key: note.s3_key,
          presigned_url: note.presigned_url,
          last_modified: note.last_modified
        }));
        this.filteredNotes = [...this.userNotes];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading user notes:', error);
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load user notes'
        });
      }
    });
  }

  onSearch() {
    const trimmedQuery = (this.searchQuery || '').trim();

    if (trimmedQuery) {
      this.filteredNotes = this.userNotes.filter(note =>
        note.title.toLowerCase().includes(trimmedQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(trimmedQuery.toLowerCase()) ||
        note.added_by.toLowerCase().includes(trimmedQuery.toLowerCase())
      );
    } else {
      this.filteredNotes = [...this.userNotes];
    }
  }

  // Auto-search on input change
  onSearchInput() {
    if (this.searchQuery.trim()) {
      // Debounce search
      setTimeout(() => {
        this.onSearch();
      }, 300);
    } else {
      this.filteredNotes = [...this.userNotes];
    }
  }

  onSort(field: string) {
    if (this.sortField === field) {
      this.sortOrder = this.sortOrder === 1 ? -1 : 1;
    } else {
      this.sortField = field;
      this.sortOrder = 1;
    }

    this.filteredNotes.sort((a, b) => {
      let valueA = this.getFieldValue(a, field);
      let valueB = this.getFieldValue(b, field);

      if (valueA < valueB) {
        return -1 * this.sortOrder;
      } else if (valueA > valueB) {
        return 1 * this.sortOrder;
      }
      return 0;
    });
  }

  private getFieldValue(item: any, field: string): any {
    switch (field) {
      case 'srNo':
        return this.filteredNotes.indexOf(item) + 1;
      case 'title':
        return item.title?.toLowerCase() || '';
      case 'content':
        return item.content?.toLowerCase() || '';
      case 'username':
        return item.username?.toLowerCase() || '';
      case 'timestamp':
        return new Date(item.timestamp);
      default:
        return '';
    }
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) {
      return 'pi pi-angle-down';
    }
    return this.sortOrder === 1 ? 'pi pi-angle-up' : 'pi pi-angle-down';
  }

  openAddModal() {
    this.newNote = {
      title: '',
      content: '',
      username: this.username
    };
    this.displayAddModal = true;
  }

  openEditModal(note: UserNote) {
    this.selectedNote = note;
    this.editNoteTitle = note.title;
    this.editNoteFilename = note.filename;
    this.editNoteData = {
      content: note.content,
      username: this.username,
      role: this.role
    };
    this.displayEditModal = true;
  }

  addNewNote() {
    if (this.newNote.title && this.newNote.content) {
      this.newNote.username = this.username;
      this.userNotesService.createNote(this.newNote).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Note created successfully'
          });
          this.displayAddModal = false;
          this.loadUserNotes();
        },
        error: (error) => {
          console.error('Create note error:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.error?.message || 'Failed to create note'
          });
        }
      });
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Please fill in both title and content'
      });
    }
  }

  updateNote() {
    if (this.editNoteData.content && this.editNoteFilename) {
      this.editNoteData.username = this.username;
      this.editNoteData.role = this.role;
      this.userNotesService.updateNote(this.editNoteFilename, this.editNoteData).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Note updated successfully'
          });
          this.displayEditModal = false;
          this.loadUserNotes();
        },
        error: (error) => {
          console.error('Update note error:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.error?.message || 'Failed to update note'
          });
        }
      });
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Please fill in the content'
      });
    }
  }

  deleteNote(note: UserNote) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${note.title}"?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-info-circle',
      acceptButtonStyleClass: 'p-button-danger p-button-text',
      rejectButtonStyleClass: 'p-button-text p-button-text',
      acceptIcon: 'none',
      rejectIcon: 'none',
      accept: () => {
        this.userNotesService.deleteNote(note.filename, this.username, this.role).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Note deleted successfully'
            });
            this.loadUserNotes();
          },
          error: (error) => {
            console.error('Delete note error:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: error.error?.message || 'Failed to delete note'
            });
          }
        });
      }
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }
  getTruncatedContent(content: string): string {
    // Remove the "Author: ..." line if it exists
    const cleanedContent = content.replace(/^Author:.*\n*/i, '').trim();

    return cleanedContent.length > 100
      ? cleanedContent.slice(0, 100) + '...'
      : cleanedContent;
  }

  viewNote(note: any): void {
    const cleanedContent = note.content.replace(/^Author:.*\n*/i, '').trim();
    this.viewNoteData = { ...note, content: cleanedContent };
    this.displayViewModal = true;
  }

  private extractTitleFromFilename(filename: string): string {
    // Extract title from filename pattern: note_title_username_timestamp.txt
    // Example: note_test_123_20250606_151701.txt -> "test"
    const parts = filename.replace('.txt', '').split('_');
    if (parts.length >= 3 && parts[0] === 'note') {
      // Join parts between 'note' and the last two parts (username and timestamp)
      return parts.slice(1, -2).join(' ') || 'Untitled';
    }
    return filename.replace('.txt', ''); // Fallback
  }
}
