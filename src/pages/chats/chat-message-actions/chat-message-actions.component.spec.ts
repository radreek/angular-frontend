import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatMessageActionsComponent } from './chat-message-actions.component';

describe('ChatMessageActionsComponent', () => {
  let component: ChatMessageActionsComponent;
  let fixture: ComponentFixture<ChatMessageActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatMessageActionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatMessageActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
