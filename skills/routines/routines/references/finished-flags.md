# Finished feature flags

**Rules:** `skills/backend/backend-engineering/references/api-surface.md` (feature flags are removed after rollout).

**Skip when:** the repo has no feature flags or experiments.

## Find

1. List every flag with its definition, its readers and the date it was added.
2. A flag is finished only with proof that one value is live for everyone: the production configuration in the repo, or a statement in an issue or PR. Age alone is not proof.
3. Pick the oldest finished flag.

Permanent switches are not rollout flags. Leave kill switches, plan or tenant entitlements, and configurable backends alone.

## Fix

Inline the winning branch. Delete the losing branch, the flag definition, its configuration in every environment, and code and tests that only the losing branch used. Search for the flag name as a string too: configuration, scripts, dashboards and clients may read it.

## Evidence

The proof that the rollout ended, a search showing no remaining use of the name, and the full test run.

## Stop

With no proof of the live value, open no PR. Report the flag, its age and who added it.
