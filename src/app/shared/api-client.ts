import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);

  request<T>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, token?: string, body?: unknown, deadline = 12_000): Promise<T> {
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
    return firstValueFrom(this.http.request<T>(method, `/api/${path}`, { body, headers }).pipe(timeout(deadline)));
  }

  download(path: string, token: string): Promise<Blob> {
    const headers = { Authorization: `Bearer ${token}` };
    return firstValueFrom(this.http.get(`/api/${path}`, { headers, responseType: 'blob' }).pipe(timeout(12_000)));
  }
}

export function hasStatus(error: unknown, status: number): boolean {
  return error instanceof HttpErrorResponse && error.status === status;
}
