import { Component, OnInit } from '@angular/core';
import { CloudFormationAgentService, Plan } from '../services/cloud-formation-agent.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
// PrimeNG imports
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { CheckboxModule } from 'primeng/checkbox';
import { TabViewModule } from 'primeng/tabview';
import { AccordionModule } from 'primeng/accordion';
import { ChipModule } from 'primeng/chip';
import { DividerModule } from 'primeng/divider';
import { MessageService, ConfirmationService } from 'primeng/api';
import { SelectModule } from 'primeng/select';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Template {
  id: string;
  yaml: string;
  plan: Plan;
  createdAt: Date;
  reviewed?: boolean;
  deployed?: boolean;
  stackName?: string;
}

@Component({
  selector: 'app-cloud-formation-agent-main',
  imports: [CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    ToastModule,
    ProgressSpinnerModule,
    DialogModule,
    DropdownModule,
    CheckboxModule,
    TabViewModule,
    AccordionModule,
    ChipModule,
    DividerModule,
    SelectModule,
  ],
  templateUrl: './cloud-formation-agent-main.component.html',
  styleUrl: './cloud-formation-agent-main.component.scss',
  providers: [MessageService, ConfirmationService],
})
export class CloudFormationAgentMainComponent implements OnInit {

  objectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }
  
  messages: ChatMessage[] = [];
  currentTemplate: Template | null = null;
  userPrompt = '';
  loading = false;
  username = localStorage.getItem('username') ?? ''

  // Deployment dialog
  showDeployDialog = false;
  deployStackName = '';
  deployRegion = 'eu-west-1';
  deployAutoExecute = false;
  deployChangeType: 'CREATE' | 'UPDATE' = 'CREATE';

  // Outputs dialog
  showOutputsDialog = false;
  stackOutputs: any = null;

  regions = [
    { label: 'EU West 1 (Ireland)', value: 'eu-west-1' },
    { label: 'US East 1 (N. Virginia)', value: 'us-east-1' },
    { label: 'US West 2 (Oregon)', value: 'us-west-2' },
    { label: 'AP South 1 (Mumbai)', value: 'ap-south-1' }
  ];

  constructor(
    private cfService: CloudFormationAgentService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.addAssistantMessage(
      'Welcome to CloudFormation Agent! \n\n' +
      'I can help you generate AWS CloudFormation templates. ' +
      'Just describe what infrastructure you need, and I\'ll create a template for you.\n\n' +
      'Example: "Create a template for dev environment with S3 buckets for data pipeline"'
    );
  }

  onNewTemplate(): void {
    // Reset state for new template
    this.messages = [];
    this.currentTemplate = null;
    this.addAssistantMessage(
      'Let\'s create a new template! What infrastructure would you like to deploy?'
    );
  }

  onSendMessage(): void {
    if (!this.userPrompt.trim() || this.loading) return;

    const prompt = this.userPrompt.trim();
    this.userPrompt = '';

    this.addUserMessage(prompt);
    this.generateTemplate(prompt);
  }

  private generateTemplate(prompt: string): void {
    this.loading = true;

    // Parse prompt to create plan (simple implementation)
    const plan: Plan = this.parsePlanFromPrompt(prompt);

    this.cfService.generateTemplate({ plan, username: this.username })
      .subscribe({
        next: (response) => {
          this.currentTemplate = {
            id: this.generateId(),
            yaml: response.template_yml,
            plan,
            createdAt: new Date()
          };

          this.addAssistantMessage(
            '✅ Template generated successfully!\n\n' +
            'You can now:\n' +
            '• Review the template in the preview panel\n' +
            '• Click "Review Template" to validate it\n' +
            '• Click "Deploy" when ready'
          );

          this.loading = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Template generated successfully'
          });
        },
        error: (error) => {
          this.loading = false;
          this.addAssistantMessage(
            '❌ Failed to generate template. Please try again.'
          );
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error.message || 'Failed to generate template'
          });
        }
      });
  }

  onReviewTemplate(): void {
    if (!this.currentTemplate) return;

    this.loading = true;
    this.addAssistantMessage('🔍 Reviewing template...');

    this.cfService.reviewTemplate({
      template_yml: this.currentTemplate.yaml,
      region: this.currentTemplate.plan.region,
      username: this.username
    }).subscribe({
      next: (response) => {
        this.currentTemplate!.reviewed = true;

        let message = response.valid
          ? '✅ Template is valid!\n\n'
          : '❌ Template validation failed:\n' + response.error + '\n\n';

        if (response.findings.length > 0) {
          message += 'Findings:\n' + response.findings.join('\n');
        }

        if (response.lint) {
          message += '\n\nLint output:\n' + response.lint;
        }

        this.addAssistantMessage(message);
        this.loading = false;

        this.messageService.add({
          severity: response.valid ? 'success' : 'warn',
          summary: response.valid ? 'Valid Template' : 'Validation Issues',
          detail: response.valid ? 'Template passed validation' : 'Check findings'
        });
      },
      error: (error) => {
        this.loading = false;
        this.addAssistantMessage('❌ Review failed: ' + error.message);
      }
    });
  }

  onDeployClick(): void {
    if (!this.currentTemplate) return;
    this.deployStackName = `cfn-stack-${Date.now()}`;
    this.showDeployDialog = true;
  }

  onConfirmDeploy(): void {
    if (!this.currentTemplate || !this.deployStackName) return;

    this.showDeployDialog = false;
    this.loading = true;
    this.addAssistantMessage(`🚀 Deploying stack "${this.deployStackName}"...`);

    this.cfService.deployTemplate({
      stack_name: this.deployStackName,
      template_yml: this.currentTemplate.yaml,
      region: this.deployRegion,
      parameters: { Env: this.currentTemplate.plan.env },
      change_type: this.deployChangeType,
      auto_execute: this.deployAutoExecute,
      username: this.username
    }).subscribe({
      next: (response) => {
        this.currentTemplate!.deployed = true;
        this.currentTemplate!.stackName = this.deployStackName;

        let message = `✅ Deployment initiated!\n\n`;
        message += `Status: ${response.status}\n`;
        message += `Change Set: ${response.change_set_arn}\n\n`;

        if (response.note) {
          message += `Note: ${response.note}\n\n`;
        }

        if (response.changes && response.changes.length > 0) {
          message += `Changes:\n`;
          response.changes.forEach(change => {
            message += `• ${change.Action} ${change.Type} (${change.LogicalId})\n`;
          });
        }

        if (response.executed) {
          message += '\n✅ Change set executed automatically!';
        } else {
          message += '\n⏳ Change set created. Execute manually in AWS Console.';
        }

        this.addAssistantMessage(message);
        this.loading = false;

        this.messageService.add({
          severity: 'success',
          summary: 'Deployment Initiated',
          detail: `Stack ${this.deployStackName} deployment started`
        });
      },
      error: (error) => {
        this.loading = false;
        this.addAssistantMessage('❌ Deployment failed: ' + error.message);
        this.messageService.add({
          severity: 'error',
          summary: 'Deployment Failed',
          detail: error.message
        });
      }
    });
  }

  onViewOutputs(): void {
    if (!this.currentTemplate?.stackName) return;

    this.loading = true;
    this.cfService.getOutputs(
      this.currentTemplate.stackName,
      this.deployRegion,
      this.username
    ).subscribe({
      next: (response) => {
        this.stackOutputs = response;
        this.showOutputsDialog = true;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Failed to fetch outputs',
          detail: error.message
        });
      }
    });
  }

  private parsePlanFromPrompt(prompt: string): Plan {
    // Simple prompt parsing logic
    const envMatch = prompt.match(/\b(dev|staging|prod)\b/i);
    const env = envMatch ? envMatch[1].toLowerCase() : 'dev';

    return {
      env,
      region: 'eu-west-1',
      services: [],
      tags: {
        Project: 'SMA',
        ManagedBy: 'CFN-Builder',
        CreatedFrom: 'AI-Prompt'
      },
      notes: prompt
    };
  }

  private addUserMessage(content: string): void {
    this.messages.push({
      id: this.generateId(),
      type: 'user',
      content,
      timestamp: new Date()
    });
  }

  private addAssistantMessage(content: string): void {
    this.messages.push({
      id: this.generateId(),
      type: 'assistant',
      content,
      timestamp: new Date()
    });
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
