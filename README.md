<div align="center">

<img src="docs/screenshots/mascot.gif" alt="The Lovely mascot, a cupid kitten asleep on a heart cushion" width="212">

# cupid player

**A cozy pixel-art music player for Windows.**
Paste a public Spotify link and the songs land in your library, ready to play offline.

[![Download](https://img.shields.io/github/v/release/swogvex/cupid-player?label=download&style=for-the-badge&color=e8609a)](https://github.com/swogvex/cupid-player/releases/latest)
[![Windows 10/11](https://img.shields.io/badge/Windows-10%20%7C%2011-6c5ce0?style=for-the-badge)](#install)
[![License: MIT](https://img.shields.io/badge/license-MIT-4dbe8c?style=for-the-badge)](LICENSE)

<img src="docs/screenshots/hero.png" alt="cupid player, Lovely theme" width="760">

</div>

## ✨ Features

| | |
|---|---|
| 🔗 **Import** | Public Spotify tracks and playlists. Songs that can't be matched are marked and can be retried. |
| 🎧 **Player** | Queue, shuffle, repeat, volume, media keys and a tiny **mini mode**. |
| 📚 **Library** | Instant search, playlists of your own, tag and cover editing, folder import. |
| 🎤 **Lyrics** | Synced, karaoke style, from [LRCLIB](https://lrclib.net). Click a line to jump to it. |
| 📊 **Stats & Wrapped** | Minutes really listened, your top artist and song, and a yearly Wrapped told in slides. |
| 🎨 **10 themes** | Hand-made pixel art and an animated mascot in each one. |
| 🪶 **Light** | Built with Tauri: low memory, almost no CPU while playing. |
| 🌍 **Español / English** | Signed automatic updates, close to the tray. |

## 🎨 Themes

<img src="docs/screenshots/themes.png" alt="The ten themes: Lovely, Midnight, Lavender, Mint, Classic, Abyss, Dragon, Oni, Axolotl and Terminal">

**Lovely** · **Midnight** · **Lavender** · **Mint** · **Classic** · **Abyss** · **Dragon** · **Oni** · **Axolotl** · **Terminal**

## 📸 Screenshots

| Lyrics | Wrapped |
|---|---|
| <img src="docs/screenshots/lyrics.png" alt="Synced lyrics"> | <img src="docs/screenshots/wrapped.png" alt="Yearly Wrapped"> |
| **Stats** | **Settings** |
| <img src="docs/screenshots/stats.png" alt="Monthly stats"> | <img src="docs/screenshots/settings.png" alt="Settings"> |

<img src="docs/screenshots/mini.png" alt="Mini mode in five themes">

<sub>Songs, artists and lyrics in the screenshots are made up.</sub>

## 📥 Install

1. Download the `-setup.exe` from the [latest release](https://github.com/swogvex/cupid-player/releases/latest).
2. Run it. It installs for your user only, **no administrator rights needed**.
3. Open **cupid player** from the Start menu and paste a Spotify link in **Add music**.

Already installed? The app finds new versions by itself and asks before updating (also in **Settings → About**).

<details>
<summary><b>"Windows protected your PC"?</b></summary>

The installer isn't code-signed (certificates cost money and this is a free hobby project), so SmartScreen warns about any new unsigned app. Click **More info → Run anyway**.

To check the download, compare its SHA-256 with the one on the release page:

```powershell
Get-FileHash .\cupid-player_*_x64-setup.exe -Algorithm SHA256
```
</details>

## ⌨️ Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / pause |
| `←` `→` | Seek ±5 s |
| `Ctrl` + `↑` `↓` | Volume |
| `Esc` | Close the queue or a dialog |

## ❓ FAQ

<details>
<summary><b>Where is my music saved?</b></summary>

In `Music\CupidPlayer\`: `Singles\` for songs and `Playlists\<name>\` for playlists. You can open it from **Settings**. Uninstalling never deletes your music.
</details>

<details>
<summary><b>Why only 100 songs of my playlist?</b></summary>

Spotify's public page shows about 100 tracks. Longer playlists are imported up to that limit and the app tells you.
</details>

<details>
<summary><b>Downloads stopped working</b></summary>

YouTube probably changed something. A new version of cupid player brings an updated yt-dlp.
</details>

<details>
<summary><b>What about my privacy?</b></summary>

Everything stays on your computer. The app only talks to Spotify's public page, YouTube, LRCLIB and GitHub (updates), with no telemetry. Details in [`SECURITY.md`](SECURITY.md).
</details>

## 🛠️ Build from source

Needs Node.js 24, [pnpm](https://pnpm.io), Rust (MSVC) and the Visual Studio C++ build tools.

```powershell
git clone https://github.com/swogvex/cupid-player.git
cd cupid-player
pnpm install --frozen-lockfile
pnpm sidecars:fetch    # yt-dlp and FFmpeg, verified by SHA-256
pnpm art:build         # draws every sprite from code
pnpm tauri dev
```

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `cargo clippy` / `cargo test` in `src-tauri`.

<p>
<img src="https://img.shields.io/badge/Tauri-2-24c8db?logo=tauri&logoColor=white" alt="Tauri 2">
<img src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black" alt="React 19">
<img src="https://img.shields.io/badge/Rust-stable-b7410e?logo=rust&logoColor=white" alt="Rust">
<img src="https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
</p>

## 📄 License

[MIT](LICENSE). The installer also ships [yt-dlp](https://github.com/yt-dlp/yt-dlp) and [FFmpeg](https://ffmpeg.org) (GPL) and two open fonts (OFL); see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md). Accessibility notes are in [`ACCESSIBILITY.md`](ACCESSIBILITY.md).

Not affiliated with Spotify or YouTube.

<div align="center">

💗 If you like it, you can [buy me a coffee](https://ko-fi.com/swogvex).

</div>
