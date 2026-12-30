fx_version "cerulean"
game { "gta5" }

author 'snakewiz'
description 'A flexible player customization script for FiveM.'
repository 'https://github.com/pedr0fontoura/fivem-appearance'
version '1.3.1'

client_script 'game/dist/index.js'
server_script 'game/dist/server.js'

files {
  'web/dist/index.html',
  'web/dist/assets/*.js',
  'web/dist/assets/*.css',
  'web/dist/assets/*.woff2',
  'locales/*.json',
  'peds.json',
  'tattoos.json'
}

ui_page 'web/dist/index.html'