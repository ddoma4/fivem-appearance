# fivem-appearance

A flexible player customization script for FiveM.

This resource was designed to manage all GTA V player/ped customization in only one place, with an opinionated way to handle the data.

## Preview

![Clothes](.github/screenshots/clothes.jpg)

![Hair](.github/screenshots/hair.jpg)

![Face features](.github/screenshots/face.jpg)

This is a changed version of [fivem-appearance](https://github.com/pedr0fontoura/fivem-appearance) by pedr0fontoura. The interface is new, built with HeroUI, and uses the theme each player saved in [ddoma4/ox_lib](https://github.com/ddoma4/ox_lib).

## Installation

1. Download the zip from the [latest release](https://github.com/ddoma4/fivem-appearance/releases/latest). It's ready to use, with nothing to build.
2. Unzip it into your server's `resources` folder.
3. Add `ensure fivem-appearance` to `server.cfg`, after ox_lib.

## Command

| Command | What it does |
| --- | --- |
| `/skin` | Opens the editor for yourself |
| `/skin [id]` | Opens the editor for that player |

Both need the `command.skin` permission. The look is applied but not saved: use the `startPlayerCustomization` export to save it from your own script.

## Settings

- `setr fivem-appearance:locale "hu"`: language, one of the files in `locales`. Default `en`.
- `setr fivem-appearance:automaticFade 0`: lets players choose the hair fade themselves. Default `1`.

## Building

Run `bun run build`.

## Docs

[![Fivepunch docs](https://i.imgur.com/krdL9bx.png)](https://docs.fivepunch.io/resources/fivem-appearance)

## License

This project is under MIT license. See the file [LICENSE](LICENSE) for more details.


