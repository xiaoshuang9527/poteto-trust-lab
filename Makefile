.PHONY: verify

verify:
	uv run --locked ruff format --check backend
	uv run --locked ruff check backend
	uv run --locked mypy backend
	uv run --locked pytest
	uv build --wheel
