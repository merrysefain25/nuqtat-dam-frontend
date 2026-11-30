import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { I18nService } from '../../../core/i18n/i18n.service';
import { EmergencyNotification, NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-donor-notifications',
  templateUrl: './donor-notifications.component.html',
  styleUrls: ['./donor-notifications.component.css']
})
export class DonorNotificationsComponent implements OnInit, OnDestroy {

  navItems: any[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/donor' },
    { label: 'Profile', icon: 'person', route: '/donor/profile' },
    { label: 'Medical Check', icon: 'health_and_safety', route: '/donor/medical-check' },
    { label: 'Notifications', icon: 'notifications', route: '/donor/notifications' }
  ];

  notifications: EmergencyNotification[] = [];
  connected = false;
  socketError = '';

  browserNotificationsSupported = 'Notification' in window;
  browserNotificationsEnabled = 'Notification' in window && Notification.permission === 'granted';

  private subs = new Subscription();
  private readTimer: any;

  constructor(private service: NotificationService, private i18n: I18nService) {}

  ngOnInit(): void {
    // Alerts are stored in the database: load them (including ones that arrived
    // while the donor was logged out), then keep listening live.
    this.service.start();
    this.subs.add(this.service.notifications$.subscribe(list => (this.notifications = list)));
    this.subs.add(this.service.connected$.subscribe(v => (this.connected = v)));
    this.subs.add(this.service.socketError$.subscribe(v => (this.socketError = v)));
    // While this page is open, alerts count as read (the badge on the bell clears),
    // including alerts that arrive live while the donor is looking at the page.
    this.subs.add(this.service.unread$.subscribe(count => {
      if (count > 0) {
        clearTimeout(this.readTimer);
        this.readTimer = setTimeout(() => this.service.markAllRead(), 1500);
      }
    }));
  }

  enableBrowserNotifications(): void {
    if (!this.browserNotificationsSupported) { return; }
    if (Notification.permission === 'default') {
      Notification.requestPermission().then(p => (this.browserNotificationsEnabled = p === 'granted'));
      return;
    }
    this.browserNotificationsEnabled = Notification.permission === 'granted';
  }

  formatDate(date?: string): string {
    if (!date) { return '—'; }
    const d = new Date(date);
    if (isNaN(d.getTime())) { return date; }
    return d.toLocaleString(this.i18n.locale, { dateStyle: 'medium', timeStyle: 'short' });
  }

  clearNotifications(): void {
    this.service.clearAll();
  }

  ngOnDestroy(): void {
    clearTimeout(this.readTimer);
    this.subs.unsubscribe();
  }
}
