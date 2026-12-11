import { ChangeDetectionStrategy, Component, input } from '@angular/core';

const icons = {
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  back: 'M20 12H5m6-6-6 6 6 6',
  bag: 'M5 8h14l1 13H4L5 8Zm4 1V6a3 3 0 0 1 6 0v3',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  search: 'M15.5 15.5 20 20m-3-10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20m-10 10c-5-5-5-15 0-20 5 5 5 15 0 20',
  chevron: 'm9 18 6-6-6-6',
  check: 'm5 12 4 4L19 6',
  image: 'M3 5h18v14H3z M3 17l5-5 4 4 4-3 5 4 M16 8h.01',
} as const;

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path [attr.d]="paths[name()]"/>
  </svg>`,
  styles: ':host { display: inline-flex; align-items: center; vertical-align: middle; }',
})
export class Icon {
  readonly name = input.required<keyof typeof icons>();
  protected readonly paths = icons;
}
