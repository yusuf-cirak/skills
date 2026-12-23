---
metadata:
  file: testing-strategy.md
  sections:
    - {title: "1. When this applies", start: 21, end: 27}
    - {title: "2. Principles", start: 29, end: 39}
    - {title: "3. Design", start: 41, end: 153}
    - {title: "4. Traps", start: 155, end: 165}
    - {title: "5. Invariants to test", start: 167, end: 173}
    - {title: "6. Rationalizations / Red flags", start: 175, end: 187}
    - {title: "7. Checklist", start: 189, end: 203}
---
# Testing Strategy

> **Golden path:** Every feature ships with proof that it works: unit tests for logic, mutation tests that show those tests can fail, integration tests on real infrastructure, performance tests against the old behavior, and security tests that try to break it.

> **Also open:** `architecture-modular-monolith.md` (boundary and boot tests); `outbox-inbox-messaging.md` (runtime spine test); `idempotency-locking-concurrency.md` (parallel-duplicate and race tests); `build-ci-performance.md` (CI gates); `measurement-driven-verification.md` (how to run the performance test); `security-hardening.md` and `untrusted-input-outbound.md` (what a security test attacks).

Language skills own framework and assertion-library choices (`yusufcirak-skills:csharp-testing` for .NET). This file owns what each tier must prove and the isolation traps that make suites lie.

## 1. When this applies

- A feature is built or changed and must be proven to work.
- Deciding how to split unit, architecture and integration tests, or adding a new tier.
- Writing a test that needs real infrastructure (database, broker, cache, CDC connector).
- Debugging flaky or order-dependent tests, especially around rate limits, caches, meters or tracking.
- Reviewing whether a behavior is actually covered or only covered by a fake that cannot fail.

## 2. Principles

1. **Unit tests prove logic. Architecture tests prove dependency direction. Integration tests prove only what fakes cannot.** Do not use a slow tier for a fast question.
2. **If the behavior depends on a real engine's semantics, test against the real engine.** Unique constraints, row locking, row-version columns, CDC, rate-limit counters: an in-memory substitute cannot fail the way production fails.
3. **Boot expensive infrastructure once per test assembly**, not per class or test.
4. **Production configuration is linked into tests, never copied.** A hand-kept copy drifts silently.
5. **Wait on a signal with a deadline; never sleep and hope.**
6. **State that outlives a reset is the main cause of flaky suites.** Know every layer that caches (process memory, local mirrors, static meters) and reset all of them.
7. **Assert contracts on the output, not on internals.** Exported telemetry shape, wire format, response body.
8. **Done means proven.** "It works" is a claim until a test that could have failed shows it. Pick the test types the feature needs and show their results.
9. **Unlikely is not impossible.** The system must hold when a caller does what the real client never would. A BFF or UI in front of the API is not a guard: test the server as if the attacker calls it directly.

## 3. Design

### Proof of a feature `[proposed]`

Industry term: acceptance testing.

1. List the claims: what the feature must do, what it must refuse, and what must stay true whatever the input.
2. For each claim, pick the test type that can disprove it. Consider every row below. For a type you leave out, write one line saying why.
3. Run the tests and report the proof.

| Test type | Proves | Needed when | Industry term |
|---|---|---|---|
| Unit | The logic and its invariants are right | There is logic: a branch, a calculation, a rule | same |
| Mutation | The unit tests fail when the logic is wrong | There are unit tests over logic that matters | same |
| Integration | It works with the real database, broker, cache and HTTP pipeline | It touches any of them | same |
| Performance | It does not cost more than the old behavior, or stays within its budget when it is new | It has a plausible resource effect (see `measurement-driven-verification.md`) | benchmark, performance regression testing |
| Behavior under load | It holds under expected load, past its limit, and over a long run | It is on a hot path or holds shared resources | load, stress, spike, soak (endurance) testing |
| Concurrency | Parallel calls do not corrupt or duplicate data | Two calls can touch the same row, key or counter | race condition testing |
| Migration | Old and new code both work during a rolling deploy, and old data is still readable | It changes a schema, a message or a stored format | backward and forward compatibility testing |
| Security | It does not break or leak under hostile or absurd use | It accepts anything from outside: request, message, file, header | red teaming, penetration testing, abuse case testing, fuzz testing |
| Whole user flow | The whole user flow works, from the client to the database | Only when it is easy: the client and an E2E setup already exist. Otherwise the integration spine is enough | end-to-end (E2E) testing |
| Startup check | The application starts and its main paths answer | Always, last, on the locally booted application | smoke testing |

**Local only.** Load, concurrency and security tests may affect nothing but the local machine: local processes and containers, synthetic data, local fakes for third parties. Check that every target host is local before the run. Never aim them at a shared, staging or production system.

The proof is one table: claim, test that proves it, result (command run and outcome). Below it, list the test types left out with the reason, and what is still unproven. Never report a test that was not run as passed.

### Mutation tests `[proposed]`

Run a mutation tool on the logic the feature changed, not on the whole repository (Stryker for .NET and JS/TS, `cargo-mutants` for Rust, PIT for Java, `mutmut` for Python). A surviving mutant means a test is missing or asserts too little: add the assertion. If the mutant does not change behavior, note it as equivalent. With no usable tool, break the key condition by hand, see a test fail, and restore it.

### Security tests `[proposed]`

Think like someone who wants to break the system and has read the code. Skip the client and call the API directly. Start from these, then add attacks specific to the feature:

- **Tampered input:** change values the client never lets the user edit (price, role, status, owner id, hidden or read-only fields); add unknown fields; send wrong types, null, negative, zero, huge and overflow values, odd unicode. (Industry terms: parameter tampering, fuzz testing.)
- **Someone else's data:** use another user's or tenant's id, or guess ids. (Industry terms: IDOR, broken access control.)
- **Broken flow:** skip a step, repeat a finished step, run steps out of order, replay an old request or token. (Industry terms: business logic testing, replay attack.)
- **Timing:** send the same request many times in parallel, cancel midway, let permission or stock change between check and use. (Industry terms: race condition, TOCTOU.)
- **Volume:** oversized body, deep nesting, huge page size, thousands of items in one list. (Industry term: resource exhaustion.)
- **Injection:** SQL, path, header, template or prompt fragments in every free-text field.
- **Abuse of valid features:** each call is legal, the combination is not (coupon stacking, refund after transfer).

Assert three things: the request is refused with the expected error, **state did not change**, and the response leaks nothing internal. Also run a legitimate look-alike input, so a guard that blocks everything does not pass. Report each hole with the input that triggers it. Run it locally only.

### Migration tests `[proposed]`

Run the migration on a local database filled with data in the old shape. Check that the old data is intact, that the old code still works on the new schema, and that the new code reads old rows and old messages. Migration rules: `persistence-migrations.md` (expand/contract). (Industry term: compatibility testing.)

### Tiers `[shipped]`

| Tier | Proves | Speed |
|---|---|---|
| Unit | Factories and invariants (valid input succeeds, each invalid input maps to its error code), pure functions, behaviors with fakes at the outbound edge | Milliseconds |
| Architecture | Dependency direction and module boundaries as executable rules; fails the build on a new breach | Seconds |
| Integration | Behavior needing real infra, end to end through the booted application | Minutes, once per assembly |

CI runs them in that order so a cheap failure stops the run early.

### Test project layout is a decision, not a rule

The reference system uses three solution-wide test projects (unit, architecture, integration). Per-production-project test projects are the other common shape. Pick one and record it; do not mix. Internals are exposed to the unit test project only (never to integration or production consumers). In Go that is a same-package `_test.go` file; in Rust a `#[cfg(test)]` module next to the code, with integration tests under `tests/` seeing only the public API.

### Architecture tier outside the reference stack

The reference uses an IL-inspection library. Equivalents: in Go, an import-boundary linter (for example `depguard` or `go-arch-lint`) plus `internal/` packages; in Rust, workspace crate boundaries (a domain crate that does not list the infrastructure crate as a dependency) plus `pub(crate)` visibility, enforced in CI with a dependency-graph check. The point is that the rule fails the build, not that a specific tool runs it.

### The integration spine `[shipped]`

```
fixture (one per assembly, shared collection):
  start on one network: database (logical WAL enabled), broker (KRaft), CDC connect, cache
  boot the application in-process against them
  run migrations (hosted startup) BEFORE registering the CDC connector
  register the connector from the PRODUCTION connector file (linked into test output,
      override only the hostname)
  assert connector reaches RUNNING or fail with the response body
  OTEL_SDK_DISABLED=true
  bootstrap the config-decryption secret before any test (module initializer)
all integration test classes join the one collection; tests run sequentially inside it
```

Async outcomes use a poll loop with a deadline (reference: 90 s for the full pipeline). Consumers use the earliest offset reset, so a late subscriber still sees the event.

### What only real infrastructure can prove `[shipped]`

- N parallel deliveries of one message commit exactly once; losers return "duplicate", not an exception (unique-violation path).
- Optimistic concurrency: two contexts load one row, the first commit wins, the second throws.
- Skip-locked claim, lease and complete for a polling relay (publisher faked, database real).
- Rate limit: the Nth+1 request is 429 with `Retry-After` and a problem body; a burst ban outlives its window.
- Tenant B cannot list or fetch tenant A's data; a tenant-less write is refused.
- Full spine: HTTP write, outbox row, CDC, broker, inbox row, with trace and correlation ids propagated.

### Isolation of shared state `[shipped]`

A host shared across the assembly keeps state a cache flush does not touch: the local ban mirror and per-node pre-limiter windows. Request number one then returns a spurious 429. The fix is two-part:

```
fixture config:  RateLimiting.LocalPreLimit = false   # limiter becomes store-authoritative
reset helper:    flush the remote store  AND  clear the process memory cache
every rate-limit-sensitive test (and the spine test) calls reset first
local tiers are covered by unit tests instead
```

### Other tactics

- **Wire-parity tests:** every alternate producer path (in-app relay vs CDC router) builds byte-identical topic, key, value and headers.
- **Extract pure functions** (message building, success harvesting, flush decision) so shape tests need no infrastructure.
- **Single-flight test:** 25 concurrent callers for one key run the loader once.
- **Document the footgun with a test** `[proposed]`: in an ORM that reads untracked by default, load, mutate, save, and assert the row is unchanged (the silent no-op). Without an ORM change tracker (typical Go or Rust data layers) the equivalent is a test that a write which matches zero rows is reported as an error, not as success.
- **Hand-built database handles in tests must apply the same naming and conventions as production**, or the schema will not match the migrated one.
- **Time and ids are injected** (fake clock, seeded data), never read from the wall clock in assertions.
- **Licensing awareness:** assertion and mocking libraries get relicensed (a major assertion library went commercial at v8). Pin a version deliberately and record it in the dependency policy (see `build-ci-performance.md`).

## 4. Traps

- **In-memory database providers cannot test relational semantics** (no unique constraints, no row-version column, no locking). `[known gap]` The reference unit-test project references one and five of its unit-test files use it (tenancy, soft delete, interceptors, outbox writer, pagination). Presumably they exercise save-time hooks rather than relational semantics (not audited line by line), and the semantics-dependent behaviors (inbox uniqueness, row-version concurrency, skip-locked claim) are covered by the real-database integration tier; keep that split deliberate and do not extend the in-memory use.
- **CDC connector registered before the table exists** fails permanently and silently. Migrate first, then register.
- **Hand-copied connector config** drifts from production; the double-encoded payload bug (missing JSON-expand flag) then shows up only as an empty inbox. Link the production file.
- **A fresh consumer group with the default "latest" offset skips everything produced before it joined.** Use earliest in tests.
- **Static meters across several hosts** throw on second registration; make registration idempotent.
- **A remote flush alone does not reset local mirrors.** Clear process memory too.
- **A test that tolerates a failure must check the specific failure.** Accepting any exception passes vacuously.
- **Test counts quoted in commit messages drift** with uncommitted work. Do not hardcode counts in docs or skills; run the suite.
- **Unfaked clocks and unseeded random data** make assertions non-deterministic.

## 5. Invariants to test

- `[shipped]` The reference has exactly five architecture rules, all dependency direction: domain must not depend on the ORM or the broker client; domain must not depend on application or infrastructure; application must not depend on infrastructure or presentation; infrastructure must not depend on presentation; a module must not depend on another module's non-contract namespace.
- `[proposed]` Rules the reference does **not** yet enforce and that this skill recommends: no handler injects an unkeyed outbox writer (see `outbox-inbox-messaging.md`); query-filter bypass appears only in an allow-listed admin namespace (see `multi-tenancy.md`); the CDC connector's include list names every module's outbox table (the reference's list is missing one; its integration test only asserts the connector reaches RUNNING).
- `[shipped]` A namespace-valued constant string can read as a dependency in IL-based tools; exclude by name and note it where the rule lives.
- `[proposed]` Every aggregate has no public constructor and every factory returns a result value.
- `[shipped]` The connector file linked into the integration project is the one in `infra/`.

## 6. Rationalizations / Red flags

| Rationalization | Reality |
|---|---|
| "The in-memory provider is faster" | It passes tests production fails. |
| "I will sleep 2 seconds for the consumer" | Slow when right, flaky when slow. Poll with a deadline. |
| "Copy the connector JSON into the test" | Drift. Link it. |
| "Resetting the store between tests is enough" | Local mirrors survive. Clear process memory too. |
| "The client never sends that" | An attacker does not use the client. Test the server directly. |
| "Coverage is 90%" | Coverage shows a line ran, not that a test would notice it is wrong. Run mutation tests. |
| "One container per test class is cleaner" | Minutes of startup. Share the spine. |

Red flags: a test with `sleep`; mocks of types you own with no side effects; a test asserting `value` before asserting success; a connector config duplicated under `tests/`; a rate-limit test that does not reset first.

## 7. Checklist

- [ ] Every claim of the feature has a test that proves it; the proof table shows the command and result.
- [ ] Every test type in the proof table was run or left out with a written reason.
- [ ] Load, concurrency and security tests touched only the local machine.
- [ ] Security tests call the server directly and assert that state did not change.
- [ ] Each behavior is tested in the cheapest tier that can fail the way production fails.
- [ ] Integration infra starts once per assembly; production connector file is linked.
- [ ] Migrations run before connector registration; connector RUNNING is asserted.
- [ ] Async waits are deadline polls; consumers use earliest offset.
- [ ] Shared-state reset clears remote store and process memory; local pre-limit disabled for integration.
- [ ] Wire-parity test exists for every alternate producer.
- [ ] Architecture rules cover layers and module boundaries; "no unkeyed X" and the filter-bypass allow-list are added as rules.
- [ ] No hardcoded test counts in docs; telemetry disabled in tests.
- [ ] Behaviors from other references have their invariant test (idempotency, tenancy, rate limit, outbox/inbox, cache single-flight): see the Invariants section of each reference.
