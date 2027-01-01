import { Component, inject, signal } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { IsActiveMatchOptions, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NavLink } from '../../../core/constants/nav.model';

export interface MoreSheetGroup {
  label: string;
  links: NavLink[];
}

export interface MoreSheetSection {
  key: string;
  label: string;
  icon: string;
  links: NavLink[];
  groups?: MoreSheetGroup[];
}

export interface MoreSheetData {
  sections: MoreSheetSection[];
  defaultSection: string | null;
}

@Component({
  selector: 'app-more-sheet',
  imports: [MatButtonModule, MatExpansionModule, MatIconModule, RouterLink, RouterLinkActive],
  templateUrl: './more-sheet.component.html',
  styleUrl: './more-sheet.component.scss',
})
export class MoreSheetComponent {
  readonly bottomSheetRef = inject(MatBottomSheetRef<MoreSheetComponent>);
  private readonly router = inject(Router);
  readonly data = inject<MoreSheetData>(MAT_BOTTOM_SHEET_DATA);

  readonly expandedSection = signal<string | null>(this.data.defaultSection);
  readonly dragOffset = signal(0);
  private dragging = false;
  private dragMoved = false;
  private suppressNextPointerClick = false;
  private startY = 0;

  private readonly activeMatchOptions: IsActiveMatchOptions = {
    paths: 'subset',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };

  openSection(key: string): void {
    this.expandedSection.set(key);
  }

  closeSection(key: string): void {
    if (this.expandedSection() === key) {
      this.expandedSection.set(null);
    }
  }

  isActive(link: NavLink): boolean {
    return this.router.isActive(link.route, this.activeMatchOptions);
  }

  dismiss(): void {
    this.bottomSheetRef.dismiss();
  }

  handleClick(event: MouseEvent): void {
    if (event.detail > 0 && this.suppressNextPointerClick) {
      this.suppressNextPointerClick = false;
      return;
    }

    this.dismiss();
  }

  startDrag(event: PointerEvent): void {
    this.dragging = true;
    this.dragMoved = false;
    this.suppressNextPointerClick = false;
    this.startY = event.clientY;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  }

  drag(event: PointerEvent): void {
    if (!this.dragging) return;
    const offset = event.clientY - this.startY;
    this.dragMoved ||= offset > 0;
    this.dragOffset.set(Math.max(0, offset));
  }

  endDrag(): void {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.dragOffset() >= 80) {
      this.dismiss();
      return;
    }
    this.suppressNextPointerClick = this.dragMoved;
    this.dragOffset.set(0);
  }
}
