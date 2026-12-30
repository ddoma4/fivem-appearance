# fivem-appearance

A flexible player customization script for FiveM.

This resource was designed to manage all GTA V player/ped customization in only one place, with an opinionated way to handle the data.

## Preview

![Customization Preview](https://imgur.com/VgNAvgC.png "Customization Preview")
![Customization Preview](https://i.imgur.com/wzY7XNu.png "Customization Preview")
![Customization Preview](https://imgur.com/B0m6g6q.png "Customization Preview")

The previews show the original interface. This version has a new one, built with HeroUI, that uses the theme each player saved in ox_lib.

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


