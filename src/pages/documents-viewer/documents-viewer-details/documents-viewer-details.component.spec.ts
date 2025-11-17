import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentsViewerDetailsComponent } from './documents-viewer-details.component';

describe('DocumentsViewerDetailsComponent', () => {
  let component: DocumentsViewerDetailsComponent;
  let fixture: ComponentFixture<DocumentsViewerDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsViewerDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentsViewerDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
