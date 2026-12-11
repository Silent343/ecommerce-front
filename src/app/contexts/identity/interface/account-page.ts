import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { isDemoStore } from '../../../config/store-mode';
import { I18n } from '../../../shared/i18n/i18n';
import type { MessageKey } from '../../../shared/i18n/messages';
import { CustomerAccount } from '../application/customer-account';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './account-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountPage {
  protected readonly i18n = inject(I18n);
  protected readonly account = inject(CustomerAccount);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly demo = isDemoStore;
  protected readonly creating = signal(false);
  protected readonly busy = signal(false);
  protected readonly feedback = signal<MessageKey | null>(null);
  protected readonly registered = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    firstName: [''],
    lastName: [''],
  });

  protected toggleMode(): void {
    this.creating.update(value => !value);
    this.feedback.set(null);
    this.registered.set(false);
    this.form.controls.password.reset();
  }

  protected async submit(): Promise<void> {
    if (this.busy()) return;
    const values = this.form.getRawValue();
    const registration = { ...values, email: values.email.trim(), firstName: values.firstName.trim(), lastName: values.lastName.trim() };
    if (this.form.invalid || (this.creating() && (!registration.firstName || !registration.lastName || values.password.length < 8))) {
      this.feedback.set('invalidForm');
      return;
    }

    this.busy.set(true);
    this.feedback.set(null);
    try {
      if (this.creating()) {
        await this.account.register(registration);
        this.toggleMode();
        this.registered.set(true);
      } else {
        await this.account.signIn({ email: registration.email, password: values.password });
        this.form.reset();
        const target = this.route.snapshot.queryParamMap.get('returnTo');
        if (target && /^\/(?:admin|cart|orders(?:\/[\w-]+)?|product\/[\w-]+)$/.test(target)) {
          await this.router.navigateByUrl(target);
        }
      }
    } catch {
      this.feedback.set(this.creating() ? 'registerError' : 'authError');
    } finally {
      this.busy.set(false);
    }
  }
}
