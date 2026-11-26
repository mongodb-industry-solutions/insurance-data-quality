build:
	docker-compose up --build -d

start: 
	docker-compose start

stop:
	docker-compose stop

clean:
	docker-compose down --rmi all -v

.PHONY: backend frontend

# Run locally without docker (backend on :8080, frontend on :3000)
backend:
	cd backend && uv run python main.py

frontend:
	cd frontend && npm run dev

install_uv:
	curl -LsSf https://astral.sh/uv/install.sh | sh

uv_init:
	cd backend && uv venv

uv_sync:
	cd backend && uv sync

uv_update:
	cd backend && uv lock --upgrade