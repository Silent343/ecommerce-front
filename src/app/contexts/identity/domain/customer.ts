export interface Customer {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly role: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  firstName: string;
  lastName: string;
}

export class CustomerSession {
  readonly expiresAt: number;

  constructor(readonly accessToken: string, readonly refreshToken: string, expiresIn: number) {
    this.expiresAt = Date.now() + expiresIn * 1000;
  }

  get needsRefresh(): boolean {
    return this.expiresAt <= Date.now() + 15000;
  }
}
