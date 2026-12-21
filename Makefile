ifneq ($(MAKECMDGOALS),load-equipment)
include .env
endif

migrate-new:
ifndef seq
	$(error seq is required, usage: make migrate-create seq=name_of_migration)
endif
	@docker compose run --rm lab-track-migrate \
		create \
		-ext sql \
		-dir /migrations \
		-seq "$(seq)"

migrate-up:
	@make migrate-action action=up

migrate-down:
	@make migrate-action action=down

migrate-down-emergency:
ifeq ($(strip $(POSTGRES_DB)),)
	$(error POSTGRES_DB is required)
endif
	@docker compose exec -T lab-track-postgres \
		psql --no-psqlrc --no-password --username "$(POSTGRES_USER)" --dbname "$(POSTGRES_DB)" \
		--single-transaction --set ON_ERROR_STOP=1 --file=- \
		--command "DROP TABLE IF EXISTS schema_migrations" \
		< migrations/000001_init.down.sql

migrate-action:
	@docker compose run --rm lab-track-migrate \
		-path /migrations \
		-database postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@lab-track-postgres:${POSTGRES_PORT}/${POSTGRES_DB}?sslmode=disable \
		"$(action)"

swagger:
	cd src/backend && swag init -g cmd/main.go -o ./internal/docs

lint:
	cd src/backend && golangci-lint run

quality-duplicates:
	npx --cache "out/npm-quality-cache" --yes jscpd@4.0.5 --format go,typescript,tsx,javascript \
	--ignore "**/*_test.go,**/*.test.ts,**/*.test.tsx,**/*.spec.ts,**/*.spec.tsx,**/*.d.ts" \
	$(JSCPD_FLAGS) src/backend/internal/service src/frontend/src/features

quality-complexity:
	python scripts/quality_complexity.py $(if $(strip $(BASE)),--base "$(BASE)")

container:
  docker run --pull=always -d --name lab-track \
      -p 127.0.0.1:8081:8081 -p 127.0.0.1:9000:9000 \
      -v lab-track-postgres:/var/lib/postgresql \
      -v lab-track-minio:/data/minio \
      ghcr.io/twilightdm/lab-track:latest
