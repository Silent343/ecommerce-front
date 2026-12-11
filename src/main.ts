import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/config/app-config';
import { AppShell } from './app/shell/app-shell';

void bootstrapApplication(AppShell, appConfig);
