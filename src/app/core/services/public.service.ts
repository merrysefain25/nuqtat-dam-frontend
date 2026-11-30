import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PublicStats { donors: number; requests: number; fulfilled: number; }

export interface ContactMessage {
  id: string; name: string; email: string; message: string; isRead: boolean; createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class PublicService {
  private api = `${environment.apiUrl}/public`;
  constructor(private http: HttpClient) {}

  getStats(): Observable<{ stats: PublicStats }> {
    return this.http.get<{ stats: PublicStats }>(`${this.api}/stats`);
  }
  sendContact(body: { name: string; email: string; message: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/contact`, body);
  }
  listMessages(): Observable<{ unreadCount: number; messages: ContactMessage[] }> {
    return this.http.get<{ unreadCount: number; messages: ContactMessage[] }>(`${this.api}/contact-messages`);
  }
  markRead(id: string): Observable<unknown> { return this.http.patch(`${this.api}/contact-messages/${id}/read`, {}); }
  remove(id: string): Observable<unknown> { return this.http.delete(`${this.api}/contact-messages/${id}`); }
}
