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

//copied from https://github.com/piotrciszek/simka-new-open, needs some adjustments to work properly with dark mode and fix some color issues in tables, but it causes some weird bugs in player files, so for now it's better to leave it as is
// need to be reworked to support dark mode and fix some color issues in tables, but it causes some weird bugs in player files, so for now it's better to leave it as is
// onIframeLoad(iframe: HTMLIFrameElement): void {
//     try {
//       const doc = iframe.contentDocument || iframe.contentWindow?.document;
//       if (doc) {
//         doc.body.innerHTML = doc.body.innerHTML.replace(/\uFFFD/g, '&nbsp;');

//         const base = doc.createElement('base');
//         base.target = 'content';
//         doc.head.appendChild(base);

//         const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
//         const style = doc.createElement('style');
//         style.textContent = isDark ? `
//           body { zoom: 0.8; background-color: #12151c !important; color: #dde3f0 !important; }
//           table { background-color: #12151c !important; }
//           td, th { color: #dde3f0 !important; border-color: #2a3045 !important; }
//           td[bgcolor="#800080"], th[bgcolor="#800080"],
//           tr[bgcolor="#800080"] td, tr[bgcolor="#800080"] th {
//             background-color: #1a1f2b !important;
//             color: #e8a020 !important;
//           }
//           tr[bgcolor="#C0C0C0"] td,
//           td[bgcolor="#C0C0C0"] {
//             background-color: #1a1f2b !important;
//             color: #dde3f0 !important;
//           }
//           a { color: #e8a020 !important; }
//           a:visited { color: #c47d0a !important; }
//           hr { border-color: #2a3045 !important; }
//         ` : `
//           body { zoom: 0.8; background-color: #f0f2f5 !important; color: #1a1f2b !important; }

//           /* Nagłówki - wszystkie warianty */
//           td[bgcolor="#800080"], th[bgcolor="#800080"],
//           tr[bgcolor="#800080"] td, tr[bgcolor="#800080"] th {
//             background-color: #c47d0a !important;
//             color: #ffffff !important;
//           }
//           /* Fonty i linki WEWNĄTRZ nagłówków */
//           tr[bgcolor="#800080"] font,
//           td[bgcolor="#800080"] font,
//           tr[bgcolor="#800080"] a,
//           td[bgcolor="#800080"] a {
//             color: #ffffff !important;
//           }

//           /* Naprzemienne wiersze */
//           tr[bgcolor="#C0C0C0"] td,
//           td[bgcolor="#C0C0C0"] {
//             background-color: #e8eaed !important;
//             color: #1a1f2b !important;
//           }

//           /* Tabela z bgcolor - np. nagłówek z nazwiskiem gracza */
//           table[bgcolor="#C0C0C0"] td {
//             background-color: #e8eaed !important;
//             color: #1a1f2b !important;
//           }
//           table[bgcolor="#C0C0C0"] {
//             background-color: #e8eaed !important;
//           }

//           /* Linki */
//           a { color: #c47d0a !important; }
//           a:visited { color: #7a5200 !important; }

//           /* Turkusowe linki z plików player */
//           font[color="#00FFFF"], font[color="#00ffff"] { color: #c47d0a !important; }
//         `;
//         doc.head.appendChild(style);
//       }
//     } catch (e) {
//       console.warn('Błąd:', e);
//     }
//   }
