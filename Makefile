.PHONY: check pack

check:
	glib-compile-schemas --strict --dry-run schemas
	node --input-type=module --check < extension.js
	node --input-type=module --check < prefs.js

pack: check
	mkdir -p dist
	gnome-extensions pack --force --out-dir=dist --extra-source=LICENSE .
