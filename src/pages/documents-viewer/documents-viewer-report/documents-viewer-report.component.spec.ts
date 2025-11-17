import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentsViewerReportComponent } from './documents-viewer-report.component';

describe('DocumentsViewerReportComponent', () => {
  let component: DocumentsViewerReportComponent;
  let fixture: ComponentFixture<DocumentsViewerReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsViewerReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentsViewerReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
