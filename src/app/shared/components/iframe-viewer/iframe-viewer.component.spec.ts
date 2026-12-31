import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IframeViewerComponent } from './iframe-viewer.component';

describe('IframeViewerComponent', () => {
  let component: IframeViewerComponent;
  let fixture: ComponentFixture<IframeViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IframeViewerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IframeViewerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('src', 'about:blank');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the dev server proxy for local API iframe URLs', () => {
    fixture.componentRef.setInput('src', 'http://localhost:3000/uploads/html/divstand.htm');
    fixture.detectChanges();

    const iframe = fixture.nativeElement.querySelector('iframe') as HTMLIFrameElement;
    expect(new URL(iframe.src).pathname).toBe('/uploads/html/divstand.htm');
    expect(new URL(iframe.src).origin).toBe(window.location.origin);
  });

  it('scales wide iframe content and recalculates its height on resize', () => {
    const iframe = document.createElement('iframe');
    const doc = document.implementation.createHTMLDocument();
    Object.defineProperty(iframe, 'contentDocument', {
      configurable: true,
      value: doc,
    });
    iframe.style.height = '780px';
    Object.defineProperty(iframe, 'offsetHeight', {
      configurable: true,
      get: () => Number.parseFloat(iframe.style.height),
    });
    Object.defineProperty(iframe, 'clientHeight', {
      configurable: true,
      get: () => Number.parseFloat(iframe.style.height) - 2,
    });
    let availableWidth = 300;
    let contentHeight = 640;

    const getZoom = (): number => {
      const zoomValue = doc
        .getElementById('iframe-content-fit')
        ?.textContent?.match(/zoom: ([\d.]+)/)?.[1];
      return Number(zoomValue ?? 1);
    };

    Object.defineProperty(doc.documentElement, 'clientWidth', {
      configurable: true,
      get: () => availableWidth,
    });
    Object.defineProperty(doc.documentElement, 'scrollWidth', {
      configurable: true,
      get: () => Math.ceil(900 * getZoom()),
    });
    Object.defineProperty(doc.documentElement, 'scrollHeight', {
      configurable: true,
      get: () => contentHeight + (iframe.style.height === '780px' ? 0 : 1),
    });
    Object.defineProperty(doc.body, 'scrollWidth', {
      configurable: true,
      get: () => Math.ceil(900 * getZoom()),
    });

    component.onIframeLoad(iframe);

    expect(doc.documentElement.scrollWidth).toBeLessThanOrEqual(availableWidth);
    expect(iframe.style.height).toBe('643px');

    availableWidth = 500;
    contentHeight = 720;
    component.onIframeResize(iframe);

    expect(doc.documentElement.scrollWidth).toBeLessThanOrEqual(availableWidth);
    expect(iframe.style.height).toBe('723px');
  });
});
