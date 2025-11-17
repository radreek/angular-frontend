import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CloudFormationAgentMainComponent } from './cloud-formation-agent-main.component';

describe('CloudFormationAgentMainComponent', () => {
  let component: CloudFormationAgentMainComponent;
  let fixture: ComponentFixture<CloudFormationAgentMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CloudFormationAgentMainComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CloudFormationAgentMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
