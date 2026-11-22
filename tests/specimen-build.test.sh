#!/usr/bin/env bash
set -eu

root="$(cd "$(dirname "$0")/.." > /dev/null && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
mkdir -p examples/specimen
cat > examples/specimen.shtml <<'EOF'
<link href="../dist/ui.css">
<!--#include file="specimen/section.html" -->
<script src="specimen/specimen.js"></script>
EOF
printf '<section>Fragment</section>\n' > examples/specimen/section.html
printf 'console.log("specimen")\n' > examples/specimen/specimen.js
mkdir -p dist
printf '/* stylesheet */\n' > dist/ui.min.css

make -f "$root/src/mk/rules.mk" PATH_DIST=dist dist/specimen.html
grep -Fq '<link href="./ui.min.css">' dist/specimen.html
grep -Fq '<section>Fragment</section>' dist/specimen.html
grep -Fq 'console.log("specimen")' dist/specimen.html
if grep -Eq '<!--#include|<script src=' dist/specimen.html; then
	echo "Unexpanded source in distribution" >&2
	exit 1
fi
for source in examples/specimen/section.html examples/specimen/specimen.js; do
	status=0
	make -f "$root/src/mk/rules.mk" PATH_DIST=dist -q -W "$source" dist/specimen.html || status=$?
	if [ "$status" -ne 1 ]; then
		echo "Expected $source to trigger a rebuild, got status $status" >&2
		exit 1
	fi
done

printf '<!--#include file="specimen/missing.html" -->\n' > examples/specimen.shtml
if make -W examples/specimen.shtml -f "$root/src/mk/rules.mk" PATH_DIST=dist dist/specimen.html 2> build.err; then
	echo "Missing include unexpectedly succeeded" >&2
	exit 1
fi
grep -Fq 'Cannot include examples/specimen/missing.html' build.err
grep -Fq '<section>Fragment</section>' dist/specimen.html
