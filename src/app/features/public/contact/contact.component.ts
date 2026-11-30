import { Component } from '@angular/core';
import { PublicService } from '../../../core/services/public.service';

@Component({ selector: 'app-contact', templateUrl: './contact.component.html', styleUrls: ['./contact.component.css'] })
export class ContactComponent {
  name = '';
  email = '';
  message = '';
  sending = false;
  success = '';
  error = '';

  constructor(private publicService: PublicService) {}

  submit(): void {
    this.success = '';
    this.error = '';
    if (this.name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim()) || this.message.trim().length < 5) {
      this.error = 'Please enter your name, a valid email and a message of at least 5 characters.';
      return;
    }
    this.sending = true;
    this.publicService.sendContact({ name: this.name.trim(), email: this.email.trim(), message: this.message.trim() }).subscribe({
      next: () => {
        this.sending = false;
        this.success = 'Message sent. Thank you, the team will follow up by email.';
        this.name = this.email = this.message = '';
      },
      error: (e) => {
        this.sending = false;
        this.error = e?.error?.message || 'Could not send your message. Please try again.';
      },
    });
  }
}
