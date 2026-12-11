import { Injectable, InjectionToken, inject } from '@angular/core';
import type { Payment } from '../domain/payment';

export interface PaymentRepository {
  byOrder(orderId: string): Promise<Payment | null>;
}

export const PAYMENT_REPOSITORY = new InjectionToken<PaymentRepository>('Payment repository');

@Injectable({ providedIn: 'root' })
export class Payments {
  private readonly repository = inject(PAYMENT_REPOSITORY);

  find(orderId: string): Promise<Payment | null> {
    return this.repository.byOrder(orderId);
  }
}
