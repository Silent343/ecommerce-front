import type { MessageKey } from '../../../shared/i18n/messages';

const orderStatus: Readonly<Record<string, MessageKey>> = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PAYMENT_FAILED: 'failed',
  CANCELLED: 'cancelled',
};

export function orderStatusMessage(code: string): MessageKey {
  return orderStatus[code] ?? 'unknown';
}
