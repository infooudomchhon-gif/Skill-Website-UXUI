# cudev-uxui-website

A skill for AI coding agents (Claude Code, Codex, Gemini CLI and others that read `SKILL.md`). The agent talks with the client first, asks how many pages they want, lets them choose from 41 section styles shown with a sample restaurant, café, clinic, hotel, gym, service or shop, and builds a responsive, animated website in plain HTML, CSS and JavaScript.

**See the styles first:** open `assets/preview.html` in a browser. It works offline.

## Install

With one command, from the folder that holds `cudev-uxui-website.zip`. Claude Code is shown; for another agent use its folder from the table.

Windows (PowerShell):

```powershell
Expand-Archive .\cudev-uxui-website.zip "$HOME\.claude\skills" -Force
```

macOS or Linux:

```bash
mkdir -p ~/.claude/skills && unzip -o cudev-uxui-website.zip -d ~/.claude/skills
```

From GitHub:

```bash
git clone https://github.com/infooudomchhon-gif/Skill-Website-UXUI.git ~/.claude/skills/cudev-uxui-website
```

Or by hand: unzip, and put the whole `cudev-uxui-website` folder in the skills folder of your agent:

| Agent | Folder |
|---|---|
| Claude Code | `~/.claude/skills/` |
| Codex | `~/.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/` |
| One project only | `.claude/skills/` or `.agents/skills/` in the project |

On Windows `~` is `C:\Users\<your name>`. In the Claude app, add the zip itself under Settings, in the skills section. Start a new session afterwards.

Then say, for example: *"Make a website for my coffee shop"*. The agent asks a few short questions before it builds.

## Needs

- Node 18 or newer for `scripts/make-site.mjs`; Node 22 and Chrome or Edge for `scripts/check.mjs`. Nothing to install with npm.
- The scripts read and write only on your computer. Read them before you run them, as with any skill you receive.

## Good to know

- The sample businesses, their people, prices and history are invented. Replace all of it before a site goes online; the build lists what is still sample.
- Checked in Chrome from 320 to 1920 px. Try your finished site on a real phone too.
- The Khmer text was not checked by a professional editor.
- There is no payment. Orders and messages go to Telegram or to your own form address.

## Changing it

Read `references/edit.md`: where every style lives, and how to change one, add one or add another sample business. Afterwards:

```
node scripts/test.mjs             # every business in every set, a few seconds
node scripts/test.mjs --browser   # the same, and one site per business opened in Chrome at eight screen sizes
node scripts/build-preview.mjs    # makes assets/preview.html again
```

## Licences and credits

This skill is under the MIT licence, see `LICENSE`. Parts made by others keep their own licence:

- Fonts: SIL Open Font License, with a licence file in each font folder.
- Drawings (`draw:…`): made for this skill, MIT like the rest.
- three.js and the animated icons: MIT, licences in `assets/starter/vendor/`.
- Restaurant and food background photos: CC0, rawpixel.com 5963866 and 448070.
- Café, hotel and clinic photos: CC0, every source is listed in `assets/styles/sample/SOURCES.md`.
- Dish photos: made with AI, small (474 × 262), for the sample only.
- Screens on the tablet and phones: a restaurant POS running on demo data.
