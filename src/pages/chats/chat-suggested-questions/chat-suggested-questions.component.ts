import { Component } from '@angular/core';
import { ChatService } from '../services/chat.service';

@Component({
  selector: 'app-chat-suggested-questions',
  imports: [],
  templateUrl: './chat-suggested-questions.component.html',
})
export class ChatSuggestedQuestionsComponent {
  constructor(private readonly chatService: ChatService) {}

  onSuggestedQuestionClick = (question: string) => {
    // this.chatService.setQuestionSubject(question)
  };
}
