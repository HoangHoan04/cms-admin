const SESSION_MANAGER_TOKEN_KEY = "session_manager_token";

class SessionManagerCache {
  private cache: string | null = null;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    if (typeof window === "undefined") return;
    this.cache = sessionStorage.getItem(SESSION_MANAGER_TOKEN_KEY);
  }

  get(): string | null {
    return this.cache;
  }

  set(token: string): void {
    this.cache = token;
    sessionStorage.setItem(SESSION_MANAGER_TOKEN_KEY, token);
  }

  clear(): void {
    this.cache = null;
    sessionStorage.removeItem(SESSION_MANAGER_TOKEN_KEY);
  }
}

export const sessionManagerCache = new SessionManagerCache();
