js-check js-fmt: private SOURCES_JS := $(SOURCES_PROJECT_JS)

build/css/%.css: src/css/%.js $(SOURCES_UICSS)
	@mkdir -p "$(dir $@)"
	./bin/uicss "$<" > "$@"
	$(call rule_post_cmd)

dist/ui.css: $(SOURCES_UICSS)
	@mkdir -p dist
	./bin/uicss > "$@"
	$(call rule_post_cmd)

dist/ui.min.css: $(SOURCES_UICSS)
	@mkdir -p dist
	./bin/uicss --compact > "$@"
	$(call rule_post_cmd)

dist/uicss.json: $(SOURCES_UICSS)
	@mkdir -p dist
	./bin/uicss --catalog > "$@"
	$(call rule_post_cmd)

dist/ui.embed.css: $(SOURCES_UICSS)
	@mkdir -p dist
	./bin/uicss --embed --guard ".uicss" > "$@"
	$(call rule_post_cmd)

dist/ui.embed.min.css: $(SOURCES_UICSS)
	@mkdir -p dist
	./bin/uicss --compact --embed --guard ".uicss" > "$@"
	$(call rule_post_cmd)

# Standalone specimen page served from dist, linked to the sibling minified stylesheet.
# The stylesheet is order-only: the page doesn't embed it, but must never sit beside a stale one.
$(PATH_DIST)/specimen.html: examples/specimen.shtml examples/specimen/specimen.js $(wildcard examples/specimen/*.html examples/specimen/*/*.html) | $(PATH_DIST)/ui.min.css
	@mkdir -p "$(dir $@)"
	@set -e; trap 'rm -f "$@.tmp"' EXIT; \
		perl -0777 -pe 's{<!--\#include\s+file="(specimen/[^"]+)"\s*-->}{do { open my $$fh, "<", "examples/$$1" or die "Cannot include examples/$$1: $$!"; local $$/; <$$fh> // "" }}ge; s{<script\s+src="specimen/specimen\.js"\s*></script>}{do { open my $$fh, "<", "examples/specimen/specimen.js" or die "Cannot read specimen script: $$!"; local $$/; "<script>\n" . (<$$fh> // "") . "\n</script>" }}ge; s{\.\./dist/ui\.css}{./ui.min.css}g' "$<" > "$@.tmp"; \
		mv "$@.tmp" "$@"
	$(call rule_post_cmd)

.PHONY: browser-test browser-install
browser-test: dist/ui.css ## Runs Chromium computed-style tests
	bunx playwright test

browser-install: ## Installs the Chromium browser for browser tests
	bunx playwright install chromium

# EOF
