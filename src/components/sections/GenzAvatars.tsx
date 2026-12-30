import React from "react";

export interface AvatarProps {
  size?: number;
  className?: string;
}

export interface GuestbookAvatarPreset {
  id: string;
  name: string;
  tagline: string;
  src: string;
  color: string;
  exclusiveOwner?: boolean;
}

/**
 * Public Guestbook 3D Mascot Avatars — synced 1:1 with Finance AVATAR_PRESETS.
 */
export const AVATAR_LIST: GuestbookAvatarPreset[] = [
  {
    id: "cielo",
    name: "Cielo",
    tagline: "Sky Cloud",
    src: "/assets/avatars/cielo.jpg",
    color: "#2875fb",
  },
  {
    id: "momo",
    name: "Momo",
    tagline: "Fluffy Owl",
    src: "/assets/avatars/momo.jpg",
    color: "#1e3fb2",
  },
  {
    id: "bubu",
    name: "Bubu",
    tagline: "Dream Bear",
    src: "/assets/avatars/bubu.jpg",
    color: "#8b5cf6",
  },
  {
    id: "coco",
    name: "Coco",
    tagline: "Honey Bear",
    src: "/assets/avatars/coco.jpg",
    color: "#fb923c",
  },
  {
    id: "kero",
    name: "Kero",
    tagline: "Leaf Frog",
    src: "/assets/avatars/kero.jpg",
    color: "#10b981",
  },
  {
    id: "minty",
    name: "Minty",
    tagline: "Vault Cloud",
    src: "/assets/avatars/minty.jpg",
    color: "#14b8a6",
  },
];

/**
 * Exclusive Crowned 3D Royal Coura Mascot Avatar reserved for Rakha (Admin / Owner Replies).
 */
export const RAKHA_AVATAR_PRESET: GuestbookAvatarPreset = {
  id: "rakha",
  name: "King Rakha",
  tagline: "Royal Coura",
  src: "/assets/avatars/rakha.jpg?v=2",
  color: "#0ea5e9",
  exclusiveOwner: true,
};

const CANONICAL_AVATAR_MAP: Record<string, GuestbookAvatarPreset> = {
  ...Object.fromEntries(AVATAR_LIST.map((preset) => [preset.id, preset])),
  rakha: RAKHA_AVATAR_PRESET,
};

/**
 * Maps legacy Guestbook SVG IDs ("avatar-1".."avatar-8", "avatar-rakha")
 * and legacy Finance profile keys to canonical 3D Mascot IDs.
 */
export const LEGACY_GUESTBOOK_AVATAR_MAP: Record<string, string> = {
  "avatar-1": "cielo",
  "avatar-2": "kero",
  "avatar-3": "coco",
  "avatar-4": "bubu",
  "avatar-5": "momo",
  "avatar-6": "bubu",
  "avatar-7": "minty",
  "avatar-8": "cielo",
  "avatar-rakha": "rakha",
  boy: "cielo",
  panda: "cielo",
  girl: "momo",
  sasa: "momo",
  robot: "momo",
  bunny: "bubu",
  cat: "coco",
  shiba: "coco",
  frog: "kero",
};

const AVATAR_SEPARATOR = "::avatar:";

/**
 * Generates a deterministic Finance avatar ID from any string seed (message ID or sender name).
 */
export function getDeterministicAvatarId(seed: string): string {
  let hash = 0;
  const str = seed || "Anonymous";
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_LIST.length;
  return AVATAR_LIST[index].id;
}

/**
 * Resolves any raw/legacy avatar key to a valid GuestbookAvatarPreset.
 */
export function resolveGuestbookAvatar(
  avatarKey?: string | null,
  fallbackSeed?: string
): GuestbookAvatarPreset {
  if (avatarKey) {
    const normalized = avatarKey.trim().toLowerCase();
    if (CANONICAL_AVATAR_MAP[normalized]) {
      return CANONICAL_AVATAR_MAP[normalized];
    }
    const mappedId = LEGACY_GUESTBOOK_AVATAR_MAP[normalized];
    if (mappedId && CANONICAL_AVATAR_MAP[mappedId]) {
      return CANONICAL_AVATAR_MAP[mappedId];
    }
  }
  if (fallbackSeed) {
    const detId = getDeterministicAvatarId(fallbackSeed);
    return CANONICAL_AVATAR_MAP[detId] || AVATAR_LIST[0];
  }
  return AVATAR_LIST[0];
}

/**
 * Parses the raw guestbook `name` column (e.g., "Fatur::avatar:cielo" or legacy "Fatur::avatar:avatar-2").
 */
export function parseNameAndAvatar(
  rawName: string,
  messageId?: string
): { name: string; avatarId: string; preset: GuestbookAvatarPreset } {
  if (!rawName) {
    return {
      name: "Anonymous",
      avatarId: AVATAR_LIST[0].id,
      preset: AVATAR_LIST[0],
    };
  }

  const index = rawName.indexOf(AVATAR_SEPARATOR);

  if (index !== -1) {
    const cleanName = rawName.substring(0, index).trim() || "Anonymous";
    const rawTag = rawName.substring(index + AVATAR_SEPARATOR.length).trim();
    const preset = resolveGuestbookAvatar(rawTag, messageId || cleanName);
    return { name: cleanName, avatarId: preset.id, preset };
  }

  const cleanName = rawName.trim() || "Anonymous";
  const avatarId = getDeterministicAvatarId(messageId || cleanName);
  const preset = CANONICAL_AVATAR_MAP[avatarId] || AVATAR_LIST[0];
  return { name: cleanName, avatarId: preset.id, preset };
}

/**
 * Checks whether a raw DB `name` value still uses a legacy SVG avatar ID
 * (e.g., "avatar-1".."avatar-8", "avatar-rakha") or lacks a canonical Finance avatar tag.
 */
export function needsGuestbookAvatarMigration(rawName: string): boolean {
  if (!rawName) return false;
  const index = rawName.indexOf(AVATAR_SEPARATOR);
  if (index === -1) return true;
  const cleanName = rawName.substring(0, index).trim();
  const rawTag = rawName.substring(index + AVATAR_SEPARATOR.length).trim();
  if (!CANONICAL_AVATAR_MAP[rawTag]) return true;
  return rawName !== `${cleanName}${AVATAR_SEPARATOR}${rawTag}`;
}

/**
 * Converts any legacy or untagged DB `name` value into canonical "<Name>::avatar:<financeId>".
 */
export function migrateRawGuestbookName(
  rawName: string,
  messageId?: string
): string {
  const { name, avatarId } = parseNameAndAvatar(rawName, messageId);
  return `${name}${AVATAR_SEPARATOR}${avatarId}`;
}

function createPresetAvatarComponent(
  preset: GuestbookAvatarPreset
): React.FC<AvatarProps> {
  const PresetAvatar: React.FC<AvatarProps> = ({ size = 48, className = "" }) => (
    <img
      src={preset.src}
      alt={preset.name}
      width={size}
      height={size}
      loading="lazy"
      draggable={false}
      style={{ width: size, height: size }}
      className={`object-cover rounded-full select-none shrink-0 bg-secondary ${className}`}
    />
  );
  PresetAvatar.displayName = `Avatar(${preset.id})`;
  return PresetAvatar;
}

/**
 * Exclusive Crowned 3D Mascot Avatar Component for Rakha (Admin / Owner).
 */
export const KingRakha: React.FC<AvatarProps> = createPresetAvatarComponent(
  RAKHA_AVATAR_PRESET
);

export const AVATAR_MAP: Record<string, React.FC<AvatarProps>> = {
  ...Object.fromEntries(
    AVATAR_LIST.map((preset) => [preset.id, createPresetAvatarComponent(preset)])
  ),
  ...Object.fromEntries(
    Object.entries(LEGACY_GUESTBOOK_AVATAR_MAP).map(([legacyKey, targetId]) => [
      legacyKey,
      createPresetAvatarComponent(CANONICAL_AVATAR_MAP[targetId] || AVATAR_LIST[0]),
    ])
  ),
  rakha: KingRakha,
};

/**
 * Dynamic 3D Mascot Avatar Renderer Component.
 */
export const GenzAvatar: React.FC<{
  avatarId: string;
  name?: string;
  size?: number;
  className?: string;
}> = ({ avatarId, name, size = 48, className = "" }) => {
  const preset = resolveGuestbookAvatar(avatarId, name);
  return (
    <img
      src={preset.src}
      alt={preset.name}
      width={size}
      height={size}
      loading="lazy"
      draggable={false}
      style={{ width: size, height: size }}
      className={`object-cover rounded-full select-none shrink-0 bg-secondary ${className}`}
    />
  );
};
