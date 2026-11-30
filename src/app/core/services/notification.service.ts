import { Injectable, NgZone } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

export interface EmergencyNotification {
  id?: string;
  requestId: string;
  bloodType: string;
  rh: string;
  urgency: string;
  message: string;
  createdAt?: string;
  isRead?: boolean;
}

/**
 * Donor emergency alerts.
 * - Stored alerts are loaded from the backend (GET /notifications/me), so a donor
 *   sees alerts created while logged out.
 * - A socket connection adds new alerts live while the donor is logged in.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  notifications$ = new BehaviorSubject<EmergencyNotification[]>([]);
  unread$ = new BehaviorSubject<number>(0);
  connected$ = new BehaviorSubject<boolean>(false);
  socketError$ = new BehaviorSubject<string>('');

  private socket: Socket | null = null;
  private activeToken: string | null = null;
  private api = `${environment.apiUrl}/notifications`;

  constructor(private http: HttpClient, private auth: AuthService, private zone: NgZone) {}

  /** Call for a logged-in donor. Safe to call repeatedly. */
  start(): void {
    const token = this.auth.getToken();
    if (!token || this.auth.getRole() !== 'donor') { return; }
    if (this.activeToken === token && this.socket) { this.load(); return; }
    this.stop();
    this.activeToken = token;
    this.load();
    this.connect(token);
  }

  stop(): void {
    if (this.socket) { this.socket.removeAllListeners(); this.socket.disconnect(); this.socket = null; }
    this.activeToken = null;
    this.notifications$.next([]);
    this.unread$.next(0);
    this.connected$.next(false);
  }

  load(): void {
    this.http.get<any>(`${this.api}/me`).subscribe({
      next: (res) => {
        this.notifications$.next(res?.notifications || []);
        this.unread$.next(res?.unreadCount || 0);
      },
      error: () => {}
    });
  }

  markAllRead(): void {
    this.http.patch<any>(`${this.api}/read-all`, {}).subscribe({
      next: () => {
        this.notifications$.next(this.notifications$.value.map(n => ({ ...n, isRead: true })));
        this.unread$.next(0);
      }
    });
  }

  clearAll(): void {
    this.http.delete<any>(`${this.api}/me`).subscribe({
      next: () => { this.notifications$.next([]); this.unread$.next(0); }
    });
  }

  private connect(token: string): void {
    const socketUrl = environment.apiUrl.replace(/\/api\/?$/, '');
    this.socket = io(socketUrl, { auth: { token } });
    this.socket.on('connect', () => this.zone.run(() => { this.connected$.next(true); this.socketError$.next(''); }));
    this.socket.on('disconnect', () => this.zone.run(() => this.connected$.next(false)));
    this.socket.on('connect_error', (e) => this.zone.run(() => {
      this.connected$.next(false);
      this.socketError$.next(e?.message || 'Failed to connect to notification server.');
    }));
    this.socket.on('emergency:new-request', (n: EmergencyNotification) => this.zone.run(() => {
      const list = this.notifications$.value;
      if (n.id && list.some(x => x.id === n.id)) { return; }
      this.notifications$.next([{ ...n, isRead: false }, ...list]);
      this.unread$.next(this.unread$.value + 1);
      this.browserNotify(n);
    }));
  }

  private browserNotify(n: EmergencyNotification): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Emergency Blood Request', { body: n.message });
    }
  }
}
