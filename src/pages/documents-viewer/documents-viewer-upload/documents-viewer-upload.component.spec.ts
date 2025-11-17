import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentsViewerUploadComponent } from './documents-viewer-upload.component';

describe('DocumentsViewerUploadComponent', () => {
  let component: DocumentsViewerUploadComponent;
  let fixture: ComponentFixture<DocumentsViewerUploadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsViewerUploadComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentsViewerUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
