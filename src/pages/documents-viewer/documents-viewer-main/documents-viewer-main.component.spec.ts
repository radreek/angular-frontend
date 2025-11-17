import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentsViewerMainComponent } from './documents-viewer-main.component';

describe('DocumentsViewerMainComponent', () => {
  let component: DocumentsViewerMainComponent;
  let fixture: ComponentFixture<DocumentsViewerMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsViewerMainComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentsViewerMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
