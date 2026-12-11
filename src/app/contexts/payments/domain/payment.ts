export class Payment {
  constructor(
    readonly status: string,
    readonly amount: number,
    readonly currency: string,
    readonly receiptNumber: string | null,
  ) {}
}
