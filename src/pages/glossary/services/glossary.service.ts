import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface GlossaryTerm {
  term: string;
  definition: string;
  added_by: string;
  timestamp: string;
}

export interface EditGlossaryRequest {
  term: string;
  new_definition: string;
  username: string;
  role: string;
}

export interface AddGlossaryRequest {
  term: string;
  definition: string;
  added_by: string;
}

@Injectable({
  providedIn: 'root'
})
export class GlossaryService {
  private baseUrl = environment.apiendpoint;

  constructor(private http: HttpClient) { }

  getGlossary(userEmail: string): Observable<GlossaryTerm[]> {
    const params = new HttpParams().set('domain', userEmail);
    return this.http.get<GlossaryTerm[]>(`${this.baseUrl}glossary/glossary`, {params});
  }

  searchGlossary(query: string, userEmail: string): Observable<GlossaryTerm[]> {
    const params = new HttpParams()
    .set('query', query)
    .set('user_email', userEmail);
    return this.http.get<GlossaryTerm[]>(`${this.baseUrl}glossary/glossary/search`, { params });
  }

  addGlossaryTerm(request: AddGlossaryRequest): Observable<GlossaryTerm> {
    return this.http.post<GlossaryTerm>(`${this.baseUrl}glossary/glossary`, request);
  }

  updateGlossaryTerm(request: EditGlossaryRequest): Observable<GlossaryTerm> {
    return this.http.put<GlossaryTerm>(`${this.baseUrl}glossary/glossary`, request);
  }

  deleteGlossaryTerm(term: string, username: string, role: string): Observable<void> {
    const params = new HttpParams()
      .set('username', username)
      .set('role', role);
    return this.http.delete<void>(`${this.baseUrl}glossary/glossary/${term}`, { params });
  }
}
