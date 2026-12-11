import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../shared/i18n/i18n';

@Component({
  imports: [RouterLink],
  template: `<section class="container page narrow"><h1>{{ i18n.t('missing') }}</h1>
    <a class="button" routerLink="/">{{ i18n.t('backStore') }}</a></section>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPage {
  protected readonly i18n = inject(I18n);
}
