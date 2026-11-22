SOURCES_CSSJS=$(wildcard src/css/*.js src/css/lib/*.js)
SOURCES_JS=$(wildcard src/js/*.js)
SOURCES_PROJECT_JS=$(SOURCES_JS) $(SOURCES_CSSJS) $(wildcard tests/*.js tests/*/*.js tests/*/*/*.js *.config.js)
SOURCES_UICSS=$(SOURCES_JS) $(SOURCES_CSSJS) bin/uicss
BUILD_ALL+=dist/ui.min.css $(PATH_DIST)/specimen.html
DIST_ALL+=dist/ui.css dist/ui.min.css dist/ui.embed.css dist/ui.embed.min.css dist/uicss.json
DIST_ALL+=$(PATH_DIST)/specimen.html
TEST_ALL+=browser-test

PROJECT:=ui
PROJECT_VERSION:=1.0.0

# Release module (deps/sdk/src/mk/sdk/release)
RELEASE_DEPLOY_URI:=agent@stage:/mnt/www/sebastienpierre.me/dist/ui.css/$(PROJECT_VERSION)/
RELEASE_FILES:=dist/ui.css dist/ui.min.css dist/ui.embed.css dist/ui.embed.min.css dist/uicss.json dist/specimen.html
RELEASE_VERSION_FILES:=package.json src/js/uicss.js README.md
RELEASE_VERSION_EXTRA=node --input-type=module -e 'import fs from "node:fs"; const version=process.env.VERSION; const replacements=[["src/js/uicss.js", /VERSION = "[^"]+"/, `VERSION = "$${version}"`],["README.md", /ui\.css@v[0-9]+\.[0-9]+\.[0-9]+/, `ui.css@v$${version}`]]; for (const [path, pattern, value] of replacements) { const source=fs.readFileSync(path, "utf8"); fs.writeFileSync(path, source.replace(pattern, value)) }'
