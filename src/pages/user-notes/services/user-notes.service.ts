import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserNotesService {
  constructor(private http: HttpClient) { }

  getNotes(): Observable<any[]> {
    const username = localStorage.getItem('username') || '';
    const params = new HttpParams().set('username', username);
    return this.http.get<any[]>(`${environment.apiendpoint}notes`, { params });
  }

  createNote(data: { title: string; content: string; username: string }): Observable<any> {
    const body = new URLSearchParams();
    body.set('title', data.title);
    body.set('content', data.content);
    body.set('username', data.username);

    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    return this.http.post<any>(`${environment.apiendpoint}note`, body.toString(), { headers });
  }

  updateNote(filename: string, data: { content: string; username: string; role: string }): Observable<any> {
    const body = new URLSearchParams();
    body.set('new_content', data.content); // Corrected key
    body.set('username', data.username);
    body.set('role', data.role);

    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    return this.http.put<any>(`${environment.apiendpoint}note/${encodeURIComponent(filename)}`, body.toString(), { headers });
  }

  deleteNote(filename: string, username: string, role: string): Observable<any> {
    const params = new HttpParams()
      .set('username', username.trim())
      .set('role', role.trim());
    return this.http.delete<any>(
      `${environment.apiendpoint}note/${encodeURIComponent(filename)}`,
      { params }
    );
  }
}
