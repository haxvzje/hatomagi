# Hatomagi

[Hatomagi](https://hatomagi.com/) is [haxvzje’s](https://github.com/haxvzje) personal portfolio. Browse the profile card for social links and music, or open the [browser terminal](https://hatomagi.com/?mode=cli) to explore projects with commands.

Both views use static HTML, CSS, and JavaScript. The terminal simulates a shell in the browser. It has no access to your system shell.

## Run locally

With Git and Python 3 installed, run:

```sh
git clone https://github.com/haxvzje/hatomagi.git
cd hatomagi
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the profile](http://127.0.0.1:8000/) or [the terminal](http://127.0.0.1:8000/?mode=cli). Use HTTP so the browser can load command modules. No package installation or build step is required.

The project list uses the GitHub API. Music playback uses SoundCloud. These features and CDN assets require network access.

## Try the terminal

Select **CLI** on the profile, wait for the prompt, then enter a command.

| Command | Result |
| --- | --- |
| `help` | List available commands and arguments. |
| `about && socials` | Show the bio and contact links in sequence. |
| `projects` | List up to ten recent repositories, excluding forks. |
| `projects hatomagi` | Open this repository on GitHub. |
| `history` | Show commands entered in the current session. |
| `gui` | Return to the profile. |

## Customize the site

| To change | Start here |
| --- | --- |
| Profile, links, and images | [Profile markup](gui/index.html) and [images](gui/assets/images/) |
| Colors and card layout | [Color variables](gui/assets/vars.css) and [profile CSS](gui/assets/css/index/style.css) |
| Music and animated text | [Player](gui/assets/js/player.js) and [rotating quotes](gui/assets/js/decoded.js) |
| Terminal appearance and input | [Terminal CSS](style.css) and [shell](js/shell.js) |
| Commands | [Command modules](js/cmds/) and [help text](js/cmds/help.js) |

The [command loader](js/cmds.js) imports each command by filename. To add a command, create a module in `js/cmds/` with a default export and document its usage in `help.js`.

## Deploy

Publish the site from the repository root on a static host. Keep `index.html`, `style.css`, `js/`, and `gui/` together. Publishing only `gui/` breaks the link back to the terminal.

For a fork, review [CNAME](CNAME), the domain verification files in [`.well-known/`](.well-known/), and the analytics configuration in [index.html](index.html) before publishing. Verify that both `/` and `/?mode=cli` work on the deployed site.

## Contribute

[Report a bug](https://github.com/haxvzje/hatomagi/issues) with steps to reproduce it. For layout issues, include the browser, viewport size, and zoom level. See [CONTRIBUTING.md](CONTRIBUTING.md) for checks, commit conventions, pull requests, and releases.

## License and credits

Hatomagi is a fork of [satr14washere/term-port](https://github.com/satr14washere/term-port), maintained here by [haxvzje](https://github.com/haxvzje).

The project is licensed under [CC BY 4.0](LICENSE). When reusing it, credit the authors, link to the [license](https://creativecommons.org/licenses/by/4.0/), and indicate any changes.
