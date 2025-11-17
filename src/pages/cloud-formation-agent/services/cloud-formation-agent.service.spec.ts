import { TestBed } from '@angular/core/testing';

import { CloudFormationAgentService } from './cloud-formation-agent.service';

describe('CloudFormationAgentService', () => {
  let service: CloudFormationAgentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CloudFormationAgentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
