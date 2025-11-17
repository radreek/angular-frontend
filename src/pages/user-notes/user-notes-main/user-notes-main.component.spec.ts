import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserNotesMainComponent } from './user-notes-main.component';

describe('UserNotesMainComponent', () => {
  let component: UserNotesMainComponent;
  let fixture: ComponentFixture<UserNotesMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserNotesMainComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserNotesMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
