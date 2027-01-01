---
name: pr-desc
description: Draft a concise PR title and description from current Git changes.
---

# Write PR Description

Generate a concise, ready-to-copy pull request title and description in English.

## Repository guidelines

Read the following files before drafting:

- `AGENTS.md`
- `CONTRIBUTING.md`
- `.github/PULL_REQUEST_TEMPLATE.md`
- `.github/workflows/pull-request.yml`

## Analyze changes

- Review `git diff <base>...HEAD` against the requested base or the remote default branch.
- Unless asked for committed changes only, check `git status --short` and inspect staged, unstaged, and relevant untracked files.

## Draft the PR

- Follow the repository's title rules and PR template exactly.
- Keep each answer to one sentence or short bullets.
- Disclose AI use and the model if known. Only check confirmed items and cite verified issues.
- Report build, test, and lint results. Mark unknown results as `Not verified`.

## Output

Return the title and body in separate code blocks. Note any included local changes outside them.
Do not modify files or publish the PR.
