import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { GlossaryService, GlossaryTerm, AddGlossaryRequest, EditGlossaryRequest } from '../services/glossary.service';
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

@Component({
  selector: 'app-glossary-main',
  templateUrl: './glossary-main.component.html',
  styleUrls: ['./glossary-main.component.scss'],
  providers: [MessageService, ConfirmationService],
  imports: [FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    CommonModule,
  ],
})
export class GlossaryMainComponent implements OnInit, OnDestroy {
  glossaryTerms: GlossaryTerm[] = [];
  filteredTerms: GlossaryTerm[] = [];
  rows: number = 5;
  private resizeObserver: ResizeObserver | null = null;
  searchQuery: string = '';
  loading: boolean = false;
  username = localStorage.getItem('username') ?? '';
  role = localStorage.getItem('role') ?? '';
  userDomain: string = '';

  // Sorting
  sortField: string = '';
  sortOrder: number = 1; // 1 for asc, -1 for desc

  // Add/Edit modal
  displayAddModal: boolean = false;
  displayEditModal: boolean = false;
  selectedTerm: GlossaryTerm | null = null;
  displayViewModal: boolean = false;
  viewTermData: any = {};

  // Form data
  newTerm: AddGlossaryRequest = {
    term: '',
    definition: '',
    added_by: '',
  };

  editTermData: EditGlossaryRequest = {
    term: '',
    new_definition: '',
    username: '',
    role: ''
  };

  constructor(
    private glossaryService: GlossaryService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {
    this.calculateRows();
    this.userDomain = this.extractDomainFromEmail(this.username);

  }

  ngOnInit(): void {
    this.loadGlossaryTerms();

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

  loadGlossaryTerms() {
    this.loading = true;
    this.glossaryService.getGlossary(this.username).subscribe({
      next: (terms) => {
        this.glossaryTerms = terms;
        this.filteredTerms = [...terms];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading glossary terms:', error);
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load glossary terms'
        });
      }
    });
  }

  onSearch() {
    const trimmedQuery = this.searchQuery.trim();

    if (trimmedQuery) {
      this.loading = true;
      this.glossaryService.searchGlossary(trimmedQuery ,this.username).subscribe({
        next: (results) => {
          this.filteredTerms = results;
          this.loading = false;
        },
        error: (error) => {
          console.error('Search error:', error);
          this.loading = false;
          this.filteredTerms = this.glossaryTerms.filter(term =>
            term.term.toLowerCase().includes(trimmedQuery.toLowerCase()) ||
            term.definition.toLowerCase().includes(trimmedQuery.toLowerCase())
          );
        }
      });
    } else {
      this.filteredTerms = [...this.glossaryTerms];
    }
  }

  // Auto-search on input change
  onSearchInput() {
    if (this.searchQuery.trim()) {
      // Debounce search to avoid too many API calls
      setTimeout(() => {
        this.onSearch();
      }, 300);
    } else {
      this.filteredTerms = [...this.glossaryTerms];
    }
  }

  onSort(field: string) {
    if (this.sortField === field) {
      this.sortOrder = this.sortOrder === 1 ? -1 : 1;
    } else {
      this.sortField = field;
      this.sortOrder = 1;
    }

    this.filteredTerms.sort((a, b) => {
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
        return this.filteredTerms.indexOf(item) + 1;
      case 'definition':
        return item.definition?.toLowerCase() || '';
      case 'term':
        return item.term?.toLowerCase() || '';
      case 'added_by':
        return item.added_by?.toLowerCase() || '';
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
    this.newTerm = {
      term: '',
      definition: '',
      added_by: this.username
    };
    this.displayAddModal = true;
  }

  openEditModal(term: GlossaryTerm) {
    this.selectedTerm = term;
    this.editTermData = {
      term: term.term,
      new_definition: term.definition,
      username: this.username,
      role: this.role
    };
    this.displayEditModal = true;
  }

  addNewTerm() {
    if (this.newTerm.term && this.newTerm.definition) {
      this.newTerm.added_by = this.username;
      this.glossaryService.addGlossaryTerm(this.newTerm).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Term added successfully'
          });
          this.displayAddModal = false;
          this.loadGlossaryTerms();
        },
        error: (error) => {
          console.error('Add term error:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.error?.message || 'Failed to add term'
          });
        }
      });
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Please fill in both term and definition'
      });
    }
  }

  updateTerm() {
    if (this.editTermData.term && this.editTermData.new_definition) {
      this.editTermData.username = this.username;
      this.editTermData.role = this.role;
      this.glossaryService.updateGlossaryTerm(this.editTermData).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Term updated successfully'
          });
          this.displayEditModal = false;
          this.loadGlossaryTerms();
        },
        error: (error) => {
          console.error('Update term error:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.error?.message || 'Failed to update term'
          });
        }
      });
    } else {
      this.messageService.add({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Please fill in the definition'
      });
    }
  }

  deleteTerm(term: GlossaryTerm) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${term.term}"?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-info-circle',
      acceptButtonStyleClass: 'p-button-danger p-button-text',
      rejectButtonStyleClass: 'p-button-text p-button-text',
      acceptIcon: 'none',
      rejectIcon: 'none',
      accept: () => {
        this.glossaryService.deleteGlossaryTerm(term.term, this.username, this.role).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Term deleted successfully'
            });
            this.loadGlossaryTerms();
          },
          error: (error) => {
            console.error('Delete term error:', error);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: error.error?.message || 'Failed to delete term'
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

  // Truncate definition for table display
  getTruncatedDefinition(definition: string, maxLength: number = 100): string {
    if (definition.length <= maxLength) {
      return definition;
    }
    return definition.substring(0, maxLength) + '...';
  }

  viewTerm(term: any) {
    this.viewTermData = { ...term };
    this.displayViewModal = true;
  }

  private extractDomainFromEmail(email: string): string {
    if (email.includes('@') && email.split('@')[0].includes('.')) {
      return email.split('@')[0].split('.')[1];
    }
    return 'manufacturing'; // default
  }
}
