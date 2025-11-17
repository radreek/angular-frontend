import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CodeGenResponse {
  code: string;
  file_name: string;
  raw?: any;
}

export interface OptimizeResponse {
  optimized_code: string;
  changes: string[];
  raw?: any;
}

export interface TestResponse {
  test_file: string;
  test_code: string;
  raw?: any;
  error?: string;
}

export interface TestRunResponse {
  summary: string;
  passed: boolean;
  total_tests: number;
  failed: number;
  log: string;
  return_code?: number;
}

export interface DeployResponse {
  runtime?: string;
  service_name?: string;
  artifacts?: {
    Dockerfile?: string;
    'docker-compose.yml'?: string;
    'requirements.txt'?: string;
    '.dockerignore'?: string;
    'README.md'?: string;
    [key: string]: string | undefined;
  };
  deployment_instructions?: string;
  raw_response?: string;

  // Legacy fields (in case backend changes)
  dockerfile?: string;
  docker_compose?: string;
  terraform_main?: string;
  ci_yaml?: string;
  message?: string;
}

export interface PipelineResponse {
  task: string;
  context: string;
  codegen: {
    file_name: string;
    problem: string;
    explanation: string;
    code: string;
  };
  optimize: {
    summary: string;
    issues: Array<{ severity: string; message: string }>;
    optimized_code: string;
  };
  tests: {
    test_file: string;
    summary: string;
    passed: boolean;
    total_tests: number;
    failed: number;
    log: string;
    test_code: string;
  } | null;
  deploy: {
    dockerfile: string;
    docker_compose: string;
    ci_yaml: string;
    terraform_main: string;
    raw?: string;
  } | null;
  gate: {
    tests_passed: boolean;
    no_high_issues: boolean;
    can_deploy: boolean;
    reason: string | null;
  };
}

@Injectable({
  providedIn: 'root'
})
export class CopilotService {
  private baseUrl = 'http://localhost:8000';

  constructor(private http: HttpClient) { }
  generateCode(task: string, context: string = 'Python, FastAPI, AWS'): Observable<CodeGenResponse> {
    return this.http.post<CodeGenResponse>(`${this.baseUrl}/codegen`, {
      task,
      context
    });
  }

  optimizeCode(code: string, context?: any): Observable<OptimizeResponse> {
    return this.http.post<OptimizeResponse>(`${this.baseUrl}/api/optimize-code`, {
      code,
      context
    });
  }

  generateTests(code: string, moduleName: string, task: string): Observable<TestResponse> {
    return this.http.post<TestResponse>(`${this.baseUrl}/test/generate`, {
      code,
      module_name: moduleName,
      task
    });
  }

  runTests(codeFileName: string, code: string, testCode: string): Observable<TestRunResponse> {
    return this.http.post<TestRunResponse>(`${this.baseUrl}/test/run`, {
      code_file_name: codeFileName,
      code,
      test_code: testCode
    });
  }

  deployArtifacts(codeFileName: string, serviceName: string, runtime: string = 'ecs'): Observable<DeployResponse> {
    return this.http.post<DeployResponse>(`${this.baseUrl}/deploy/artifacts`, {
      code_file_name: codeFileName,
      service_name: serviceName,
      runtime
    });
  }

  runFullPipeline(task: string, context: string, moduleName: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/pipeline/synthesize`, {
      task,
      context,
      module_name: moduleName
    });
  }
}