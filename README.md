# Clash Blood Character SDK

Create a playable Clash Blood fighter from a transparent sprite sheet and a JSON file. Start with **Relay**, a working example with 36 poses, 17 animation clips and 26 gameplay settings.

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
| Drawing by hand | [Split Relay into named 192 × 192 pose guides](GUIDE.md#make-your-first-fighter) |
| Using an AI assistant | [Copy the prompt and give the assistant this SDK](AI-BRIEF.md) |
| Already have 36 poses | [Check the art contract](GUIDE.md#art-contract) and run prepare |
| Ready for a game PR | [Export editable sources and a PR draft](CONTRIBUTING.md) |

~~~sh
node clash.mjs new Draft
~~~

Edit [the example configuration](Relay/fighter.json) **in your Draft copy**. Replace the ID, public author credit, display name, colors and tuning. Draw a transparent 6 × 6 sheet called source.png in the [pose order](GUIDE.md#art-contract). Then run the following commands.

~~~sh
node clash.mjs prepare Draft/fighter.json source.png Ready01
node clash.mjs check Ready01
node clash.mjs release Ready01 Output
node clash.mjs submit Ready01 Submission
~~~

Use fresh destination folders for prepare and submit. If you already have a registered 1152 × 1152 sheet, replace Draft/poses.png and use Draft directly instead of Ready01. Release and submit apply extra checks for starter artwork and animation variety. Review the poses visually and test gameplay before sharing.

<details>
<summary>View the 36-pose Relay template</summary>

![Relay's six rows of idle, running, aerial, attack and special poses](Relay/poses.png)

</details>

## What v1 supports

The game runs the **wind-v1** combat kit in native Blood. You can customize the fighter's appearance, mapped poses, movement, recovery, projectile speed and attack damage. The engine owns collision shapes, timing and special-move behavior. Custom scripts and new combat kits are outside v1.

For local play, install a validated package into one of 12 community slots. Open Fighter Select and choose **Community** or press **R**. See [installation and removal](GUIDE.md#play-and-remove). [Distribution notes](DISTRIBUTION.md) explain the file format and plans for mod.io. This SDK does not upload files or provide console support.

## Contributing and licensing

Run `node test.mjs` to exercise validation, pose packing, ZIP export, installation and the PR workflow. See [Contributing](CONTRIBUTING.md) for SDK changes and game submissions.

The tools, docs and example configuration use the [MIT license](LICENSE). [Relay artwork terms](ARTWORK.md) allow its use as a Clash character creation template. [PNGjs](vendor/pngjs/LICENSE) retains its own license.
