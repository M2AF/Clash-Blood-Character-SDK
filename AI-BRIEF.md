# Clash fighter • one-request brief

Copy the block below into an agent with access to this SDK. Attach your reference art if you have it. The agent can use different tools at each step. No vendor-specific skills, paid API, game source or Blood compiler required.

~~~text
Build a complete original Clash Character SDK v1 fighter from my concept.

Concept: [appearance, signature detail, fighting personality]
Fighting style: [wind / brawler / sword / shooter / choose from concept]
Display name: [up to 12 characters]
Unique ID: [studio.fighter]
Author: [creator credit]
Optional reference: [my own artwork]
Optional trusted game directory: [folder containing Clash.exe]

Work in a fresh writable folder inside the supplied SDK. Read README.md and KITS.md. Follow the requested style or choose the closest match and briefly explain why. Follow this workflow autonomously, including repair and revalidation. Ask about missing rights or identity information if needed. Do not alter the SDK, starters, game or validator. Never install or publish.

1. Confirm you can view images, generate original transparent sprites or use my supplied poses, write local files, and run Node.js 20+. Run node test.mjs. If tools are missing, tell me what is unavailable, produce useful drafts, and mark any unrun steps unverified.
2. Run node clash.mjs kits and select wind, brawler, sword or shooter for the requested gameplay. Run node clash.mjs new Draft STYLE with that option. Inspect Draft/poses.png and its clip lists. Adapt rows 4–6 below to the selected kit, including equipment, reach and release poses. Edit Draft/fighter.json. Replace name, ID, author and accent. Preserve every key, format 1, the selected kit, and the initial clip order. Use integer percentages 90–110 for tuning and 80–120 for damage. Balance strengths with weaknesses. Explain unsupported ideas. Do not invent scripts, mechanics, hitboxes, timings, extra files, or sound triggers.
3. Create a consistent reference design. If an approved design exists use it. Use the pose brief below for transparent source art. Keep the same character proportions, equipment, colors, screen-right facing, camera and light in every cell. Compare every pose against the reference. Inspect the actual image, including transparency. One concept picture or repeated idle art is not a finished fighter.
4. Save source.png, then run node clash.mjs prepare Draft/fighter.json source.png Ready01. This automatically registers the frames and writes a NEW directory. Do not run release on Draft. It still contains the example artwork. If using finished correctly registered 192px tiles, run node clash.mjs join Raw Ready01/poses.png after copying Draft/fighter.json to a fresh Ready01.
5. Run node clash.mjs check Ready01. Inspect Ready01/poses.png at full size on a contrasting background. Check action order, readable silhouettes, left/right consistency, hand and foot placement, empty gaps, weapon clipping, and idle/run transitions. Compare attacks to the matching poses in the selected starter. Fix failed or visually incorrect poses and prepare again to a fresh directory, e.g. Ready02. Keep scale consistent. Do not bypass checks or pad the sheet with duplicates.
6. If I supplied a trusted compatible game folder, run node clash.mjs playtest Ready01 GAME_DIR using the latest valid folder. Verify both facings, running, landing, attacks, charged specials, recovery, hitboxes and visual registration where possible. Distinguish observing gameplay from merely launching the game.
7. Run node clash.mjs release Ready01 Output with the actual finished directory. Inspect the exported file using node clash.mjs inspect Output/ID-v1.clashfighter with the actual ID and version. If a check fails, repair the source and repeat. Return editable JSON and PNG, a visual preview, .clashfighter, ZIP, report with SHA-256, tests performed and any remaining limitations. Never claim guaranteed compatibility or visual quality.
8. If I want a game submission, read CONTRIBUTING.md, run node clash.mjs submit Ready01 Submission, then node clash.mjs review Submission/community/fighters/ID with my actual ID. Return the two editable sources and the separate PR.md draft. Leave pending items unchecked. Do not open a pull request or publish anything.

Pose brief for the image tool:
Draw one original fighter in an exact six-column by six-row square transparent RGBA PNG, preferably 3072 x 3072. Each invisible cell contains ONE complete pose at consistent character scale with clear transparent gutters on every edge. Use a 3/4 view facing screen right. Strong silhouettes and readable hands and feet. No backgrounds, labels, guides, floor, shadows, text, speed lines, projectiles or detached effects. Keep accents and equipment attached. No cropping. Use six distinct poses per row, in this exact left-to-right order.
Row 1: idle, inhale, ready, duck, shielding, crouch.
Row 2: six successive sprint frames, alternating legs and opposite arms, ending ready to loop.
Row 3: tucked jump, rising leap, falling, dive forward, ledge hang, recoil from hit.
Choose exactly one set of rows 4–6 below. Each row lists six cells in order. Keep the base character and equipment consistent across all 36 poses.

WIND / Relay
4. Jab prep, quick strike, recover, heavy prep, forward smash, follow-through.
5. Lift prep, upward hit, raised knee, flying kick, low sweep, plunge.
6. Gather wind, cast gust, reflector stance, celebrate, dive forward, flap upward.

BRAWLER / Rally
4. Guarded windup, straight jab, retract, load rear fist, heavy cross, follow-through.
5. Coil low, uppercut, raised knee, flying kick, foot sweep, downward punch.
6. Draw fist back, charged straight, two-handed slam, celebrate, pounce, rising uppercut.

SWORD / Argent
4. Ready blade, quick cut, retract, backswing, extended slash, follow-through.
5. Lower sword, overhead cut, aerial windup, airborne slash, low sweep, blade plunge.
6. Draw blade back, extended thrust, parry guard, salute, sliding slash, rising cut.

SHOOTER / Orbit
4. Brace, close strike, retract, wind up, weapon bash, follow-through.
5. Crouch, upward strike, knee raised, flying kick, low sweep, plunge.
6. Charge weapon, fire forward, lob upward, celebrate, recoil backward, jet lift.

Cross-check the special clips gust, dive, rise and reflect against neutral, side, up and down respectively. Cell 32 belongs to reflect, 34 to dive and 35 to rise in the new starters. Keep the attack readable at contact. Verify the equipped hand and the weapon tip stay inside the cell. Report the kit ID, the four special moves and any animation issues with the result.
~~~

## If the image generator struggles with grids

Run `node clash.mjs split Draft/poses.png Guides` to see exact filenames and action order. Create a separate empty folder called Raw. Produce all 36 images using those names, such as `00-idle.png` and `35-rise.png`. Use equal square canvases of 512 or 1024 pixels and a locked design reference. Run `node clash.mjs prepare Draft/fighter.json Raw Ready02`. Repair individual files in Raw and use a fresh output folder on each attempt. Never copy the guide images into Raw as filler.

`release` is a creator quality check. It catches exact matches to any starter and its normally prepared sheet, checks starter identity, counts distinct mapped images and checks clip variety. It cannot recognize a redraw of the wrong pose, an imperceptible edit, a swapped row or an unbalanced moveset.
