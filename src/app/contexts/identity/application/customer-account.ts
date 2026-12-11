import { Injectable, InjectionToken, inject, signal } from '@angular/core';
import type { Credentials, Customer, CustomerSession, Registration } from '../domain/customer';

export interface AccountRepository {
  signIn(credentials: Credentials): Promise<CustomerSession>;
  register(registration: Registration): Promise<void>;
  customer(session: CustomerSession): Promise<Customer>;
  refresh(refreshToken: string): Promise<CustomerSession>;
}

export const ACCOUNT_REPOSITORY = new InjectionToken<AccountRepository>('Customer account repository');

@Injectable({ providedIn: 'root' })
export class CustomerAccount {
  private readonly repository = inject(ACCOUNT_REPOSITORY, { optional: true });
  private readonly profile = signal<Customer | null>(null);
  private session: CustomerSession | null = null;
  private refreshing: Promise<CustomerSession> | null = null;
  readonly customer = this.profile.asReadonly();

  async signIn(credentials: Credentials): Promise<void> {
    if (!this.repository) return;
    const session = await this.repository.signIn(credentials);
    const customer = await this.repository.customer(session);
    this.session = session;
    this.profile.set(customer);
  }

  async register(registration: Registration): Promise<void> {
    await this.repository?.register(registration);
  }

  signOut(): void {
    this.session = null;
    this.refreshing = null;
    this.profile.set(null);
  }

  async token(): Promise<string> {
    const current = this.session;
    const repository = this.repository;
    if (!current || !repository) throw new Error('session');
    if (!current.needsRefresh) return current.accessToken;

    this.refreshing ??= repository.refresh(current.refreshToken);
    const request = this.refreshing;
    try {
      const session = await request;
      if (this.session !== current && this.session !== session) throw new Error('session');
      this.session = session;
      return session.accessToken;
    } catch (error) {
      if (this.session === current) this.signOut();
      throw error;
    } finally {
      if (this.refreshing === request) this.refreshing = null;
    }
  }
}
