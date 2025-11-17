import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { TextareaModule } from 'primeng/textarea';
import { CardModule } from 'primeng/card';
import { TabViewModule } from 'primeng/tabview';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { CopilotService, TestRunResponse } from '../services/copilot.service';
import { TooltipModule } from 'primeng/tooltip';

export enum AgentType {
  CODE_GENERATION = 'code_generation',
  OPTIMIZATION = 'optimization',
  TESTING = 'testing',
  TEST_RUN = 'test_run',  
  DEPLOYMENT = 'deployment'
}

export enum MessageType {
  USER = 'user',
  AGENT = 'agent'
}

export interface ChatMessage {
  id: string;
  type: MessageType;
  content: string;
  timestamp: Date;
  agentType?: AgentType;
  code?: string;
  fileName?: string;
  metadata?: any;
}

export interface AgentStage {
  type: AgentType;
  title: string;
  description: string;
  icon: string;
  color: string;
  completed: boolean;
  active: boolean;
}

export interface ConversationSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  currentStage: AgentType;
  stages: AgentStage[];
  createdAt: Date;
  updatedAt: Date;
}

@Component({
  selector: 'app-copilot-main',
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    TextareaModule,
    CardModule,
    TabViewModule,
    ProgressSpinnerModule,
    ToastModule,
    TooltipModule,
  ],
  providers: [MessageService],
  templateUrl: './copilot-main.component.html',
  styleUrl: './copilot-main.component.scss'
})
export class CopilotMainComponent implements OnInit {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  userPrompt: string = '';
  messages: ChatMessage[] = [];
  isLoading: boolean = false;

  currentCode: string = '';
  currentFileName: string = '';
  currentTask: string = '';
  currentTestCode: string = '';
  testRunResult: TestRunResponse | null = null;

  stages: AgentStage[] = [
    {
      type: AgentType.CODE_GENERATION,
      title: 'Code Generation Agent',
      description: 'creates the first draft of the code.',
      icon: 'pi pi-code',
      color: '#3B82F6',
      completed: false,
      active: false
    },
    {
      type: AgentType.OPTIMIZATION,
      title: 'Optimization Agent',
      description: 'polishes it (performance, best practices, security).',
      icon: 'pi pi-cog',
      color: '#F59E0B',
      completed: false,
      active: false
    },
    {
      type: AgentType.TESTING,
      title: 'Testing Agent',
      description: 'auto-generates tests to validate correctness and safety.',
      icon: 'pi pi-check-circle',
      color: '#8B5CF6',
      completed: false,
      active: false
    },
    {
      type: 'test_run' as AgentType, 
      title: 'Testing Agent - Run',
      description: 'executes the generated tests.',
      icon: 'pi pi-play',
      color: '#EC4899',
      completed: false,
      active: false
    },
    {
      type: AgentType.DEPLOYMENT,
      title: 'Deployment Agent',
      description: 'code into CI/CD, Docker, or Terraform for cloud deployment.',
      icon: 'pi pi-cloud-upload',
      color: '#10B981',
      completed: false,
      active: false
    }
  ];

  constructor(
    private copilotService: CopilotService,
    private messageService: MessageService
  ) { }

  ngOnInit() {
    this.addWelcomeMessage();
  }

  addWelcomeMessage() {
    this.messages.push({
      id: this.generateId(),
      type: MessageType.AGENT,
      content: 'Welcome to Copilot Agent! Describe what code you want to generate, and I\'ll guide you through generation, optimization, testing, and deployment.',
      timestamp: new Date()
    });
  }

  sendMessage() {
    if (!this.userPrompt.trim()) return;

    const userMessage: ChatMessage = {
      id: this.generateId(),
      type: MessageType.USER,
      content: this.userPrompt,
      timestamp: new Date()
    };

    this.messages.push(userMessage);
    this.currentTask = this.userPrompt;
    this.userPrompt = '';

    this.scrollToBottom();
    this.generateCode(this.currentTask);
  }

  generateCode(task: string) {
    this.isLoading = true;
    this.stages[0].active = true;

    this.copilotService.generateCode(task).subscribe({
      next: (response) => {
        this.currentCode = response.code;
        this.currentFileName = response.file_name;

        this.stages[0].completed = true;
        this.stages[0].active = false;

        this.messages.push({
          id: this.generateId(),
          type: MessageType.AGENT,
          agentType: AgentType.CODE_GENERATION,
          content: `code generated for ${task}`,
          code: response.code,
          fileName: response.file_name,
          timestamp: new Date()
        });

        this.isLoading = false;
        this.scrollToBottom();
      },
      error: (error) => {
        this.handleError('Code generation failed', error);
      }
    });
  }

  optimizeCode() {
    if (!this.currentCode) return;

    this.isLoading = true;
    this.stages[1].active = true;

    this.copilotService.optimizeCode(this.currentCode).subscribe({
      next: (response) => {
        this.currentCode = response.optimized_code;

        this.stages[1].completed = true;
        this.stages[1].active = false;

        this.messages.push({
          id: this.generateId(),
          type: MessageType.AGENT,
          agentType: AgentType.OPTIMIZATION,
          content: `Optimization code generated for ${this.currentTask}`,
          code: response.optimized_code,
          fileName: this.currentFileName,
          metadata: { changes: response.changes },
          timestamp: new Date()
        });

        this.isLoading = false;
        this.scrollToBottom();
      },
      error: (error) => {
        this.handleError('Code optimization failed', error);
      }
    });
  }

  generateTests() {
    if (!this.currentCode) return;

    this.isLoading = true;
    this.stages[2].active = true;

    const moduleName = this.currentFileName.replace('.py', '');

    this.copilotService.generateTests(this.currentCode, moduleName, this.currentTask).subscribe({
      next: (response) => {
        this.currentTestCode = response.test_code;  

        this.stages[2].completed = true;
        this.stages[2].active = false;

        this.messages.push({
          id: this.generateId(),
          type: MessageType.AGENT,
          agentType: AgentType.TESTING,
          content: `code testing for ${this.currentTask}`,
          code: response.test_code,
          fileName: response.test_file,
          timestamp: new Date()
        });

        this.isLoading = false;
        this.scrollToBottom();
      },
      error: (error) => {
        this.handleError('Test generation failed', error);
      }
    });
  }

  runTests() {
    if (!this.currentCode || !this.currentTestCode) return;

    this.isLoading = true;
    this.stages[3].active = true; 

    const testFileName = this.currentFileName.replace('.py', '_test.py');

    this.copilotService.runTests(this.currentFileName, this.currentCode, this.currentTestCode).subscribe({
      next: (response) => {
        this.testRunResult = response;

        this.stages[3].completed = true;  
        this.stages[3].active = false;

        const resultIcon = response.passed ? '✅' : '❌';
        const statusText = response.passed ? 'All tests passed!' : 'Some tests failed';

        this.messages.push({
          id: this.generateId(),
          type: MessageType.AGENT,
          agentType: 'test_run' as AgentType,  
          content: `${resultIcon} ${statusText}\n\nTotal: ${response.total_tests} | Passed: ${response.total_tests - response.failed} | Failed: ${response.failed}\n\n${response.summary}`,
          metadata: { testResult: response },
          timestamp: new Date()
        });

        if (response.passed) {
          this.messageService.add({
            severity: 'success',
            summary: 'Tests Passed',
            detail: `All ${response.total_tests} tests passed successfully!`
          });
        } else {
          this.messageService.add({
            severity: 'warn',
            summary: 'Tests Failed',
            detail: `${response.failed} of ${response.total_tests} tests failed`
          });
        }

        this.isLoading = false;
        this.scrollToBottom();
      },
      error: (error) => {
        this.handleError('Test execution failed', error);
      }
    });
  }

  deployCode() {
    if (!this.currentFileName) return;

    this.isLoading = true;
    this.stages[4].active = true;

    const serviceName = this.currentFileName.replace('.py', '-service');

    this.copilotService.deployArtifacts(this.currentFileName, serviceName).subscribe({
      next: (response) => {
        this.stages[4].completed = true;
        this.stages[4].active = false;

        const artifacts = response.artifacts || {};
        let displayedCount = 0;

        // Display ALL artifacts dynamically
        Object.keys(artifacts).forEach(key => {
          const content = artifacts[key];

          // Only display if content exists and is a non-empty string
          if (content && typeof content === 'string' && content.trim().length > 0) {
            // Determine appropriate file extension
            let fileName = key;
            if (!key.includes('.')) {
              // If key doesn't have extension, try to infer it
              if (key.toLowerCase().includes('dockerfile')) {
                fileName = 'Dockerfile';
              } else if (key.toLowerCase().includes('readme')) {
                fileName = 'README.md';
              } else if (key.toLowerCase().includes('docker')) {
                fileName = `${key}.yml`;
              } else if (key.toLowerCase().includes('stage')) {
                fileName = `${key}.dockerfile`;
              } else {
                fileName = `${key}.txt`;
              }
            }

            this.messages.push({
              id: this.generateId(),
              type: MessageType.AGENT,
              agentType: AgentType.DEPLOYMENT,
              content: `${key} - Deployment artifact`,
              code: content,
              fileName: fileName,
              timestamp: new Date()
            });
            displayedCount++;
          }
        });

        // Display raw_response if exists
        if (response.raw_response && response.raw_response.trim().length > 0) {
          this.messages.push({
            id: this.generateId(),
            type: MessageType.AGENT,
            agentType: AgentType.DEPLOYMENT,
            content: `Complete Deployment Documentation`,
            code: response.raw_response,
            fileName: 'deployment-guide.md',
            timestamp: new Date()
          });
          displayedCount++;
        }

        // Display deployment instructions if exists
        if (response.deployment_instructions && response.deployment_instructions.trim().length > 0) {
          this.messages.push({
            id: this.generateId(),
            type: MessageType.AGENT,
            agentType: AgentType.DEPLOYMENT,
            content: `Quick Deployment Instructions`,
            code: response.deployment_instructions,
            fileName: 'DEPLOYMENT.md',
            timestamp: new Date()
          });
          displayedCount++;
        }

        // Summary message
        this.messages.push({
          id: this.generateId(),
          type: MessageType.AGENT,
          agentType: AgentType.DEPLOYMENT,
          content: `✅ Successfully generated ${displayedCount} deployment artifacts for ${serviceName}!\n\nYou can now deploy this service to AWS ECS using the provided configuration files.`,
          timestamp: new Date()
        });

        this.messageService.add({
          severity: 'success',
          summary: 'Deployment Ready',
          detail: `Generated ${displayedCount} artifacts successfully!`
        });

        this.isLoading = false;
        this.scrollToBottom();
      },
      error: (error) => {
        this.handleError('Deployment failed', error);
      }
    });
  }

  newChat() {
    this.messages = [];
    this.currentCode = '';
    this.currentFileName = '';
    this.currentTask = '';
    this.stages.forEach(stage => {
      stage.completed = false;
      stage.active = false;
    });
    this.addWelcomeMessage();
  }

  copyCode(code: string) {
    navigator.clipboard.writeText(code);
    this.messageService.add({
      severity: 'success',
      summary: 'Copied',
      detail: 'Code copied to clipboard'
    });
  }

  downloadCode(code: string, fileName: string) {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private handleError(message: string, error: any) {
    console.error(message, error);
    this.isLoading = false;
    this.stages.forEach(s => s.active = false);
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: message
    });
  }

  private scrollToBottom() {
    setTimeout(() => {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop =
          this.messagesContainer.nativeElement.scrollHeight;
      }
    }, 100);
  }

  private generateId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}