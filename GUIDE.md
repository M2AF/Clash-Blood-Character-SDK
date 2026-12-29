# Character creation guide

Build a fighter from a transparent sprite sheet and a JSON file. Relay, the starter courier, shows every required field. The native player handles gameplay, simulation and rendering. Creators need Node.js 20 or newer for the offline authoring commands. Players only need the updated Clash executable and its game assets. The PNG library is included under vendor with its license.

## Fast path for AI-assisted creation

Give an agent this SDK folder and the completed prompt in [AI-BRIEF.md](AI-BRIEF.md). The creator needs image viewing, transparent PNG generation or finished art, file access and Node.js 20+. No named agent skill is mandatory. A sprite-sheet workflow is useful for continuity, posing and registration. The SDK includes PNG processing. A compatible game install is needed for gameplay verification.

~~~powershell
node clash.mjs new Draft
# Edit Draft/fighter.json and create your own transparent 6 by 6 source.png.
node clash.mjs prepare Draft/fighter.json source.png Ready01
node clash.mjs check Ready01
node clash.mjs release Ready01 Output
~~~

Prepare accepts a square 8-bit RGBA atlas (up to 6144 px per side, 64 MiB) or a folder of 36 equal square PNGs (96–1024 px per side, filenames from split). It searches near regular gutters, applies a single shared scale and horizontal offset, and aligns each pose to the same baseline. Use a fresh output folder. For deliberately offset or pre-registered pixel art, use join to retain exact coordinates. Check the resulting sheet visually.

Release includes the pack checks and adds an opinionated creator review. Replace the starter identity and artwork. Map at least 30 distinct poses, at least four visually different run frames and at least two per other clip. The test compares pixel data, not artistic meaning. These additional checks do not change the game format or prevent the ordinary pack command from building Relay.

## Play Relay first

In a Clash installation, put the extracted SDK directory next to Play Clash.cmd. Double-click Playtest Relay.cmd, or use the commands below from inside Character-SDK. GAME is the trusted directory containing Clash.exe. Substitute its actual path when the SDK is elsewhere.

~~~powershell
$game = '..\dist\ClashNative'
node clash.mjs playtest Relay $game
~~~

This launches Practice with the temporary fighter in P1. The preview ignores installed packs and removes its temporary file on exit.

## Make your first fighter

Each starter includes a transparent 36-pose sheet, 17 animation clips and 26 tuning values. Choose the combat behavior first, then draw your character over a copy of the matching guide.

| Style | Sprite sheet | Combat | Create a working copy |
| --- | --- | --- | --- |
| Wind | [Relay](Relay/poses.png) | Air mobility, gusts and reflection | `node clash.mjs new Draft wind` |
| Brawler | [Rally](Brawler/poses.png) | Fast punches, pounce and armored slam | `node clash.mjs new Draft brawler` |
| Sword | [Argent](Sword/poses.png) | Long reach, sliding slash and projectile parry | `node clash.mjs new Draft sword` |
| Shooter | [Orbit](Shooter/poses.png) | Charged shots, recoil and bouncing lob | `node clash.mjs new Draft shooter` |

Run one command per fresh folder. Use `node clash.mjs kits` to list installed styles. Older Wind fighters still work. The other three styles need a version of Clash with **Fighting Style** in Character Builder.

[Compare moves, air jumps and pose assignments](KITS.md)

The example below uses a separate folder called MyFighter.

~~~powershell
node clash.mjs new MyFighter
node clash.mjs split MyFighter/poses.png Drawing
~~~

1. Edit MyFighter/fighter.json. Give the fighter a unique ID like studio.jet, your name as author, a short display name, and a color. Keep the keys and data types.
2. Edit the whole sheet in place or draw over the individual transparent files in Drawing. Keep the exact filenames. The numbered poses run from 00 to 35, left to right in six rows. If using individual PNGs, join them to a new path, then replace MyFighter/poses.png with the assembled image.

~~~powershell
node clash.mjs join Drawing assembled.png
~~~

3. Validate, playtest and package. A check failure names the failed field or pose. Resolve it before sharing.

~~~powershell
node clash.mjs check MyFighter
node clash.mjs playtest MyFighter $game
node clash.mjs pack MyFighter build
node clash.mjs inspect build/studio.jet-v1.clashfighter
node clash.mjs install build/studio.jet-v1.clashfighter $game 2
~~~

Use your ID and version in the filenames. Pack writes a .clashfighter file, a report with SHA-256 and pose bounds, and a ZIP with only fighter.clashfighter at its root. Keep source files for edits. Only install data you have permission to share and use. Never run scripts from community uploads.

## Play and remove

Restart Clash. Open Fighter Select, then choose COMMUNITY at the top with the pointer or press R. Pick a fighter and return to ORIGINAL ROSTER to choose a built-in opponent. The selections stay in place. With zero valid packs the original menu remains unchanged.

Players can manually place a package as fighters/01.clashfighter through fighters/12.clashfighter next to Clash.exe. Use a free two-digit slot. Install refuses duplicate IDs and occupied slots. For updates, close the game, keep a backup and move the previous file out of fighters first. Retain the same ID and increase version. To uninstall, move the file out and restart. For recovery, set CLASH_NO_MODS=1 in the launch environment. Invalid files are skipped. A checksum detects corruption, not authorship.

## Art contract

Use your selected starter’s poses.png as a registration guide. The sheet is 1152 × 1152, non-interlaced 8-bit RGBA PNG with 36 equal 192 × 192 cells. Local coordinates begin at the top left of each cell. Face right, stay near x=96 and draw soles around y=165 even for airborne poses. The game supplies world motion, facing, mirroring, glow and hit reactions. Leave the background empty. Omit scenery, labels, ground shadows and hit sparks. Keep the same body scale. Do not rescale each silhouette independently.

At alpha 96 and above, every pose must have at least 400 visible pixels, two clear pixels on each edge and its lowest pixel at y=159–171. Idle artwork must fit x=32–159, with the topmost visible pixel at y=45–90. Everything in a cell counts, including loose ornaments. The validator cannot judge whether a hand meets the opponent at the correct moment. Check in practice.

Adapt the last three rows using the [style-specific pose guide](KITS.md#draw-for-the-move). For example, cell 32 shows a parry for Sword and a lob for Shooter.

| Source indices | Pose order from left to right |
|---|---|
| 00–05 | Idle, inhale, ready, duck, shield, crouch |
| 06–11 | Six successive running poses |
| 12–17 | Tuck, leap, fall, dive, hanging, hit reaction |
| 18–23 | Jab preparation, jab, recovery, smash windup, strike, follow-through |
| 24–29 | High attack prep, high strike, aerial prep, forward air, sweep, plunge |
| 30–35 | Charge, neutral release, down special, victory, side special, up special |

## Gameplay contract

Format 1 supports [four combat kits](KITS.md) with different reach, timing, air jumps and specials. The 17 clips each map six engine frames to source pose numbers 0–35. A repeated index holds a pose. Changing the artwork or the mapping does not change hit windows. Move logic, attack timing, elements, projectiles, collision shapes, sound and special effects stay in the engine. Additional kits would require a new game release.

Each tuning value is an integer percentage from 90 to 110, each damage percentage from 80 to 120. A value of 100 is the kit default. Jump applies to full, short and air jumps. Air controls horizontal air speed. Recovery scales upward lift. Hover changes down-special physics. Jab includes its follow-up. Throws use the kit default. Neutral special controls the charged attack’s damage. See Relay/fighter.json for exact key names.

Format is 1. Use a 3–31 character lowercase ID starting with a letter, then letters, digits, dots or hyphens. Names use 1–12 ASCII letters, digits, spaces or hyphens. Author allows 1–31 of the same characters plus dots and underscores. Both start with a letter or digit. Version is an integer from 1 to 2147483647. Color is #RRGGBB. Extra keys are rejected.

## Acceptance checklist

- Run node test.mjs once after installing the SDK. Use check, pack and inspect for each release.
- Test both facings, all jumps, landing, crouching, shielding, ledge grabs, damage and victory.
- Check jab follow-up, tilts, smashes, all aerial directions, grab and throw, and four specials. In Practice use O for hitboxes and P for playback speed.
- Check a mirror match and a built-in opponent, including CPU control. Look for jitter, clipping and excessive damage. Structural validation alone cannot certify balance or platform compliance.
- See AI-BRIEF.md for a copyable creation brief and DISTRIBUTION.md for the package format and mod.io plan.
