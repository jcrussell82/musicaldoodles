# Musical Doodles

**Make music the way you doodle.**

A browser-based musical drawing canvas designed by Joshua Russell with AI-assisted prototyping and development. This package is the latest working Soundscape studio rebranded as Musical Doodles. It is ready for local development and static hosting.

## Quick start

1. Extract the ZIP into a folder named musical-doodles.
2. Open the folder in VS Code or Claude Code.
3. In its terminal, start a static web server:

   ```sh
   python3 -m http.server 8000
   ```

   On Windows, try `py -m http.server 8000` or `python -m http.server 8000`.

4. Open http://localhost:8000 in a current browser and start drawing. Click or tap to enable audio.
5. Claude Code will read CLAUDE.md when opened in the project folder. For a normal Claude chat, upload the extracted source files and CLAUDE.md, or paste the first-session prompt from HANDOFF.md.

No dependency installation, framework, API key, build step or backend is needed. Node is needed only for running the regression tests.

## Project contents

- index.html — application interface
- style.css — neon aesthetic and responsive layout
- app.js — editing, sequencing, instruments, audio effects, storage, sharing and WAV export
- tests/canvas.test.cjs — simulated regression tests
- CLAUDE.md — product direction, constraints, interaction contract and QA plan
- HANDOFF.md — copy/paste starting prompt for Claude
- favicon.svg, favicon.ico, apple-touch-icon.png — browser tab and home screen icons
- social-preview.png — image shown when the site link is shared
- .nojekyll — static hosting marker
- .gitignore — keeps CLAUDE.md and HANDOFF.md out of the public repository

## Run tests

```sh
node --check app.js
node tests/canvas.test.cjs
```

The tests use Node's built-in modules. They do not require npm install. They simulate interactions; test audio, browser behavior and mobile gestures directly in the browser as well.

## Controls

- Draw: tap empty space to add a note, tap an existing note to remove it, drag it to move it, drag empty space to draw a phrase.
- Erase: drag across notes to remove them. Pan: move the canvas without changing notes.
- Undo: revert your last edit. Clear: remove all canvas notes; Undo restores them.
- Restart: begin playback from the beginning. Play/Pause: control playback.
- Settings: seven instruments, five scales, tempo, reverb, sustain, guides, resonance, circular view, multi-playhead mode and idle control timeout.
- Left/Right: add measures to the canvas. Zoom, Fit and timeline navigation expand the workspace. Clips lets you copy and repeat a range of bars.
- Library: save, open, delete or import compositions. Share: copy a link, download an editable project, or export a stereo WAV.

## Instruments

| Instrument | Fixed color |
|---|---|
| Electric piano | #42CEFF |
| Acoustic piano | #F8E8BE |
| Acoustic guitar | #FF805E |
| Harp | #FFBF49 |
| Glass bells | #A58AFF |
| Analog synth | #F66CBA |
| Sub bass | #57E4CD |

All voices are synthesized with Web Audio. No audio samples or recorded music are included.

## Launching on GitHub Pages

Nothing below has been done yet. Creating the public repository, publishing and changing DNS each need Joshua's go-ahead.

### Before you start

- **The repository must be public on GitHub Free.** Pages from a private repository needs a paid plan such as GitHub Pro. The published site is public either way. Recommended: use a public repository, since the browser receives all of the app's code anyway.
- **Keep CLAUDE.md and HANDOFF.md out of the repository.** Pages publishes everything in the chosen folder, and a public repository shows every file and its history. `.gitignore` already excludes both files for Git and GitHub Desktop, but it does not affect files dragged into GitHub's website. Your local copies stay where they are.
- **Save real work only at https://musicaldoodles.com.** Browser storage belongs to one exact address, so drafts, library items and clips saved at `YOUR-USERNAME.github.io` (or at the `http://` version) do not carry over. Use the github.io address only for a quick test. If you make something there worth keeping, use Share > Download editable project before step 4, then Library > Import file on the final site. Library items and clips are separate: export each composition you want, and recreate any clips.

### Steps

1. **Create the repository.** On GitHub, create a public repository named `musical-doodles` without a README. Choose "uploading an existing file" and drag in everything from this folder except CLAUDE.md and HANDOFF.md. Commit to `main`, and check that `index.html` is at the top level and neither excluded file is listed.
2. **Turn on Pages.** In the repository, open Settings > Pages. Under "Build and deployment", set Source to "Deploy from a branch", choose `main` and `/ (root)`, then Save. When GitHub shows the site address, open it and test drawing, sound and sharing.
3. **Verify the domain (recommended).** In your account's Settings > Pages (not the repository's), choose "Add a domain", enter `musicaldoodles.com`, and add the TXT record GitHub shows at your DNS provider. Keep that record permanently. It stops other GitHub users from claiming the domain.
4. **Add the domain in GitHub before pointing DNS at it.** In the repository's Settings > Pages, enter `musicaldoodles.com` under "Custom domain" and Save. GitHub adds a `CNAME` file to the repository; do not delete it in later uploads.
5. **Now change DNS.** At your DNS provider, note the current records, then remove any existing website records for `@` and `www` (A, AAAA, ALIAS, ANAME or CNAME). Leave email records (MX and TXT) alone, and do not use a wildcard `*` record. Add:

   | Type | Name | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | YOUR-USERNAME.github.io |

   The `www` value has no repository name. DNS changes can take up to 24 hours.
6. **Turn on HTTPS.** When the DNS check passes, tick "Enforce HTTPS" in the repository's Settings > Pages. The option can take up to 24 hours to appear. If it stays stuck, remove the custom domain there, enter it again and Save.
7. **Check the launch.** Open https://musicaldoodles.com and https://www.musicaldoodles.com, on a computer and a phone. Send the link to yourself in a messaging app to see the preview image, which only works once the domain is live. Share the site after this step.

If you ever turn Pages off, remove these DNS records too.

GitHub's instructions (record values come from a November 2026 copy of its docs; confirm them on launch day): [publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), [domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages), [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

## Storage and migration

The browser uses localStorage for the draft, library and reusable clips. Storage is local to the site's origin and browser profile. Compositions from the former hosted studio will not automatically appear on the new domain. Export each editable project from the older studio's Share panel and import it using Library > Import file in Musical Doodles. The old JSON format and legacy storage keys are intentionally preserved. Share links encode a composition in the URL fragment, and project downloads remain editable. No account, cloud synchronization or analytics are included.

## Source and verification

Baseline: Soundscape hosted Site version 5, source commit 96f76e3838f1256745a249ed327a1c501bbfea99 (the last deployed version, confirmed against Site version history on December 30, 2026).

This independent handoff changes the visible product name, page metadata, share wording and default download filenames. It leaves the musical engine, layout, feature set, storage keys, file schema and regression tests intact. No change has been made to the existing hosted Soundscape Site. No GitHub repo or custom domain has been created by this handoff.

The existing regression checks pass; audio quality and actual desktop/mobile browser behavior have not been independently retested.

