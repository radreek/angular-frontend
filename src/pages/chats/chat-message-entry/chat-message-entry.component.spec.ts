import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatMessageEntryComponent } from './chat-message-entry.component';

describe('ChatMessageEntryComponent', () => {
  let component: ChatMessageEntryComponent;
  let fixture: ComponentFixture<ChatMessageEntryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatMessageEntryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatMessageEntryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
