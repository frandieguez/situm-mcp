import type {
  Apikey,
  BuildingListElement,
  Floor,
  Geofence,
  Organization,
  Paths,
  Poi,
  PoiCategory,
  User,
} from "../client/situm.js";
import { safeToISODate } from "../client/situm.js";

export interface BuildingDto {
  id: number;
  name: string;
  address: string;
  info: string;
  pictureThumbUrl: string;
  location: { lat: number; lng: number };
  rotation: number;
  createdAt: string;
  updatedAt: string;
}

export interface FloorDto {
  id: number;
  buildingId: number;
  name: string;
  floorIndex: number;
  mapUrl: string;
  scale: number;
  customFields: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface PoiDto {
  id: number;
  buildingId: number;
  floorId: number;
  name: string;
  info: string;
  categoryId: number;
  categoryName: string;
  position: { lat: number; lng: number; floorIndex: number };
  customFields: Record<string, string>;
  type: string;
  icon: string;
  selectedIcon: string;
  createdAt: string;
  updatedAt: string;
}

export interface PoiCategoryDto {
  id: number;
  nameEn: string;
  nameEs: string;
  code: string;
  iconUrl: string;
  selectedIconUrl: string;
  public: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GeofenceDto {
  id: string;
  buildingId: string;
  floorId: number;
  name: string;
  info: string;
  code: string;
  customFields: Record<string, string>;
  polygonPoints: Array<{ lat: number; lng: number }>;
  type: string;
  deleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PathsDto {
  nodes: Array<{
    id: number;
    floorId: number;
    x: number;
    y: number;
  }>;
  links: Array<{
    source: number;
    target: number;
    origin: "both" | "source" | "target";
    tags: string[];
    accessible: boolean;
  }>;
}

export interface UserDto {
  id: string;
  email: string;
  code: string;
  fullName: string;
  role: string;
  locale: string;
  info: string;
  isVerified: boolean;
  groupIds: string[];
  buildingIds: number[];
  licenseType: string;
  licenseExpiration: string;
  createdAt: string;
  updatedAt: string;
  lastActivity: string;
}

export interface ApiKeyDto {
  id: string;
  apiKey: string;
  permission: string;
  description: string;
}

export interface OrganizationDto {
  id: string;
  name: string;
  logoPath: string;
  logoLoginPath: string;
  logoFaviconPath: string;
  supportEmail: string;
  copyright: string;
  colors: Record<string, string>;
}

export function mapBuilding(b: BuildingListElement): BuildingDto {
  return {
    id: b.id,
    name: b.name,
    address: b.description ?? "",
    info: b.info ?? "",
    pictureThumbUrl: b.pictureThumbUrl ?? "",
    location: { lat: b.location.lat, lng: b.location.lng },
    rotation: b.rotation ?? 0,
    createdAt: safeToISODate(b.createdAt),
    updatedAt: safeToISODate(b.updatedAt),
  };
}

export function mapFloor(f: Floor): FloorDto {
  return {
    id: f.id,
    buildingId: f.buildingId,
    name: f.name ?? "",
    floorIndex: f.level,
    mapUrl: f.maps?.map_url ?? "",
    scale: f.maps?.scale ?? 1,
    customFields: mapCustomFields(f.customFields),
    createdAt: safeToISODate(f.createdAt),
    updatedAt: safeToISODate(f.updatedAt),
  };
}

export function mapPoi(p: Poi): PoiDto {
  return {
    id: p.id,
    buildingId: p.buildingId,
    floorId: p.floorId,
    name: p.name ?? "",
    info: p.info ?? "",
    categoryId: p.categoryId ?? 0,
    categoryName: p.categoryName ?? "",
    position: {
      lat: p.location.lat,
      lng: p.location.lng,
      floorIndex: p.floorId,
    },
    customFields: mapCustomFields(p.customFields),
    type: p.type ?? "",
    icon: p.icon ?? "",
    selectedIcon: p.selectedIcon ?? "",
    createdAt: safeToISODate(p.createdAt),
    updatedAt: safeToISODate(p.updatedAt),
  };
}

export function mapPoiCategory(c: PoiCategory): PoiCategoryDto {
  return {
    id: c.id,
    nameEn: c.nameEn,
    nameEs: c.nameEs ?? "",
    code: c.code,
    iconUrl: c.iconUrl,
    selectedIconUrl: c.selectedIconUrl,
    public: c.public,
    createdAt: safeToISODate(c.createdAt),
    updatedAt: safeToISODate(c.updatedAt),
  };
}

export function mapGeofence(g: Geofence): GeofenceDto {
  return {
    id: g.id,
    buildingId: g.buildingId,
    floorId: g.floorId,
    name: g.name,
    info: g.info ?? "",
    code: g.code ?? "",
    customFields: mapCustomFields(g.customFields),
    polygonPoints: (g.geometric ?? []).map(([lng, lat]) => ({ lat, lng })),
    type: g.type,
    deleted: g.deleted,
    createdAt: safeToISODate(g.createdAt),
    updatedAt: safeToISODate(g.updatedAt),
  };
}

export function mapPaths(p: Paths): PathsDto {
  return {
    nodes: p.nodes.map((n) => ({
      id: n.id,
      floorId: n.floorId,
      x: n.x,
      y: n.y,
    })),
    links: p.links.map((l) => ({
      source: l.source,
      target: l.target,
      origin: l.origin,
      tags: l.tags,
      accessible: l.accessible,
    })),
  };
}

export function mapUser(u: User): UserDto {
  return {
    id: u.id,
    email: u.email,
    code: u.code,
    fullName: u.fullName,
    role: u.role,
    locale: u.locale,
    info: u.info ?? "",
    isVerified: u.isVerified,
    groupIds: u.groupIds,
    buildingIds: u.buildingIds,
    licenseType: u.license.licenseType,
    licenseExpiration: safeToISODate(u.license.expirationDate),
    createdAt: safeToISODate(u.createdAt),
    updatedAt: safeToISODate(u.updatedAt),
    lastActivity: safeToISODate(u.lastActivity),
  };
}

export function mapApiKey(k: Apikey): ApiKeyDto {
  return {
    id: k.id,
    apiKey: k.apikey,
    permission: k.permission,
    description: k.description,
  };
}

export function mapOrganization(o: Organization): OrganizationDto {
  return {
    id: o.id,
    name: o.name,
    logoPath: o.logoPath,
    logoLoginPath: o.logoLoginPath,
    logoFaviconPath: o.logoFaviconPath,
    supportEmail: o.support_email,
    copyright: o.copyright,
    colors: o.colors as Record<string, string>,
  };
}

function mapCustomFields(
  fields: Array<{ key: string; value: string }> | undefined,
): Record<string, string> {
  if (!fields) return {};
  const result: Record<string, string> = {};
  for (const f of fields) {
    result[f.key] = f.value;
  }
  return result;
}
