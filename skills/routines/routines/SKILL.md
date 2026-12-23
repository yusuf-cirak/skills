---
name: routines
description: Sets up recurring maintenance routines that run unattended on a schedule and apply the rules of the sibling skills. Use when asked to add, choose, adapt or run a routine, a weekly or scheduled maintenance task, or recurring upkeep of a repo (flaky tests, mutation gaps, fuzzing, CI speed, vulnerable packages, finished feature flags, unfinished migrations, stale docs). Not for one-off fixes, which belong to the matching engineering skill.
---

# Routines

A routine is a small maintenance task that a scheduled agent runs without supervision. Each one applies rules that already live in `yusufcirak-skills:backend-engineering` or `yusufcirak-skills:csharp`; the routine files say what to look for, what to change and when to stop.

## Contents

- Catalog
- Set up a routine
- Prompt template
- Run one now
- Add a routine

## Catalog

| Routine | Finds | Result | Suggested cadence |
|---|---|---|---|
| `references/flaky-tests.md` | Tests that pass and fail on the same commit | PR | weekly |
| `references/mutation-gaps.md` | Logic whose tests cannot fail | PR | weekly |
| `references/fuzz-abuse.md` | Crashes and broken guards under hostile input | PR | weekly |
| `references/ci-speed.md` | The largest measured cost in build or CI | PR | monthly |
| `references/dependency-audit.md` | Vulnerable packages, including transitive | PR | weekly |
| `references/finished-flags.md` | Feature flags whose rollout is over | PR or report | monthly |
| `references/unfinished-migrations.md` | Expand/contract migrations with no contract step | report only | monthly |
| `references/stale-docs.md` | Docs that contradict the code | PR | weekly |

Every routine also follows `references/contract.md`: one small PR at most, never merged by the routine, with evidence.

## Set up a routine

1. **Check the fit.** Read the routine's "Skip when" line against the target repo. Do not schedule a routine that has nothing to work on.
2. **Run it once by hand** (see "Run one now") when the repo's build and test commands are not known to work unattended.
3. **Fill in the prompt template** with the repo, the default branch and the exact build and test commands.
4. **Schedule it** with the `schedule` skill. Attach two repositories: the target, and `https://github.com/yusuf-cirak/skills`. Scheduled cloud agents do not have locally installed plugins, so the second clone is how they read these files. Put different routines on different days so their PRs do not pile up.
5. **Get approval of the full configuration** (prompt, repositories, schedule with time zone, model, connectors) before creating it. These routines need no connectors.

If the environment cannot clone the skills repo, paste the contents of `contract.md`, the routine file and the rule sections it names into the prompt instead.

## Prompt template

```
Maintenance routine: <routine> for <owner/repo>, default branch <branch>.

Two repositories are cloned: the target above, and yusuf-cirak/skills. In the skills clone, read
skills/routines/routines/references/contract.md and
skills/routines/routines/references/<routine>.md, plus the rule files they name.
Follow them on the target repository. Never change the skills repository.
If you cannot find those files, stop and report that. Do not improvise the routine.

Build: <command>
Test: <command>
Project notes: <paths to leave alone, or "none">
```

## Run one now

Read `references/contract.md` and the routine file, then follow them on the current repo. Work on a new branch and ask before pushing.

## Add a routine

Add one only when a sibling skill already holds the rule it enforces; write the rule there first otherwise. Give it the same headings as the existing files and add a row to the catalog.
