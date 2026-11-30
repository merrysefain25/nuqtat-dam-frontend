import { Component, Input } from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';
import { I18nService } from '../../core/i18n/i18n.service';

/** Language (EN/AR) and dark/light buttons, used on every page. */
@Component({
  selector: 'app-display-toggles',
  template: `
    <button class="dt-btn lang-button" type="button" (click)="i18n.toggle()"
            [attr.aria-label]="i18n.isArabic ? 'Switch to English' : 'Switch to Arabic'"
            [title]="i18n.isArabic ? 'English' : 'العربية'" data-no-i18n>
      <span class="material-symbols-outlined">translate</span>
      <span class="dt-label">{{ i18n.isArabic ? 'EN' : 'عربي' }}</span>
    </button>
    <button class="dt-btn theme-button" type="button" (click)="theme.toggleTheme()"
            [attr.aria-label]="theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'"
            [title]="theme.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
      <span class="material-symbols-outlined">{{ theme.isDark ? 'light_mode' : 'dark_mode' }}</span>
    </button>
  `,
  styles: [`
    :host { display: inline-flex; gap: 8px; align-items: center; }
    :host(.floating) { position: fixed; top: 14px; inset-inline-end: 14px; z-index: 1000; }
    .dt-btn { display: inline-flex; align-items: center; gap: 4px; height: 40px; min-width: 40px; padding: 0 10px;
      justify-content: center; border-radius: 12px; cursor: pointer; font-weight: 600; font-size: 13px;
      background: var(--surface); color: var(--navy); border: 1px solid var(--border); }
    .dt-btn:hover { background: var(--bg-soft); }
    .material-symbols-outlined { font-size: 20px; }
  `]
})
export class DisplayTogglesComponent {
  @Input() floating = false;
  constructor(public theme: ThemeService, public i18n: I18nService) {}
}
