import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { hasStatus } from '../../../shared/api-client';
import { I18n } from '../../../shared/i18n/i18n';
import type { MessageKey } from '../../../shared/i18n/messages';
import { CustomerAccount } from '../../identity/application/customer-account';
import { Administration } from '../application/administration';
import { SalesPeriod, type IndexedDocument, type KnowledgeAnswer, type Relationship, type SalesReport } from '../domain/administration';
import { RelationshipList } from './relationship-list';

type Section = 'salesReports' | 'orderRelationships' | 'knowledgeQuery' | 'documentIndex';

@Component({
  imports: [RouterLink, RelationshipList],
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPage {
  protected readonly i18n = inject(I18n);
  protected readonly account = inject(CustomerAccount);
  private readonly administration = inject(Administration);
  protected readonly sections: readonly Section[] = ['salesReports', 'orderRelationships', 'knowledgeQuery', 'documentIndex'];
  protected readonly section = signal<Section>('salesReports');
  protected readonly error = signal<MessageKey | null>(null);
  protected readonly busy = signal(false);
  protected readonly report = signal<SalesReport | null>(null);
  protected readonly edges = signal<readonly Relationship[] | null>(null);
  protected readonly knowledge = signal<KnowledgeAnswer | null>(null);
  protected readonly indexed = signal<IndexedDocument | null>(null);

  protected select(section: Section): void {
    this.error.set(null);
    this.section.set(section);
  }

  protected async generate(start: string, end: string): Promise<void> {
    const period = SalesPeriod.create(start, end);
    if (!period) {
      this.error.set('adminInvalidDates');
      return;
    }
    this.report.set(null);
    await this.run(async () => this.report.set(await this.administration.salesReport(period)));
  }

  protected async download(report: SalesReport): Promise<void> {
    await this.run(async () => {
      const contents = await this.administration.download(report.id);
      const url = URL.createObjectURL(contents);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sales-${report.id}.csv`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  protected async lookup(orderInput: string): Promise<void> {
    const orderId = orderInput.trim();
    if (!this.isOrderId(orderId)) {
      this.error.set('adminInvalidOrder');
      return;
    }
    this.edges.set(null);
    await this.run(async () => this.edges.set(await this.administration.relationships(orderId)));
  }

  protected async ask(questionInput: string, orderInput: string): Promise<void> {
    const question = questionInput.trim();
    const orderId = orderInput.trim();
    if (orderId && !this.isOrderId(orderId)) {
      this.error.set('adminInvalidOrder');
      return;
    }
    if (!question || question.length > 1200) {
      this.error.set('invalidForm');
      return;
    }
    this.knowledge.set(null);
    await this.run(async () => this.knowledge.set(await this.administration.ask(question, orderId || undefined)));
  }

  protected async index(fileInput: HTMLInputElement, orderInput: string): Promise<void> {
    const file = fileInput.files?.[0];
    const orderId = orderInput.trim();
    if (orderId && !this.isOrderId(orderId)) {
      this.error.set('adminInvalidOrder');
      return;
    }
    if (!file || file.size === 0 || file.size > 48 * 1024 ||
        file.name.length > 160 || !/^[^/\\]+\.(txt|md)$/i.test(file.name)) {
      this.error.set('adminInvalidFile');
      return;
    }
    this.indexed.set(null);
    await this.run(async () => {
      this.indexed.set(await this.administration.index({ name: file.name, content: file }, orderId || undefined));
      fileInput.value = '';
    });
  }

  private async run(action: () => Promise<void>): Promise<void> {
    if (this.busy() || this.account.customer()?.role !== 'ADMIN') return;
    this.busy.set(true);
    this.error.set(null);
    try {
      await action();
    } catch (error) {
      if (hasStatus(error, 403)) this.error.set('adminForbidden');
      else if (hasStatus(error, 503) || hasStatus(error, 504)) this.error.set('adminUnavailable');
      else if (hasStatus(error, 422) || hasStatus(error, 413)) this.error.set('invalidForm');
      else this.error.set('operationError');
    } finally {
      this.busy.set(false);
    }
  }

  private isOrderId(value: string): boolean {
    return /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value);
  }
}
