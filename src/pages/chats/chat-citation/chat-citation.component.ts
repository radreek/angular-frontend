import { Component, EventEmitter, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ChatService } from '../services/chat.service';
import { AutoRefreshSasImageDirective } from '../../../common/directives/auto-refresh-sas-image.directive';
import { NgIf } from '@angular/common';
import { makeElementDraggable, makeElementZoomable } from '../utils';
@Component({
  selector: 'app-chat-citation',
  imports: [NgIf, ButtonModule, AutoRefreshSasImageDirective],
  templateUrl: './chat-citation.component.html',
})
export class ChatCitationComponent {
  @Output() openCitationWindow = new EventEmitter<any>();
  isZoomed: any;
  zoomableEl: any;
  draggableEl: any;
  constructor(private readonly chatService: ChatService) {}

  closeCitation() {
    this.openCitationWindow.emit({ isWindowOpen: false });
  }

  onSourceDoc() {
    window.open(this.chatService.citationData()?.source_path, '_blank');
  }

  initialImageUrl = () => {
    return typeof this.chatService.citationData()?.image_path == 'undefined'
      ? null
      : this.chatService.citationData()?.image_path;
  }
  
  initZoom() {
    if (!this.isZoomed) {
      setTimeout(() => {
        this.draggableEl = makeElementDraggable({
          element: document.querySelector('#picture') as HTMLElement,
          isOverflowHiddenDesired: true,
        });
        this.zoomableEl = makeElementZoomable({
          element: document.querySelector('#picture') as HTMLElement,
          steps: 40,
        });
        this.isZoomed = true;
      }, 100);
    }
  }
  
  resetZoom() {
    if (this.isZoomed) {
      this.zoomableEl.stopZoomableBehavior();
      this.draggableEl.stopDraggableBehavior();
      this.isZoomed = false;
      this.initZoom()
    }
  }
}
