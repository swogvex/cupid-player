# Security policy

## Supported versions

Only the [latest release](https://github.com/swogvex/cupid-player/releases/latest) gets security fixes. The app updates itself, so staying current is one click.

## Reporting a vulnerability

Please report it **privately**:

- GitHub: **Security → Report a vulnerability** on this repository, or
- e-mail: **Git.swogvex@gmail.com**

Don't open a public issue for it. Include what is affected, the steps to reproduce, the app version and your Windows version. Leave out personal data.

This is a hobby project maintained on a best-effort basis: reports are read as soon as possible, but there is no guaranteed response time. Please give a reasonable time for a fix before disclosing.

## How the app is protected

| Area | What cupid player does |
|------|------------------------|
| Interface | Runs in a WebView with a strict Content Security Policy: only its own scripts, styles, fonts and images, no remote code, no `eval`. |
| Permissions | The interface has a minimal set of Tauri permissions (window controls, events, its own settings). It cannot run programs, read arbitrary files or reach the internet. |
| Backend | All file, network and process work happens in Rust behind named commands that validate their input. |
| Links | Only public `open.spotify.com` track and playlist links are accepted, checked against an allowlist before any request. |
| Files | Downloads and covers are written only inside the music folder; names are sanitised and paths are checked to stay inside it. |
| Programs | yt-dlp and FFmpeg are pinned to exact versions and verified by SHA-256. They get arguments as a list, never through a shell. |
| Network | Only Spotify's public embed page, YouTube (through yt-dlp), cover images, LRCLIB for lyrics and GitHub for updates. No telemetry. |
| Updates | Signed with the project key; the app verifies the signature over HTTPS and never installs without asking. |
| Data | Library, settings and stats stay on your computer. Logs leave out links and listening data. |
| Dependencies | Lockfiles are committed, `cargo audit` and `pnpm audit` run before each release, and GitHub Actions are pinned by commit. |

## Out of scope

- Content on Spotify, YouTube or LRCLIB, and how those services work.
- Attacks that need someone who already controls your Windows account.
- The SmartScreen warning: the installer is not code-signed (see the README).
