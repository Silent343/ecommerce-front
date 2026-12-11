import { Injectable, InjectionToken, inject } from '@angular/core';
import type {
  IndexedDocument, KnowledgeAnswer, Relationship, SalesPeriod, SalesReport,
} from '../domain/administration';

export interface DocumentUpload {
  readonly name: string;
  readonly content: Blob;
}

export interface AdministrationRepository {
  index(document: DocumentUpload, orderId?: string): Promise<IndexedDocument>;
  ask(question: string, orderId?: string): Promise<KnowledgeAnswer>;
  relationships(orderId: string): Promise<readonly Relationship[]>;
  salesReport(period: SalesPeriod): Promise<SalesReport>;
  download(reportId: string): Promise<Blob>;
}

export const ADMINISTRATION_REPOSITORY = new InjectionToken<AdministrationRepository>('Administration repository');

@Injectable({ providedIn: 'root' })
export class Administration {
  private readonly repository = inject(ADMINISTRATION_REPOSITORY);

  index(document: DocumentUpload, orderId?: string): Promise<IndexedDocument> {
    return this.repository.index(document, orderId);
  }

  ask(question: string, orderId?: string): Promise<KnowledgeAnswer> {
    return this.repository.ask(question, orderId);
  }

  relationships(orderId: string): Promise<readonly Relationship[]> {
    return this.repository.relationships(orderId);
  }

  salesReport(period: SalesPeriod): Promise<SalesReport> {
    return this.repository.salesReport(period);
  }

  download(reportId: string): Promise<Blob> {
    return this.repository.download(reportId);
  }
}
