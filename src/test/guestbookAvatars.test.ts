import { describe, expect, it } from "vitest";
import {
  AVATAR_LIST,
  RAKHA_AVATAR_PRESET,
  parseNameAndAvatar,
  needsGuestbookAvatarMigration,
  migrateRawGuestbookName,
  resolveGuestbookAvatar,
} from "@/components/sections/GenzAvatars";

describe("Guestbook Finance 3D Mascot Avatars & Crowned Rakha Avatar", () => {
  it("matches the 6 Finance 3D mascot presets for public visitors and reserves crowned Rakha avatar", () => {
    expect(AVATAR_LIST.map((a) => a.id)).toEqual([
      "cielo",
      "momo",
      "bubu",
      "coco",
      "kero",
      "minty",
    ]);
    expect(AVATAR_LIST.some((a) => a.id === "rakha")).toBe(false);
    expect(RAKHA_AVATAR_PRESET.id).toBe("rakha");
    expect(RAKHA_AVATAR_PRESET.src).toBe("/assets/avatars/rakha.jpg?v=2");
    expect(resolveGuestbookAvatar("avatar-rakha").id).toBe("rakha");
    expect(resolveGuestbookAvatar("rakha").id).toBe("rakha");
  });

  it("maps legacy SVG avatar tags and untagged DB rows cleanly to Finance avatars", () => {
    expect(parseNameAndAvatar("Fatur::avatar:avatar-2")).toMatchObject({
      name: "Fatur",
      avatarId: "kero",
    });
    expect(parseNameAndAvatar("Sasa::avatar:momo")).toMatchObject({
      name: "Sasa",
      avatarId: "momo",
    });
    expect(parseNameAndAvatar("Rakha::avatar:avatar-rakha")).toMatchObject({
      name: "Rakha",
      avatarId: "rakha",
    });

    expect(needsGuestbookAvatarMigration("Fatur::avatar:avatar-2")).toBe(true);
    expect(needsGuestbookAvatarMigration("Budi")).toBe(true);
    expect(needsGuestbookAvatarMigration("Sasa::avatar:momo")).toBe(false);
    expect(needsGuestbookAvatarMigration("Rakha::avatar:rakha")).toBe(false);

    expect(migrateRawGuestbookName("Fatur::avatar:avatar-2")).toBe("Fatur::avatar:kero");
    const migratedUntagged = migrateRawGuestbookName("Budi", "msg-123");
    expect(migratedUntagged).toMatch(/^Budi::avatar:(cielo|momo|bubu|coco|kero|minty)$/);
  });
});
