import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnboardUserlistComponent } from './onboard-userlist.component';

describe('OnboardUserlistComponent', () => {
  let component: OnboardUserlistComponent;
  let fixture: ComponentFixture<OnboardUserlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OnboardUserlistComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OnboardUserlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
