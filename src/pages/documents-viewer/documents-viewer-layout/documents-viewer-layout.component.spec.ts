import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentsViewerLayoutComponent } from './documents-viewer-layout.component';

describe('DocumentsViewerLayoutComponent', () => {
  let component: DocumentsViewerLayoutComponent;
  let fixture: ComponentFixture<DocumentsViewerLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsViewerLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentsViewerLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
