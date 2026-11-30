# Accessibility

cupid player should be pleasant to use for as many people as possible. This page says what already works and how to tell us what doesn't.

## What works today

| | |
|---|---|
| **Keyboard** | Every button, list and slider is reachable with `Tab`. `Space` plays or pauses, `←` / `→` seek 5 s, `Ctrl` + `↑` / `↓` change the volume, `Esc` closes the queue and dialogs, `Enter` plays the focused song, the menu key opens its actions. |
| **Visible focus** | The focused control always shows a ring in the theme's accent colour. |
| **Screen readers** | Icon-only buttons have names (also shown as tooltips), toggles report whether they are on, sliders report their value, and status messages are announced. |
| **Reduced motion** | With *Show animations* turned off in Windows, the mascots, sparkles, transitions and the automatic Wrapped slides stop. |
| **Contrast** | Each theme keeps text dark on light (or light on dark) and never puts text over busy art. |
| **Languages** | Spanish and English. |

## Known limits

- Some decorative art carries meaning only visually (for example the equaliser on the playing song); the same information is also given as text or state.
- The app has not been audited against WCAG or EN 301 549.

## Report a barrier

Open an issue at https://github.com/swogvex/cupid-player/issues and tell us what you tried, what happened, your Windows version and any assistive technology you use. If the problem is also a security issue, follow [`SECURITY.md`](SECURITY.md) instead.
