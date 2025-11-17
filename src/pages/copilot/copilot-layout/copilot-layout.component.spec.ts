import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CopilotLayoutComponent } from './copilot-layout.component';

describe('CopilotLayoutComponent', () => {
  let component: CopilotLayoutComponent;
  let fixture: ComponentFixture<CopilotLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CopilotLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CopilotLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
