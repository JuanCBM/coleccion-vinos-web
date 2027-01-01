import { Component, ElementRef, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { CardComponent } from '../card/card.component';
import { SelectionService } from '../core/selection.service';
import { WINES, bottleCount, fullName, photoUrl } from '../core/wine';

@Component({
  selector: 'app-wine',
  imports: [RouterLink, CardComponent],
  templateUrl: './wine.component.html',
  styleUrl: './wine.component.css',
})
export class WineComponent {
  readonly slug = input.required<string>();
  readonly selection = inject(SelectionService);

  readonly wine = computed(() => WINES.find((wine) => wine.slug === this.slug()));
  readonly quantity = computed(() => (this.wine() ? this.selection.quantityOf(this.wine()!) : 0));
  readonly related = computed(() => {
    const wine = this.wine();
    if (!wine) return [];
    const others = WINES.filter((other) => other !== wine);
    return [
      ...others.filter((other) => other.winery === wine.winery),
      ...others.filter((other) => other.winery !== wine.winery && other.region === wine.region && other.featured),
      ...others.filter((other) => other.winery !== wine.winery && other.region !== wine.region && other.featured),
    ].slice(0, 4);
  });

  readonly index = signal(0);
  readonly shared = signal(false);
  private readonly strip = viewChild<ElementRef<HTMLElement>>('strip');
  private readonly zoom = viewChild<ElementRef<HTMLDialogElement>>('zoom');

  readonly photoUrl = photoUrl;
  readonly fullName = fullName;
  readonly bottleCount = bottleCount;

  constructor() {
    const title = inject(Title);
    const router = inject(Router);
    effect(() => {
      const wine = this.wine();
      this.index.set(0);
      this.shared.set(false);
      this.strip()?.nativeElement.scrollTo({ left: 0, behavior: 'instant' });
      if (wine) {
        title.setTitle(`${fullName(wine)} | Colección privada de vinos`);
      } else {
        void router.navigate(['/'], { replaceUrl: true });
      }
    });
  }

  onScroll(event: Event): void {
    const strip = event.target as HTMLElement;
    this.index.set(Math.round(strip.scrollLeft / strip.clientWidth));
  }

  show(index: number): void {
    const strip = this.strip()?.nativeElement;
    strip?.scrollTo({ left: index * strip.clientWidth });
  }

  openZoom(index: number): void {
    this.index.set(index);
    this.zoom()?.nativeElement.showModal();
  }

  async share(): Promise<void> {
    const url = location.href.split(/[?#]/)[0];
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        this.shared.set(true);
      }
    } catch {
      // El visitante ha cerrado el menú de compartir
    }
  }
}
