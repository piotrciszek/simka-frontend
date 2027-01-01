import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { provideRouter } from '@angular/router';

import { MoreSheetComponent } from './more-sheet.component';

describe('MoreSheetComponent', () => {
  let fixture: ComponentFixture<MoreSheetComponent>;
  const dismiss = vi.fn();

  beforeEach(async () => {
    dismiss.mockClear();

    await TestBed.configureTestingModule({
      imports: [MoreSheetComponent],
      providers: [
        provideRouter([]),
        { provide: MatBottomSheetRef, useValue: { dismiss } },
        {
          provide: MAT_BOTTOM_SHEET_DATA,
          useValue: { sections: [], defaultSection: null },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MoreSheetComponent);
    fixture.detectChanges();
  });

  it('should dismiss the sheet when the handle button is activated', () => {
    const handle = fixture.nativeElement.querySelector('.sheet-drag-area') as HTMLButtonElement;

    expect(handle.tagName).toBe('BUTTON');
    expect(handle.type).toBe('button');

    handle.click();

    expect(dismiss).toHaveBeenCalledOnce();
  });

  it('should keep the sheet open when a short drag generates a pointer click', () => {
    const handle = fixture.nativeElement.querySelector('.sheet-drag-area') as HTMLButtonElement;

    handle.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientY: 10 }));
    handle.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientY: 30 }));
    handle.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientY: 30 }));
    handle.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));

    expect(dismiss).not.toHaveBeenCalled();
  });
});
