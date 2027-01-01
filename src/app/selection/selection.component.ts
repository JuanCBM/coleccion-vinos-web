import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_EMAIL, SelectionService } from '../core/selection.service';
import { bottleCount, fullName, photoUrl } from '../core/wine';

@Component({
  selector: 'app-selection',
  imports: [RouterLink],
  templateUrl: './selection.component.html',
  styleUrl: './selection.component.css',
})
export class SelectionComponent {
  readonly selection = inject(SelectionService);
  readonly email = CONTACT_EMAIL;
  readonly copied = signal(false);

  readonly photoUrl = photoUrl;
  readonly fullName = fullName;
  readonly bottleCount = bottleCount;

  async copy(field: HTMLTextAreaElement): Promise<void> {
    try {
      await navigator.clipboard.writeText(field.value);
      this.copied.set(true);
    } catch {
      field.select();
    }
  }
}
