import { Component, input, computed } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { inject } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-iframe-viewer',
  standalone: true,
  templateUrl: './iframe-viewer.component.html',
  styleUrl: './iframe-viewer.component.scss',
})
export class IframeViewerComponent {
  src = input.required<string>();

  private sanitizer = inject(DomSanitizer);
  private zoomStyle: HTMLStyleElement | null = null;

  safeUrl = computed(() => {
    const source = new URL(this.src(), window.location.origin);
    const apiOrigin = new URL(environment.apiUrl).origin;
    const url =
      !environment.production && source.origin === apiOrigin
        ? `${source.pathname}${source.search}${source.hash}`
        : source.href;

    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  onIframeLoad(iframe: HTMLIFrameElement): void {
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc) return;

      doc.body.innerHTML = doc.body.innerHTML.replace(/\uFFFD/g, '&nbsp;');

      const base = doc.createElement('base');
      base.target = 'content';
      doc.head.appendChild(base);

      this.zoomStyle = doc.createElement('style');
      this.zoomStyle.id = 'iframe-content-fit';
      doc.head.appendChild(this.zoomStyle);
      this.fitIframeContent(iframe, doc);
    } catch (e) {
      console.warn('Błąd:', e);
    }
  }
  onIframeResize(iframe: HTMLIFrameElement): void {
    try {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc && this.zoomStyle?.ownerDocument === doc) {
        this.fitIframeContent(iframe, doc);
      }
    } catch (e) {
      console.warn('Błąd:', e);
    }
  }

  private fitIframeContent(iframe: HTMLIFrameElement, doc: Document): void {
    const availableWidth = doc.documentElement.clientWidth;
    const zoomStyle = this.zoomStyle;
    if (!availableWidth || !zoomStyle) return;

    let zoom = window.innerWidth < 500 ? 0.6 : 0.8;
    for (let attempt = 0; attempt < 8; attempt++) {
      zoomStyle.textContent = `body { zoom: ${zoom}; }`;
      const contentWidth = Math.max(doc.documentElement.scrollWidth, doc.body.scrollWidth);
      if (contentWidth <= availableWidth) break;
      zoom *= (availableWidth / contentWidth) * 0.98;
    }

    const borderHeight = iframe.offsetHeight - iframe.clientHeight;
    let height = doc.documentElement.scrollHeight + borderHeight;
    for (let attempt = 0; attempt < 4; attempt++) {
      iframe.style.height = `${height}px`;
      const remainingHeight = doc.documentElement.scrollHeight - iframe.clientHeight;
      if (remainingHeight <= 0) break;
      height += remainingHeight;
    }
  }
}
