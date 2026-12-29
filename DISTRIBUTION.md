# Clash fighter distribution

## Current local workflow

Run pack. Distribute the small ZIP containing exactly one fighter.clashfighter at its root. Keep the SDK, executable, editable sources and report outside that archive. The Windows game reads unpacked two-digit slots under fighters beside the executable. It never extracts ZIPs, evaluates community code or reads paths from the package. A locally installed mod is not a mod.io submission. No mod.io account or network access is required.

## CLASHF01 byte layout

Exactly 5,308,672 bytes. All multibyte values are unsigned little-endian. All strings are ASCII with zero padding through the end of their field.

| Byte range inclusive | Meaning |
|---|---|
| 0–7 | CLASHF01, shared fighter format |
| 8–39 | Stable creator-defined fighter ID |
| 40–55 | Display name |
| 56–87 | Author |
| 88–91 | Positive release integer |
| 92–94 | RGB accent |
| 95–103 | Nine one-byte tuning percentages in Relay JSON order |
| 104–120 | Seventeen one-byte attack percentages in Relay JSON order |
| 121–222 | 17 clips × 6 pose indices in Relay JSON order |
| 223 | Kit selector, 0 wind-v1, 1 brawler-v1, 2 sword-v1, 3 shooter-v1. Reject other values. |
| 224–251 | Reserved zeros |
| 252–255 | Standard CRC-32 of bytes 0–251 concatenated with bytes 256 onward |
| 256–end | 1152 × 1152 row-major straight RGBA8, top left first |

The compiler uses named fields regardless of JSON key order. Header version 1 means all consumers must agree on the layout. Assign a new magic for incompatible changes. IDs 36–47 are transient runtime indices. Never store those as a network identity. The report records the complete package SHA-256. CRC detects damage only.

## Proposed mod.io integration, not connected yet

1. Register the game and a private test environment. Confirm ownership, API credentials, target platforms and required agreements. Do not put credentials in creator packages. Review [console SDK access](https://docs.mod.io/platforms/console-sdks/).
2. For Windows, connect a platform adapter using the official C++ SDK and a small native bridge. Keep the browser, controller navigation and loadout state in Blood. Keep the existing local path for offline use.
3. Give each fighter a mod profile with its author, original artwork, description, supported kit, game version and rights confirmation. Submit the single-member ZIP through the [modfile workflow](https://docs.mod.io/restapi/docs/add-modfile). Use mod.io mod ID plus file ID and package digest as the canonical release record. Never trust the package author field for ownership.
4. Require curation for public submissions. Review imagery, display strings, ownership, gameplay and the package check report. Apply [platform-specific content approval](https://docs.mod.io/moderation/manual-curation), reporting, blocking, parental restrictions, takedowns and offline fallback per platform.
5. Resolve subscriptions to platform-managed storage. Accept exactly the expected regular file and no links, executable payloads, ambiguous paths or extra members. Bound archive expansion before extraction. Check length, format, bounds, checksum and approved digest before activating. Preserve the previous version until the replacement passes. Reject duplicate IDs. Keep a startup bypass.
6. Select up to 12 active packs. Pin versions throughout each match. A future network session must require matching game build, kit revision and package digests. Do not auto-install content from other players. Disable unapproved packs for ranked play.
7. Verify Xbox access with Microsoft and mod.io. Follow the private SDK, authentication, storage, user permissions, moderation and certification requirements before enabling console distribution. Test on approved hardware. The current Windows adapter does not establish console compliance.
