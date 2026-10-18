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
$(PATH_DIST)/specimen.html: examples/specimen.html
	@mkdir -p "$(dir $@)"
	sed 's#\.\./dist/ui\.css#./ui.min.css#' "$<" > "$@"
	$(call rule_post_cmd)

.PHONY: browser-test browser-install
browser-test: dist/ui.css ## Runs Chromium computed-style tests
	bunx playwright test

browser-install: ## Installs the Chromium browser for browser tests
	bunx playwright install chromium

# EOF
