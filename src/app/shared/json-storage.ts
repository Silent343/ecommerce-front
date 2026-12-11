export class JsonStorage<T> {
  constructor(private readonly key: string) {}

  read(fallback: T): T {
    try {
      const raw = localStorage.getItem(this.key);
      return raw === null ? fallback : JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  write(value: T): void {
    localStorage.setItem(this.key, JSON.stringify(value));
  }
}
