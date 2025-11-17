import { Injectable, NgZone } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SpeechService {
  private recognition: any;
  private isListening = false;
  private interimTranscript = '';
  private finalTranscript = '';

  constructor (
    private readonly zone: NgZone
  ) {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;

    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
    } else {
      console.error('SpeechRecognition is not supported in this browser.');
    }
  }

  start = (onResult: (text: string) => void) => {
    if (!this.recognition || this.isListening) return;

    this.finalTranscript = '';
    this.interimTranscript = '';

    this.recognition.onstart = () => {
      this.isListening = true;
    };

    this.recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          this.finalTranscript += transcript;
        } else {
          interim += transcript;
        }
      }

      this.zone.run(() => {
        onResult(this.finalTranscript + interim);
      });
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    this.recognition.start();
  }

  stop = () => {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  cancel = () => {
    if (this.recognition) {
      this.recognition.abort(); // stops immediately, clears results
      this.isListening = false;
    }
  }
}
