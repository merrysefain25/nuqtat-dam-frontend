import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { NotificationService } from '../../core/services/notification.service';
import { PublicService } from '../../core/services/public.service';
import { AuthService } from '../../core/services/auth.service';

export interface DashboardNavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-dashboard-layout',
  templateUrl: './dashboard-layout.component.html',
  styleUrls: ['./dashboard-layout.component.css']
})
export class DashboardLayoutComponent implements OnInit {

  @Input() title = 'Portal';
  @Input() subtitle = '';
  @Input() navItems: DashboardNavItem[] = [];

  constructor(
    private router: Router,
    public themeService: ThemeService,
    private authService: AuthService,
    public notifications: NotificationService,
    private publicService: PublicService
  ) {}

  adminUnread = 0;
  menuOpen = false;

  closeMenu(): void { this.menuOpen = false; }

  onSidebarClick(e: Event): void {
    if ((e.target as HTMLElement).closest('a, button')) this.menuOpen = false;
  }

  get role(): string | null { return this.authService.getRole(); }

  get initials(): string {
    const name = (this.authService.currentUserValue?.name || '').trim();
    if (!name) return '?';
    const parts = name.split(/\s+/);
    return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  ngOnInit(): void {
    // Donors get stored + live emergency alerts on every page.
    if (this.role === 'donor') this.notifications.start();
    if (this.role === 'admin') {
      this.publicService.listMessages().subscribe({ next: (r) => (this.adminUnread = r.unreadCount), error: () => (this.adminUnread = 0) });
    }
  }

  get profileRoute(): string {
    if (this.title.toLowerCase().includes('donor')) {
      return '/donor/profile';
    }

    if (this.title.toLowerCase().includes('requester')) {
      return '/profile';
    }

    if (this.title.toLowerCase().includes('admin')) {
      return '/profile';
    }

    return '/profile';
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  openNotifications(): void {
    const title = this.title.toLowerCase();

    if (title.includes('donor')) {
      this.router.navigate(['/donor/notifications']);
      return;
    }

    if (title.includes('requester')) {
      this.router.navigate(['/requester/blood-requests']);
      return;
    }

    this.router.navigate(['/admin/messages']);
  }

  logout(): void {
    this.notifications.stop();
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}