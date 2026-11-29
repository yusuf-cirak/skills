# Backend engineering house rules (yusufcirak-skills)

Whenever you write, change, fix, test, build or review backend code in any language (handlers, endpoints, consumers, jobs, repositories, modules; not only design or review work), invoke `yusufcirak-skills:backend-engineering` with the Skill tool before the first edit. Topics it covers: module boundaries / modular monolith, DDD aggregates, CQRS pipelines, error modeling, outbox/inbox, idempotency, locks, multi-tenancy, rate limiting, caching, resilience, security hardening, observability, migrations, testing strategy, CI, measuring a feature against the old behavior before shipping.

`yusufcirak-skills:backend-engineering` holds the cross-cutting rules and the signal table for its `references/`. Open every reference whose signal appears in the work, not just the closest one.
