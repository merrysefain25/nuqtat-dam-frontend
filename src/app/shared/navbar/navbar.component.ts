import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  menuOpen = false;

  constructor(
    public authService: AuthService,
    private router: Router,
    private notifications: NotificationService
  ) {}

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get isDonor(): boolean {
    return this.authService.isLoggedIn() && this.authService.getRole() === 'donor';
  }

  goToAccount(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    const role = this.authService.getRole();
    if (role === 'donor') this.router.navigate(['/donor/profile']);
    else this.router.navigate(['/profile']);
  }

  goToNotifications(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    const role = this.authService.getRole();
    if (role === 'donor') this.router.navigate(['/donor/notifications']);
    else if (role === 'requester') this.router.navigate(['/requester']);
    else this.router.navigate(['/admin']);
  }

  logout(): void {
    this.notifications.stop();
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
