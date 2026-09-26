# Loaded after the SDK modules have contributed to DIST_ALL.
# ui.css ships flat distribution files only, so drop the JS/WWW module trees.
DIST_ALL:=$(filter-out $(PATH_DIST)/lib/% $(PATH_DIST)/www/%,$(DIST_ALL))

# EOF
