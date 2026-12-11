import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../../../shared/api-client';
import { CustomerAccount } from '../../identity/application/customer-account';
import type { AdministrationRepository, DocumentUpload } from '../application/administration';
import type {
  IndexedDocument, KnowledgeAnswer, Relationship, SalesPeriod, SalesReport,
} from '../domain/administration';

interface RelationshipResponse {
  source_id: string;
  relation: string;
  target_id: string;
  provenance: string;
}

interface KnowledgeResponse {
  answer: string;
  sources: { document_id: string; name: string; ordinal: number; content: string }[];
  relationships: RelationshipResponse[];
}

@Injectable()
export class HttpAdministration implements AdministrationRepository {
  private readonly api = inject(ApiClient);
  private readonly account = inject(CustomerAccount);
  private readonly modelTimeout = 105_000;

  async index(document: DocumentUpload, orderId?: string): Promise<IndexedDocument> {
    const params = new URLSearchParams({ name: document.name });
    if (orderId) params.set('order_id', orderId);
    return this.api.request('POST', `admin/documents?${params}`, await this.account.token(), document.content, this.modelTimeout);
  }

  async ask(question: string, orderId?: string): Promise<KnowledgeAnswer> {
    const response = await this.api.request<KnowledgeResponse>('POST', 'admin/knowledge/query',
      await this.account.token(), { question, order_id: orderId ?? null }, this.modelTimeout);
    return {
      answer: response.answer,
      sources: response.sources.map(item => ({
        documentId: item.document_id, name: item.name, fragment: item.ordinal, content: item.content,
      })),
      relationships: response.relationships.map(item => this.relationship(item)),
    };
  }

  async relationships(orderId: string): Promise<readonly Relationship[]> {
    const result = await this.api.request<{ relationships: RelationshipResponse[] }>(
      'GET', `admin/orders/${encodeURIComponent(orderId)}/relationships`, await this.account.token());
    return result.relationships.map(item => this.relationship(item));
  }

  async salesReport(period: SalesPeriod): Promise<SalesReport> {
    const response = await this.api.request<{ id: string; row_count: number }>(
      'POST', 'admin/reports/sales', await this.account.token(), { start: period.start, end: period.end });
    return { id: response.id, rows: response.row_count };
  }

  async download(reportId: string): Promise<Blob> {
    return this.api.download(`admin/reports/${encodeURIComponent(reportId)}`, await this.account.token());
  }

  private relationship(item: RelationshipResponse): Relationship {
    return { source: item.source_id, relation: item.relation, target: item.target_id, provenance: item.provenance };
  }
}
