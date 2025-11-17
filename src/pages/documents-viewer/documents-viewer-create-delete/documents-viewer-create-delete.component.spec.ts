import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentsViewerCreateDeleteComponent } from './documents-viewer-create-delete.component';

describe('DocumentsViewerCreateDeleteComponent', () => {
  let component: DocumentsViewerCreateDeleteComponent;
  let fixture: ComponentFixture<DocumentsViewerCreateDeleteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsViewerCreateDeleteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentsViewerCreateDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
