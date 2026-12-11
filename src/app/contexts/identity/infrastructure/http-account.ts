import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../../../shared/api-client';
import type { AccountRepository } from '../application/customer-account';
import { CustomerSession, type Credentials, type Customer, type Registration } from '../domain/customer';

interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class HttpAccount implements AccountRepository {
  private readonly api = inject(ApiClient);

  signIn(credentials: Credentials): Promise<CustomerSession> {
    return this.session('login', credentials);
  }

  async register(registration: Registration): Promise<void> {
    await this.api.request('POST', 'auth/register', undefined, registration);
  }

  customer(session: CustomerSession): Promise<Customer> {
    // This value selects the URL. The API validates the JWT and the resource owner.
    const encoded = session.accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims: { sub?: unknown } = JSON.parse(atob(encoded));
    if (typeof claims.sub !== 'string') throw new Error('session');
    return this.api.request('GET', `users/${encodeURIComponent(claims.sub)}`, session.accessToken);
  }

  refresh(refreshToken: string): Promise<CustomerSession> {
    return this.session('refresh', { refreshToken });
  }

  private async session(action: 'login' | 'refresh', body: Credentials | { refreshToken: string }) {
    const token = await this.api.request<TokenResponse>('POST', `auth/${action}`, undefined, body);
    return new CustomerSession(token.accessToken, token.refreshToken, token.expiresIn);
  }
}
