# Choose a fighting style

In **Character Builder → New character**, pick a picture to start with that fighter’s art, clips and combat kit. In **Details**, changing the style keeps your current sheet, clips and tuning. Review the hits in practice after switching.

| Command option | Starter sheet | Air jumps | Neutral special (hold to charge) | Side | Up | Down |
|---|---|---:|---|---|---|---|
| wind | [Relay](Relay/poses.png) | 3 | Gust | Diving dash | Two flaps | Reflector |
| brawler | [Rally](Brawler/poses.png) | 2 | Straight punch | Pounce | Uppercut | Armored slam |
| sword | [Argent](Sword/poses.png) | 1 | Thrust | Sliding slash | Rising cut | Parry projectiles, then slash |
| shooter | [Orbit](Shooter/poses.png) | 2 | Beam shot | Fire and recoil backward | Jet jump | Bouncing lob |

```sh
node clash.mjs kits
node clash.mjs new Draft sword
node clash.mjs split Draft/poses.png Guides
node clash.mjs check Draft
```

Use a fresh directory per fighter. Replace the starter ID, name, author and artwork before release. To try another style on existing art, change only `kit` in fighter.json to `wind-v1`, `brawler-v1`, `sword-v1` or `shooter-v1`. Increment the fighter version for an update. Omitting the style starts with Relay. Existing Wind packs stay compatible. Other styles require the kit-aware game and SDK.

## Draw for the move

Each sheet has 36 cells in reading order. Keep the same scale and right-facing stance. Use 0–5 for idle and defense, 6–11 for running, 12–17 for airborne poses, ledge and hurt. Use the selected sheet and its clip lists as the guide for the remaining rows.

| Cells | Brawler | Sword | Shooter |
|---|---|---|---|
| 18–23 · light and heavy | Tight jab, big cross | Quick cut, extended blade swing | Close strike, heavy weapon swing |
| 24–29 · high, aerial and low | Uppercut, flying kick, sweep | Lift blade, air slash, low cut | High strike, air kick, sweep |
| 30–31 · charge and release | Draw fist back, punch | Coil, thrust | Aim, fire |
| 32 · down special | Slam | Guard with blade | Lob |
| 33–35 · victory, side and recovery | Celebrate, pounce, uppercut | Salute, slide, rising cut | Celebrate, recoil, jet lift |

The filename labels are shared. Adapt each action to your equipment. Keep the weapon attached and leave detached projectiles and effects to the game. A sword has more reach and slower attacks, a brawler needs to close distance, and a shooter trades weaker melee hits for ranged pressure.

The same 17 clips drive every kit. The special slots `gust`, `dive`, `rise` and `reflect` mean neutral, side, up and down respectively. The older `downSpecial` clip is used for low attacks. The nine tuning keys are shared. `gustSpeed` scales shot speed or forward strike speed, `dashSpeed` scales side movement, `recovery` scales lift and `hover` adjusts down-special physics including lob gravity. Damage multipliers apply when the move deals damage. Native Blood controls timing, hitboxes and projectile behavior. Packs contain data and pixels only.
