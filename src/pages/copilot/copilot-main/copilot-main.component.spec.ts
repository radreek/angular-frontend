import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CopilotMainComponent } from './copilot-main.component';

describe('CopilotMainComponent', () => {
  let component: CopilotMainComponent;
  let fixture: ComponentFixture<CopilotMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CopilotMainComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CopilotMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
