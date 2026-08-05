const DEVICE_ID_KEY = "cms_device_id";

class DeviceIdCache {
  private cache: string | null = null;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    if (typeof window === "undefined") return;
    this.cache = localStorage.getItem(DEVICE_ID_KEY);
  }

  get(): string | null {
    return this.cache;
  }

  set(deviceId: string): void {
    this.cache = deviceId;
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }

  async getOrCreate(fetchId: () => Promise<string>): Promise<string> {
    if (this.cache) return this.cache;
    const id = await fetchId();
    this.set(id);
    return id;
  }
}

export const deviceIdCache = new DeviceIdCache();
