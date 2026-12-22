# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Static terminal-emulator portfolio (Hatomagi). Two modes: a CLI terminal and a GUI profile card. No build step, no package manager — plain HTML/CSS/JS.

## Commands

```bash
python -m http.server 8000   # preview locally, then open:
# CLI mode: http://localhost:8000/?mode=cli
# GUI mode: http://localhost:8000/gui/
```

## Architecture

**Entry points:**
- `index.html` — root page. Redirects to `gui/index.html` by default. Pass `?mode=cli` to stay on the CLI terminal.
- `gui/index.html` — GUI profile card with parallax, snowfall, oneko sprite, mini music player.

**CLI boot chain:**
`js/script.js` (ES module root) imports `color.js` and `shell.js`.
- `color.js` — Catppuccin Macchiato palette. Runs a `setInterval` that maps `[data-color]` span attributes to hex colors. Also binds the `(help?)` click handler.
- `shell.js` — Terminal UI: welcome banner animation, input handling, `&&` chaining, ArrowUp/Down history. Delegates each command to `cmds.js`.
- `cmds.js` — `handle(input, output, history)` splits input on space, dynamically imports `./cmds/{cmd}.js`, calls its default export.

**Command modules** (`js/cmds/*.js`):
Each file default-exports `function(output, history, ...args)`. Appends HTML strings to `output.innerHTML`. Add a new command by creating a file here — no registration needed, the dynamic import handles it.

**GUI assets:** `gui/assets/` — fonts (Gotham Pro, Product Sans), images, JS (parallax, snow, player, oneko, typed.js), CSS. The GUI pulls jQuery + Font Awesome from CDN.
