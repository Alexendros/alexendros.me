# Targets de flota P1: delegan en scripts del package.json.
.PHONY: validate test smoke build typecheck lint

validate: typecheck lint test

typecheck:
	pnpm run typecheck

lint:
	pnpm run lint

test:
	pnpm test

smoke:
	pnpm run smoke

build:
	pnpm run build
