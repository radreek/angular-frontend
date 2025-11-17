import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatCitationComponent } from './chat-citation.component';

describe('ChatCitationComponent', () => {
  let component: ChatCitationComponent;
  let fixture: ComponentFixture<ChatCitationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatCitationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatCitationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
