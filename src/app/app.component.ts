import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { I18nService } from './core/i18n/i18n.service';
import { ThemeService } from './core/services/theme.service';
import { ToastMessage, ToastService } from './core/services/toast.service';

interface ToastItem extends ToastMessage {
  id: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'smart-blood-bank-frontend';

  toasts: ToastItem[] = [];

  private toastSubscription?: Subscription;
  private nextToastId = 1;

  showFloatingToggles = false;

  constructor(private toastService: ToastService, private router: Router, public i18n: I18nService, private theme: ThemeService) {
    this.router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) {
        const url = e.urlAfterRedirects.split('?')[0];
        this.showFloatingToggles = url === '/login' || url === '/register';
      }
    });
  }

  ngOnInit(): void {
    // Renders the toast messages raised anywhere in the app.
    this.toastSubscription = this.toastService.toast$.subscribe(
      (toast) => this.showToast(toast)
    );
  }

  private showToast(toast: ToastMessage): void {
    const item: ToastItem = {
      ...toast,
      id: this.nextToastId++
    };

    // Keep at most 4 toasts on screen.
    this.toasts = [...this.toasts.slice(-3), item];

    setTimeout(() => this.dismissToast(item.id), 4500);
  }

  dismissToast(id: number): void {
    this.toasts = this.toasts.filter((toast) => toast.id !== id);
  }

  ngOnDestroy(): void {
    this.toastSubscription?.unsubscribe();
  }
}
