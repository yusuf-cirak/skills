# Unfinished migrations

**Rules:** `skills/backend/backend-engineering/references/persistence-migrations.md` (migrate at boot, expand/contract).

**Skip when:** the repo has no schema migrations.

**Report only.** Dropping a column destroys data, and the repo cannot show that every old instance is gone. This routine never writes a migration and never opens a PR.

## Find

1. Read the migrations for expand steps: columns added as nullable or defaulted beside an older one, tables that replace another, dual writes.
2. For each, check whether a later contract migration exists.
3. For the open ones, search the code for readers and writers of the old shape. Include raw SQL, CDC configuration, reports and other modules.

Also flag any migration that renames or drops a column and adds its replacement in one step.

## Report

One row per open migration: old shape, new shape, age, remaining readers and writers, and the next step (move the readers, backfill, or contract). Say which are ready for a contract step once someone confirms that no old instance runs.

## Stop

Do not connect to any shared or production database to check.
