# Contributing to Clash Blood

## Adding a character to the game

**The official game repository is not open for character PRs yet.** Prepare your submission now and keep it locally. This SDK repository accepts tooling, template and documentation changes. Submitting a fighter here will not add it to the game.

The following is the proposed layout for the game repository. Check the game's own contribution guide when it opens. No game URL or submission deadline has been announced here.

### 1. Prepare a clean submission

Run these commands from the SDK directory. Replace Ready01 with your finished fighter directory. Supply a fresh output directory.

~~~sh
node clash.mjs check Ready01
node clash.mjs submit Ready01 Submission
~~~

Submit runs the stricter creator checks, strips unrelated PNG metadata, writes the two source files, and verifies they rebuild into the same package. The generated PR description includes the package SHA-256. For example, a fighter with ID studio.jet produces this layout.

~~~text
Submission/
  community/fighters/studio.jet/
    fighter.json
    poses.png
  PR.md
~~~

Review both files before sharing. Ensure the author field is a public credit you want to appear online. Use your own original artwork or material you have permission to contribute. List collaborators, source permissions and AI assistance. Keep a stable ID and increase the version for an update.

### 2. Verify gameplay

Use a compatible build from a trusted source. Replace the example game directory with the folder containing Clash.exe. If a game build is unavailable, mark gameplay checks as pending.

~~~powershell
node clash.mjs review Submission/community/fighters/studio.jet
node clash.mjs playtest Submission/community/fighters/studio.jet 'C:\Games\Clash\dist\ClashNative'
~~~

Check the [acceptance checklist](GUIDE.md#acceptance-checklist). Capture a screenshot or short video showing your fighter in action. Edit PR.md with your credits, match results, balance notes and known issues. Keep untested items unchecked.

### 3. When game submissions open

1. Fork the **official Clash Blood game repository** and clone your fork. Create a branch with `git switch -c fighter/studio.jet`.
2. Copy only the generated `community/fighters/studio.jet/` directory to the same location in the game checkout. For an update, confirm that you intend to replace that fighter. Keep PR.md outside the game checkout.
3. Run the commands below from your game checkout, replacing the example ID. Check the staged paths before committing.

~~~sh
git add -- community/fighters/studio.jet/fighter.json community/fighters/studio.jet/poses.png
git diff --cached --stat
git commit -m "Add Jet as a community fighter"
git push -u origin fighter/studio.jet
~~~

4. Open a pull request from your branch to the game repository's designated branch. Paste the edited PR.md into the description. Attach your gameplay evidence. Submit one fighter per PR unless the game maintainers request otherwise.

Leave out compiled packages, archives, editor projects, SDK scripts and game binaries. The PR is a request for review. Merging the source requires a separate game build step to ship it as a fighter.

## Reviewing a game PR

Use a separate trusted SDK checkout pinned to a reviewed version. Run `node clash.mjs review PATH_TO_FIGHTER` and `node clash.mjs pack PATH_TO_FIGHTER OUTPUT`. Compare the rebuilt hash with the PR, check for duplicate IDs and version regressions, and playtest. Review artwork permissions and balance manually.

The review command checks the fighter folder, not the entire Git diff. The game repository should also enforce the two-file allowlist, reject links and unexpected changes anywhere in the PR, and avoid running contributor scripts. Rebuild approved content from source. Decide which fighters ship and how to map them to active slots. The v1 local runtime has 12 community slots. A permanent built-in roster addition needs game-side integration.

## Improving this SDK

Fork this repository, create a branch and run `node test.mjs`. Include a regression test for changes to validation or export. Keep the CLASHF01 layout stable and coordinate incompatible format changes with the game maintainers. Open an SDK PR with the tests you ran and any limitations.
