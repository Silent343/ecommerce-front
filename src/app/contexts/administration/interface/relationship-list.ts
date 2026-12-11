import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { I18n } from '../../../shared/i18n/i18n';
import type { MessageKey } from '../../../shared/i18n/messages';
import type { Relationship } from '../domain/administration';

@Component({
  selector: 'app-relationship-list',
  template: `
    @if (relationships().length) {
      <div class="table-scroll">
        <table>
          <thead><tr>
            <th scope="col">{{ i18n.t('relationFrom') }}</th>
            <th scope="col">{{ i18n.t('relationType') }}</th>
            <th scope="col">{{ i18n.t('relationTo') }}</th>
          </tr></thead>
          <tbody>
            @for (edge of relationships(); track $index) {
              <tr>
                <td>{{ edge.source }}</td>
                <td>{{ label(edge.relation) }}<small>{{ edge.provenance }}</small></td>
                <td>{{ target(edge.target) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <p class="muted">{{ i18n.t('adminNoRelationships') }}</p>
    }
  `,
  styles: `
    :host { display: block; }
    .table-scroll { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; text-align: start; font-size: .875rem; }
    th, td { padding: 11px 9px; border-bottom: 1px solid var(--line); text-align: start; overflow-wrap: anywhere; }
    th { color: var(--muted); }
    td small { display: block; color: var(--muted); }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RelationshipList {
  readonly relationships = input.required<readonly Relationship[]>();
  protected readonly i18n = inject(I18n);

  protected label(relation: string): string {
    const names: Readonly<Record<string, MessageKey>> = {
      has_payment: 'payment', has_status: 'relationState',
      order_status: 'relationState', payment: 'payment', status: 'relationState',
    };
    const message = names[relation.toLowerCase()];
    return message ? this.i18n.t(message) : relation;
  }

  protected target(value: string): string {
    const statuses: Readonly<Record<string, MessageKey>> = {
      CONFIRMED: 'confirmed', COMPLETED: 'paid', FAILED: 'failed', PENDING: 'pending', CANCELLED: 'cancelled',
    };
    const status = statuses[value];
    return status ? this.i18n.t(status) : value;
  }
}