# Clash Blood Character SDK

Create a playable Clash Blood fighter from a transparent sprite sheet and a JSON file.

Each starter includes a transparent 36-pose sheet, 17 animation clips and 26 tuning values. Choose the combat behavior first, then draw your character over a copy of the matching guide.

| Style | Sprite sheet | Combat | Create a working copy |
| --- | --- | --- | --- |
| Wind | [Relay](Relay/poses.png) | Air mobility, gusts and reflection | `node clash.mjs new Draft wind` |
| Brawler | [Rally](Brawler/poses.png) | Fast punches, pounce and armored slam | `node clash.mjs new Draft brawler` |
| Sword | [Argent](Sword/poses.png) | Long reach, sliding slash and projectile parry | `node clash.mjs new Draft sword` |
| Shooter | [Orbit](Shooter/poses.png) | Charged shots, recoil and bouncing lob | `node clash.mjs new Draft shooter` |

Run one command per fresh folder. Use `node clash.mjs kits` to list installed styles. Older Wind fighters still work. The other three styles need a version of Clash with **Fighting Style** in Character Builder.

[Compare moves, air jumps and pose assignments](KITS.md)

![Relay in a native Clash Blood practice match](Relay-Practice.png)

[Download the SDK](https://github.com/M2AF/Clash-Blood-Character-SDK/archive/refs/heads/main.zip) · [Artist guide](GUIDE.md) · [AI creation brief](AI-BRIEF.md) · [Prepare a character PR](CONTRIBUTING.md)

**Game submissions are not open yet.** You can build and check a character now. When the official Clash Blood repository opens, submit your character there. This repository hosts the SDK.

## Try it in two minutes

Install [Node.js](https://nodejs.org/) 20 or newer. Download and extract the SDK, then open a terminal in the folder containing `clash.mjs`. The PNG library is bundled, so there is no dependency installation step. You can build and validate offline without a Blood compiler or a copy of the game.

~~~sh
node clash.mjs check Relay
node clash.mjs pack Relay
node clash.mjs inspect build/clash.relay-v1.clashfighter
~~~

The build folder now contains a playable package, a ZIP for sharing and a report with pose bounds and SHA-256. To see Relay in Practice, use a compatible Windows build of Clash Blood. The game is distributed separately.

~~~powershell
node clash.mjs playtest Relay 'C:\Games\Clash\dist\ClashNative'
~~~

Replace the example path with the directory containing Clash.exe. Playtest uses a temporary package and leaves your installed roster alone.

## Make your own fighter

| Starting point | Next step |
| --- | --- |
| Drawing by hand | [Split your chosen starter into named 192 × 192 pose guides](GUIDE.md#make-your-first-fighter) |
| Using an AI assistant | [Copy the prompt and give the assistant this SDK](AI-BRIEF.md) |
| Already have 36 poses | [Check the art contract](GUIDE.md#art-contract) and run prepare |
| Ready for a game PR | [Export editable sources and a PR draft](CONTRIBUTING.md) |

~~~sh
node clash.mjs new Draft sword
node clash.mjs split Draft/poses.png Guides
~~~

This example uses Argent. Edit `Draft/fighter.json` and use the images in `Guides` for reference. Replace the ID, public author credit, display name, colors and tuning. Draw a transparent 6 × 6 sheet called source.png in the [pose order](GUIDE.md#art-contract). Then run the following commands.

~~~sh
node clash.mjs prepare Draft/fighter.json source.png Ready01
node clash.mjs check Ready01
node clash.mjs release Ready01 Output
node clash.mjs submit Ready01 Submission
~~~

Use fresh destination folders for prepare and submit. If you already have a registered 1152 × 1152 sheet, replace Draft/poses.png and use Draft directly instead of Ready01. Release and submit apply extra checks for starter artwork and animation variety. Review the poses visually and test gameplay before sharing.

<details>
<summary>View all four 36-pose templates</summary>

![Relay's six rows of idle, running, aerial, attack and special poses](Relay/poses.png)

![Rally — Brawler](Brawler/poses.png)

![Argent — Sword](Sword/poses.png)

![Orbit — Shooter](Shooter/poses.png)

</details>

## What v1 supports

The game runs all four kits in native Blood. You can customize artwork, pose mappings, movement and damage. Collision shapes, timing and special moves are defined by each kit.

For local play, install a validated package into one of 12 community slots. Open Fighter Select and choose **Community** or press **R**. See [installation and removal](GUIDE.md#play-and-remove). [Distribution notes](DISTRIBUTION.md) explain the file format and plans for mod.io. This SDK does not upload files or provide console support.

## Contributing and licensing

Run `node test.mjs` to exercise validation, pose packing, ZIP export, installation and the PR workflow. See [Contributing](CONTRIBUTING.md) for SDK changes and game submissions.

The tools, docs and example configuration use the [MIT license](LICENSE). [Artwork terms](ARTWORK.md) allow each starter’s use as a Clash character creation template. [PNGjs](vendor/pngjs/LICENSE) retains its own license.
