export interface Relationship {
  readonly source: string;
  readonly relation: string;
  readonly target: string;
  readonly provenance: string;
}

export interface KnowledgeSource {
  readonly documentId: string;
  readonly name: string;
  readonly fragment: number;
  readonly content: string;
}

export interface KnowledgeAnswer {
  readonly answer: string;
  readonly sources: readonly KnowledgeSource[];
  readonly relationships: readonly Relationship[];
}

export interface IndexedDocument {
  readonly id: string;
  readonly name: string;
}

export interface SalesReport {
  readonly id: string;
  readonly rows: number;
}

export class SalesPeriod {
  private constructor(readonly start: string, readonly end: string) {}

  static create(start: string, end: string): SalesPeriod | null {
    const from = this.day(start);
    const to = this.day(end);
    if (from === null || to === null) return null;
    const days = (to - from) / 86_400_000;
    return days >= 1 && days <= 366 ? new SalesPeriod(start, end) : null;
  }

  private static day(value: string): number | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return null;
    const date = new Date(`${value}T00:00:00Z`);
    const instant = date.getTime();
    return Number.isFinite(instant) && date.toISOString().slice(0, 10) === value ? instant : null;
  }
}
