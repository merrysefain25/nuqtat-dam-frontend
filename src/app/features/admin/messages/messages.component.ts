import { Component, OnInit } from '@angular/core';
import { DashboardNavItem } from '../../../shared/dashboard-layout/dashboard-layout.component';
import { ContactMessage, PublicService } from '../../../core/services/public.service';
import { ADMIN_NAV } from '../admin-nav';

@Component({
  selector: 'app-admin-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class AdminMessagesComponent implements OnInit {
  navItems: DashboardNavItem[] = ADMIN_NAV;
  messages: ContactMessage[] = [];
  loading = true;
  errorMessage = '';

  constructor(private publicService: PublicService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    this.publicService.listMessages().subscribe({
      next: (r) => { this.messages = r.messages; this.loading = false; },
      error: (e) => { this.errorMessage = e?.error?.message || 'Failed to load messages.'; this.loading = false; }
    });
  }

  markRead(m: ContactMessage): void {
    this.publicService.markRead(m.id).subscribe({ next: () => (m.isRead = true), error: () => (this.errorMessage = 'Could not update the message.') });
  }

  remove(m: ContactMessage): void {
    if (!confirm('Delete this message?')) return;
    this.publicService.remove(m.id).subscribe({
      next: () => (this.messages = this.messages.filter((x) => x.id !== m.id)),
      error: () => (this.errorMessage = 'Could not delete the message.')
    });
  }
}
