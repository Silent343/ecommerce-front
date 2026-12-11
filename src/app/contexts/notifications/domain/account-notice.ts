export class AccountNotice {
  constructor(
    readonly id: string,
    readonly type: string,
    readonly read: boolean,
    readonly createdAt: string,
  ) {}
}
