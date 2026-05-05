import SitumSDK, {
  CartographyApi,
  RealtimeApi,
  UserApi,
  ReportsApi,
  ImagesApi,
} from '@situm/sdk-js';

export interface SitumClientConfig {
  apiKey: string;
}

export class SitumClient {
  private readonly sdk: InstanceType<typeof SitumSDK>;

  constructor({ apiKey }: SitumClientConfig) {
    this.sdk = new SitumSDK({ auth: { apiKey } });
  }

  get cartography(): CartographyApi {
    return this.sdk.cartography;
  }

  get realtime(): RealtimeApi {
    return this.sdk.realtime;
  }

  get user(): UserApi {
    return this.sdk.user;
  }

  get reports(): ReportsApi {
    return this.sdk.reports;
  }

  get images(): ImagesApi {
    return this.sdk.images;
  }

  async getAuthSession() {
    return this.sdk.authSession;
  }
}

export function safeToISODate(
  value: Date | string | undefined | null,
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export type {
  Building,
  BuildingForm,
  BuildingListElement,
  Floor,
  FloorForm,
  Poi,
  PoiCreateForm,
  PoiUpdateForm,
  PoiCategory,
  PoiCategoryForm,
  Geofence,
  GeofenceForm,
  Paths,
  CustomField,
  User,
  UserForm,
  Apikey,
  Paginated,
  Organization,
} from '@situm/sdk-js';
