import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChatHistoryListComponent } from '../chat-history-list/chat-history-list.component';
import { CommonModule } from '@angular/common';
import { DrawerModule } from 'primeng/drawer';
import { ChatService } from '../services/chat.service';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';
import { TreeModule } from 'primeng/tree';
import { MessageService, TreeNode } from 'primeng/api';
import { CheckboxModule } from 'primeng/checkbox';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat-sidebar',
  imports: [
    ChatHistoryListComponent,
    CommonModule,
    FormsModule,
    ButtonModule,
    DrawerModule,
    TreeModule,
    CheckboxModule,
  ],
  providers: [
    MessageService
  ],
  styleUrl: './chat-sidebar.component.scss',
  templateUrl: './chat-sidebar.component.html',
})
export class ChatSidebarComponent implements OnInit, OnDestroy {
  isSelectedAll = true;
  files: TreeNode[] = [];
  selectedFiles: TreeNode[] = [];
  allFilesSelected: TreeNode[] = [];
  domain = localStorage.getItem('domain') ?? '';

  constructor(
    private readonly chatService: ChatService,
    private router: Router,
    private readonly messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.chatService.getDocumentsTree().subscribe({
      next: (getDocumentsTreeRes: any) => {
        this.files = getDocumentsTreeRes
        this.selectedFiles = this.getAllNodes(this.files)
      },
      error: (getDocumentsTreeErr: any) => {
        console.error(
          'Something went wrong while fetching documents tree. ERROR -> ',
          getDocumentsTreeErr
        )
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Something went wrong while fetching documents tree'
        });
      }
    })
  }

  openNewChat = () => {
    if (!this.chatService.querySent() && !this.chatService.stream()) {
      this.chatService.cleanAllChatSignals();
      this.router.navigate(['/chatbot']);
    }
  }

  getFileIcon = (node: TreeNode): string => {
    // If it's a folder (has children)
    if (node.children && node.children.length) {
      return node.expanded ? 'pi-folder-open' : 'pi-folder';
    }

    // It's a file - check extension
    const ext = node?.label?.split('.').pop()?.toLowerCase() || '';
    switch (ext) {
      case 'pdf':
        return 'pi-file-pdf';
      case 'xlsx':
      case 'xls':
        return 'pi-file-excel';
      case 'doc':
      case 'docx':
        return 'pi-file-word';
      default:
        return 'pi-file';
    }
  }

  onSelectAllChange = (event: any) => {
    if (event?.checked) {
      this.selectedFiles = this.allFilesSelected;
    } else {
      this.selectedFiles = []
    }
  }

  getAllNodes = (nodes: TreeNode[]): TreeNode[] => {
    const allNodes: TreeNode[] = [];

    const recurse = (nodes: TreeNode[]) => {
      for (const node of nodes) {
        allNodes.push(node);
        if (node.children) {
          recurse(node.children);
        }
      }
    };

    recurse(nodes);

    // save this in some variable to avoid running this time consuming function again
    this.allFilesSelected = allNodes;

    return allNodes;
  }

  ngOnDestroy(): void {}
}
