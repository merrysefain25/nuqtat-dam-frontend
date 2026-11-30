import { Injectable, NgZone } from '@angular/core';
import { translateToArabic } from './ar';

export type Lang = 'en' | 'ar';

/**
 * Language switching (English / Arabic with RTL).
 * English text in the templates is the source; in Arabic mode every text node,
 * placeholder, title and aria-label on every page is translated and kept in
 * sync as Angular re-renders. Switching back restores the original text.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  lang: Lang = 'en';
  private readonly storageKey = 'smart_blood_bank_lang';
  private textState = new WeakMap<Node, { orig: string; out: string }>();
  private attrState = new WeakMap<Element, Record<string, { orig: string; out: string }>>();
  private observer?: MutationObserver;
  private scheduled = false;
  private applying = false;
  private readonly attrs = ['placeholder', 'title', 'aria-label'];

  constructor(private zone: NgZone) {
    const saved = localStorage.getItem(this.storageKey);
    this.lang = saved === 'ar' ? 'ar' : 'en';
    this.applyDirection();
    this.start();
  }

  get isArabic(): boolean { return this.lang === 'ar'; }

  toggle(): void { this.setLang(this.isArabic ? 'en' : 'ar'); }

  setLang(lang: Lang): void {
    this.lang = lang;
    localStorage.setItem(this.storageKey, lang);
    this.applyDirection();
    this.run();
  }

  /** Locale for dates and numbers. */
  get locale(): string { return this.isArabic ? 'ar-EG' : 'en-US'; }

  t(text: string): string { return this.isArabic ? translateToArabic(text) : text; }

  private applyDirection(): void {
    const html = document.documentElement;
    html.setAttribute('lang', this.lang);
    html.setAttribute('dir', this.isArabic ? 'rtl' : 'ltr');
  }

  private start(): void {
    const begin = () => {
      // Outside Angular's zone so translating never triggers change detection
      // (which would rewrite Angular's own comment nodes and loop forever).
      this.zone.runOutsideAngular(() => {
        this.observer = new MutationObserver((records) => {
          if (records.some(r => r.target.nodeType !== Node.COMMENT_NODE)) this.schedule();
        });
      });
      this.observer!.observe(document.body, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: this.attrs,
      });
      this.run();
    };
    if (document.body) begin(); else document.addEventListener('DOMContentLoaded', begin);
  }

  private schedule(): void {
    if (this.applying || this.scheduled) return;
    this.scheduled = true;
    this.zone.runOutsideAngular(() => requestAnimationFrame(() => { this.scheduled = false; this.run(); }));
  }

  private skip(el: Element | null): boolean {
    return !!el?.closest('script,style,.material-symbols-outlined,[data-no-i18n],textarea,code');
  }

  private run(): void {
    if (!document.body) return;
    this.applying = true;
    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (this.skip(node.parentElement)) continue;
        this.syncText(node);
      }
      document.body.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
        if (!el.closest('script,style,.material-symbols-outlined,[data-no-i18n]')) this.syncAttrs(el);
      });
    } finally {
      this.observer?.takeRecords();
      this.applying = false;
    }
  }

  private syncText(node: Node): void {
    const cur = node.nodeValue ?? '';
    if (!/[A-Za-z]/.test(cur) && !this.textState.has(node)) return;
    let st = this.textState.get(node);
    if (!st || (cur !== st.out && cur !== st.orig)) st = { orig: cur, out: cur };
    const out = this.isArabic ? this.keepSpace(st.orig, translateToArabic(st.orig)) : st.orig;
    if (out !== cur) node.nodeValue = out;
    this.textState.set(node, { orig: st.orig, out });
  }

  private syncAttrs(el: Element): void {
    const map = this.attrState.get(el) ?? {};
    for (const a of this.attrs) {
      const cur = el.getAttribute(a);
      if (cur === null) continue;
      let st = map[a];
      if (!st || (cur !== st.out && cur !== st.orig)) st = { orig: cur, out: cur };
      const out = this.isArabic ? translateToArabic(st.orig) : st.orig;
      if (out !== cur) el.setAttribute(a, out);
      map[a] = { orig: st.orig, out };
    }
    this.attrState.set(el, map);
  }

  private keepSpace(orig: string, out: string): string {
    if (out === orig) return orig;
    const lead = orig.match(/^\s*/)?.[0] ?? '';
    const trail = orig.match(/\s*$/)?.[0] ?? '';
    return lead + out.trim() + trail;
  }
}
