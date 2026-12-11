import { Injectable, inject } from '@angular/core';
import { ApiClient, hasStatus } from '../../../shared/api-client';
import { CustomerAccount } from '../../identity/application/customer-account';
import type { PaymentRepository } from '../application/payments';
import { Payment } from '../domain/payment';

@Injectable()
export class HttpPayments implements PaymentRepository {
  private readonly api = inject(ApiClient);
  private readonly account = inject(CustomerAccount);

  async byOrder(orderId: string): Promise<Payment | null> {
    try {
      const payment = await this.api.request<Payment>('GET', `payments/order/${encodeURIComponent(orderId)}`,
        await this.account.token());
      return new Payment(payment.status, payment.amount, payment.currency, payment.receiptNumber);
    } catch (error) {
      if (hasStatus(error, 404)) return null;
      throw error;
    }
  }
}
