import { Component, HostListener, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ImageSliderData {
  wineName: string;
  images: string[];
}

@Component({
  selector: 'app-image-slider',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './image-slider.component.html',
  styleUrls: ['./image-slider.component.css']
})
export class ImageSliderComponent {
  currentIndex = 0;

  private static readonly SWIPE_THRESHOLD = 40;
  private touchStart: { x: number; y: number } | null = null;

  constructor(
    public dialogRef: MatDialogRef<ImageSliderComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ImageSliderData
  ) {}

  closeDialog(): void {
    this.dialogRef.close();
  }

  onTouchStart(event: TouchEvent): void {
    // Con más de un dedo es un zoom, no un deslizamiento
    const touch = event.touches[0];
    this.touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  onTouchEnd(event: TouchEvent): void {
    if (!this.touchStart) {
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - this.touchStart.x;
    const dy = touch.clientY - this.touchStart.y;
    this.touchStart = null;

    // Con la página ampliada, el arrastre sirve para desplazarse por la foto
    const zoomed = (window.visualViewport?.scale ?? 1) > 1.01;
    if (zoomed || Math.abs(dx) < ImageSliderComponent.SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) {
      return;
    }
    if (dx < 0) {
      this.nextImage();
    } else {
      this.prevImage();
    }
  }

  @HostListener('document:keydown.arrowRight')
  nextImage(): void {
    if (this.currentIndex < this.data.images.length - 1) {
      this.currentIndex++;
    }
  }

  @HostListener('document:keydown.arrowLeft')
  prevImage(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    }
  }

  get currentImage(): string {
    return this.data.images[this.currentIndex];
  }

  get hasMultipleImages(): boolean {
    return this.data.images.length > 1;
  }
}
