import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentsViewerFoldersComponent } from './documents-viewer-folders.component';

describe('DocumentsViewerFoldersComponent', () => {
  let component: DocumentsViewerFoldersComponent;
  let fixture: ComponentFixture<DocumentsViewerFoldersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsViewerFoldersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentsViewerFoldersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
