import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserNotesLayoutComponent } from './user-notes-layout.component';

describe('UserNotesLayoutComponent', () => {
  let component: UserNotesLayoutComponent;
  let fixture: ComponentFixture<UserNotesLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserNotesLayoutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserNotesLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
