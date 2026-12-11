import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { Icon } from './icon';

@Component({
  selector: 'app-product-photo',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (src() && failedSource() !== src()) {
      <img [src]="src()" [alt]="alt()" [loading]="eager() ? 'eager' : 'lazy'" (error)="failedSource.set(src())">
    } @else {
      <div class="placeholder" aria-hidden="true"><app-icon name="image"/></div>
    }
  `,
  styles: `
    :host { display: block; overflow: hidden; background: var(--surface-strong); }
    img, .placeholder { display: block; width: 100%; height: 100%; object-fit: cover; }
    .placeholder { display: grid; place-items: center; color: var(--muted); }
  `,
})
export class ProductPhoto {
  readonly src = input('');
  readonly alt = input('');
  readonly eager = input(false);
  protected readonly failedSource = signal<string | null>(null);
}
