import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Service {
  type: string;
  config?: Record<string, any>;
}

export interface Plan {
  env: string;
  region: string;
  services?: Service[];
  requirements?: Record<string, any>;
  tags?: Record<string, any>;
  notes?: string;
}

export interface GenerateTemplateRequest {
  plan: Plan;
  username: string;
}

export interface ReviewTemplateRequest {
  template_yml: string;
  region: string;
  username: string;
}

export interface DeployTemplateRequest {
  stack_name: string;
  template_yml: string;
  region: string;
  parameters: Record<string, string>;
  change_type: 'CREATE' | 'UPDATE';
  auto_execute: boolean;
  username: string;
}

export interface ReviewResponse {
  valid: boolean;
  error?: string;
  lint: string;
  findings: string[];
}

export interface DeployResponse {
  executed: boolean;
  change_set_arn: string;
  status: string;
  status_reason: string;
  changes: Array<{
    Action: string;
    LogicalId: string;
    Type: string;
    Replacement?: string;
  }>;
  note?: string;
}

export interface StackOutput {
  OutputKey: string;
  OutputValue: string;
  Description?: string;
}

export interface OutputsResponse {
  StackId: string;
  StackStatus: string;
  Outputs: StackOutput[];
}

@Injectable({
  providedIn: 'root'
})
export class CloudFormationAgentService {
  private baseUrl = environment.apiendpoint;

  constructor(private http: HttpClient) { }

  generateTemplate(request: GenerateTemplateRequest): Observable<{ template_yml: string }> {
    return this.http.post<{ template_yml: string }>(
      `${this.baseUrl}cloudformation/generate-template`,
      request
    );
  }

  reviewTemplate(request: ReviewTemplateRequest): Observable<ReviewResponse> {
    return this.http.post<ReviewResponse>(
      `${this.baseUrl}cloudformation/review-template`,
      request
    );
  }

  deployTemplate(request: DeployTemplateRequest): Observable<DeployResponse> {
    return this.http.post<DeployResponse>(
      `${this.baseUrl}cloudformation/deploy-template`,
      request
    );
  }

  getOutputs(stackName: string, region: string, username: string): Observable<OutputsResponse> {
    const headers = new HttpHeaders({
      'x-username': username
    });

    return this.http.get<OutputsResponse>(
      `${this.baseUrl}cloudformation/outputs`,
      {
        params: { stack_name: stackName, region },
        headers
      }
    );
  }
}


