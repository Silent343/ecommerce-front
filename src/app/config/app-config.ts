import { provideHttpClient } from '@angular/common/http';
import type { ApplicationConfig } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { ADMINISTRATION_REPOSITORY } from '../contexts/administration/application/administration';
import { HttpAdministration } from '../contexts/administration/infrastructure/http-administration';
import { CATALOG_REPOSITORY } from '../contexts/catalog/application/catalog';
import { DemoCatalog } from '../contexts/catalog/infrastructure/demo-catalog';
import { HttpCatalog } from '../contexts/catalog/infrastructure/http-catalog';
import { ACCOUNT_REPOSITORY } from '../contexts/identity/application/customer-account';
import { HttpAccount } from '../contexts/identity/infrastructure/http-account';
import { NOTICE_REPOSITORY } from '../contexts/notifications/application/notifications';
import { HttpNotices } from '../contexts/notifications/infrastructure/http-notices';
import { SALE_REPOSITORY } from '../contexts/orders/application/shopping';
import { HttpSales } from '../contexts/orders/infrastructure/http-sales';
import { LocalSales } from '../contexts/orders/infrastructure/local-sales';
import { PAYMENT_REPOSITORY } from '../contexts/payments/application/payments';
import { HttpPayments } from '../contexts/payments/infrastructure/http-payments';
import { routes } from './routes';
import { isDemoStore } from './store-mode';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    { provide: CATALOG_REPOSITORY, useClass: isDemoStore ? DemoCatalog : HttpCatalog },
    { provide: SALE_REPOSITORY, useClass: isDemoStore ? LocalSales : HttpSales },
    { provide: ACCOUNT_REPOSITORY, useClass: HttpAccount },
    { provide: ADMINISTRATION_REPOSITORY, useClass: HttpAdministration },
    { provide: PAYMENT_REPOSITORY, useClass: HttpPayments },
    { provide: NOTICE_REPOSITORY, useClass: HttpNotices },
  ],
};
