import { TestBed } from '@angular/core/testing';

import { DocumentsViewerService } from './documents-viewer.service';

describe('DocumentsViewerService', () => {
  let service: DocumentsViewerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DocumentsViewerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
