import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SelectionService } from '../core/selection.service';
import { Wine, bottleCount, fullName, photoUrl } from '../core/wine';

@Component({
  selector: 'app-card',
  imports: [RouterLink],
  template: `
    <a class="link" [routerLink]="['/vino', wine().slug]">
      <img
        [src]="photoUrl(wine().photos[0], 'card')"
        [srcset]="photoUrl(wine().photos[0], 'thumb') + ' 180w, ' + photoUrl(wine().photos[0], 'card') + ' 600w'"
        sizes="(max-width: 700px) 46vw, 300px"
        width="600"
        height="800"
        [attr.loading]="eager() ? 'eager' : 'lazy'"
        decoding="async"
        alt=""
      />
      <span class="year">{{ wine().year ?? 'Sin añada' }}</span>
      <h3>{{ wine().name }}</h3>
    </a>
    <p>{{ wine().region }}</p>
    <div class="foot">
      <span>{{ bottleCount(wine().bottles) }}</span>
      <button
        type="button"
        [class.chosen]="quantity()"
        [attr.aria-pressed]="!!quantity()"
        [attr.aria-label]="(quantity() ? 'Quitar ' : 'Añadir ') + fullName(wine()) + (quantity() ? ' de' : ' a') + ' tu selección'"
        (click)="selection.set(wine(), quantity() ? 0 : 1)"
      >
        {{ quantity() ? 'Añadido' : 'Me interesa' }}
      </button>
    </div>
  `,
  styleUrl: './card.component.css',
})
export class CardComponent {
  readonly wine = input.required<Wine>();
  readonly eager = input(false);
  readonly selection = inject(SelectionService);
  readonly quantity = computed(() => this.selection.quantityOf(this.wine()));

  readonly photoUrl = photoUrl;
  readonly fullName = fullName;
  readonly bottleCount = bottleCount;
}
