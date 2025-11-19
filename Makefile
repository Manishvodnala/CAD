.PHONY: help build up down logs clean install test

help:
	@echo "CAD Software - Makefile Commands"
	@echo "================================="
	@echo "make build     - Build all Docker containers"
	@echo "make up        - Start all services"
	@echo "make down      - Stop all services"
	@echo "make logs      - View logs from all services"
	@echo "make clean     - Remove all containers, volumes, and images"
	@echo "make install   - Install dependencies for all services"
	@echo "make test      - Run tests for all services"

build:
	docker-compose build

up:
	docker-compose up -d

down:
	docker-compose down

logs:
	docker-compose logs -f

clean:
	docker-compose down -v --rmi all
	rm -rf services/*/node_modules
	rm -rf frontend/node_modules
	rm -rf services/*/venv

install:
	@echo "Installing Node.js dependencies..."
	cd services/api-gateway && npm install
	cd services/user-service && npm install
	cd services/project-service && npm install
	cd services/rendering-service && npm install
	cd frontend && npm install
	@echo "Installing Python dependencies..."
	cd services/geometry-service && pip install -r requirements.txt
	cd services/export-service && pip install -r requirements.txt

test:
	@echo "Running tests..."
	cd services/user-service && npm test
	cd services/project-service && npm test
	cd frontend && npm test
