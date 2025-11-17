import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CloudFormationAgentLayoutComponent } from './cloud-formation-agent-layout.component';

describe('CloudFormationAgentLayoutComponent', () => {
  let component: CloudFormationAgentLayoutComponent;
  let fixture: ComponentFixture<CloudFormationAgentLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CloudFormationAgentLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CloudFormationAgentLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
