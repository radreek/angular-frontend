import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatSuggestedQuestionsComponent } from './chat-suggested-questions.component';

describe('ChatSuggestedQuestionsComponent', () => {
  let component: ChatSuggestedQuestionsComponent;
  let fixture: ComponentFixture<ChatSuggestedQuestionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatSuggestedQuestionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatSuggestedQuestionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
