import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentsViewerFilesComponent } from './documents-viewer-files.component';

describe('DocumentsViewerFilesComponent', () => {
  let component: DocumentsViewerFilesComponent;
  let fixture: ComponentFixture<DocumentsViewerFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsViewerFilesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentsViewerFilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
