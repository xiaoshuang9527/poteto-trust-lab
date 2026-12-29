.PHONY: verify verify-backend verify-frontend

verify: verify-backend
	$(MAKE) verify-frontend

verify-backend:
	uv run --locked ruff format --check backend
	uv run --locked ruff check backend
	uv run --locked mypy backend
	uv run --locked pytest
	uv build --wheel

verify-frontend:
	cd frontend && npm ci
	node scripts/check-frontend-waits.mjs
	cd frontend && npm run build
ifdef PLAYWRIGHT_INSTALL
	cd frontend && $(PLAYWRIGHT_INSTALL)
endif
	cd frontend && npm run test:e2e
