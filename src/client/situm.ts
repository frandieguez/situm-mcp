import type {
  BuildingListElement,
  CustomField,
  Floor,
  Geofence,
  Organization,
  Paths,
  Poi,
  PoiCategory,
  PoiCreateForm,
  PoiUpdateForm,
} from "@situm/sdk-js";
import SitumSDK from "@situm/sdk-js";

export interface SitumClientConfig {
  apiKey: string;
}

export interface VisitorCount {
  date: string;
  visitors: number;
  buildingId: number;
}

export interface GeofenceSession {
  deviceId: string;
  geofenceId: number;
  geofenceName: string;
  enteredAt: string;
  exitedAt: string;
  durationSeconds: number;
}

export interface LastKnownPosition {
  userId: string;
  deviceId: string;
  buildingId: number;
  floorId: number;
  position: { lat: number; lng: number };
  timestamp: string;
}

export class SitumClient {
  private readonly sdk: InstanceType<typeof SitumSDK>;
  private readonly apiKey: string;

  constructor({ apiKey }: SitumClientConfig) {
    this.sdk = new SitumSDK({ auth: { apiKey } });
    this.apiKey = apiKey;
  }

  get cartography() {
    return this.sdk.cartography;
  }

  get realtime() {
    return this.sdk.realtime;
  }

  get user() {
    return this.sdk.user;
  }

  get reports() {
    return this.sdk.reports;
  }

  get images() {
    return this.sdk.images;
  }

  async getAuthSession() {
    return this.sdk.authSession;
  }

  async getVisitorCount(
    buildingId: number,
    from: string,
    to: string,
    groupBy: "daily" | "monthly" = "daily",
  ): Promise<VisitorCount[]> {
    return this.fetchRaw<VisitorCount[]>("/reports/visitors", {
      building_id: String(buildingId),
      from,
      to,
      group_by: groupBy,
    });
  }

  async getGeofenceSessions(
    buildingId: number,
    from: string,
    to: string,
    geofenceId?: number,
  ): Promise<GeofenceSession[]> {
    const params: Record<string, string> = {
      building_id: String(buildingId),
      from,
      to,
    };
    if (geofenceId !== undefined) params.geofence_id = String(geofenceId);
    return this.fetchRaw<GeofenceSession[]>(
      "/reports/geofencing_sessions_matches_historical",
      params,
    );
  }

  async getLastKnownPositions(
    buildingId: number,
  ): Promise<LastKnownPosition[]> {
    return this.fetchRaw<LastKnownPosition[]>("/reports/last_known_position", {
      building_id: String(buildingId),
    });
  }

  private async fetchRaw<T>(
    path: string,
    params?: Record<string, string>,
  ): Promise<T> {
    const url = new URL(`https://api.situm.com/api/v1${path}`);
    if (params) {
      for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    }
    const res = await fetch(url.toString(), {
      headers: {
        "X-API-KEY": this.apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Situm API error ${res.status}: ${body}`);
    }
    return res.json() as Promise<T>;
  }
}

export function safeToISODate(value: Date | string | undefined | null): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export type {
  BuildingListElement,
  CustomField,
  Floor,
  Geofence,
  Organization,
  Paths,
  Poi,
  PoiCategory,
  PoiCreateForm,
  PoiUpdateForm,
};

export type User = {
  id: string;
  email: string;
  code: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  lastActivity: Date | string;
  organizationId: string;
  termsAcceptedAt: Date | string;
  verifiedByAdmin: boolean;
  locale: string;
  fullName: string;
  subscribedToNewsletter: boolean;
  iconColour: string;
  info: string;
  role: string;
  isVerified: boolean;
  groupIds: string[];
  license: {
    id: string;
    expirationDate: Date | string;
    licenseType: string;
  };
  buildingIds: number[];
  importationDate: Date | string;
};

export type UserForm = {
  email: string;
  password?: string;
  organizationId?: string;
  fullName?: string;
  locale?: string;
  code?: string;
  subscribedToNewsletter?: boolean;
  verifiedByAdmin?: boolean;
  groupIds?: string[];
  buildingIds?: number[];
  role?: string;
  iconColour?: string;
  info?: string;
  acceptTerms?: boolean;
};

export type Apikey = {
  id: string;
  apikey: string;
  permission: string;
  description: string;
};

export type Paginated<T> = {
  data: T[];
  metadata: {
    first: boolean;
    last: boolean;
    totalPages: number;
    totalElements: number;
    numberOfElements: number;
    size: number;
    number: number;
  };
};

export type BuildingForm = {
  customFields?: CustomField[];
  description?: string;
  dimensions: { width: number; length: number };
  info?: string;
  location: { lat: number; lng: number };
  name: string;
  pictureId?: string;
  rotation?: number;
};

export type FloorForm = {
  buildingId: number;
  level: number;
  levelHeight?: number;
  name?: string;
  customFields?: CustomField[];
  mapId: string;
};

export type PoiCategoryForm = {
  nameEn: string;
  nameEs?: string;
  code: string;
  icon?: string;
  selectedIcon?: string;
};

export class ClientContainer {
  private _client: SitumClient | null;

  constructor(client: SitumClient | null = null) {
    this._client = client;
  }

  set(client: SitumClient): void {
    this._client = client;
  }

  get(): SitumClient {
    if (!this._client) {
      throw new Error(
        'No Situm API key configured. Use the "configure_api_key" tool to set it up.',
      );
    }
    return this._client;
  }

  isConfigured(): boolean {
    return this._client !== null;
  }
}

export type GeofenceForm = {
  buildingId: string;
  code?: string;
  customFields?: CustomField[];
  floorId: number;
  geometric: [number, number][];
  info?: string;
  name: string;
  organizationId?: string;
  type: "POLYGON";
};
