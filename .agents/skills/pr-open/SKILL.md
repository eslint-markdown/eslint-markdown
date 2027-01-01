---
name: pr-open
description: Open a GitHub PR ready for review.
---

# Open a pull request

Run all steps unless the user says otherwise.

1. Check the current branch and target base (remote default unless specified). Return the URL of any matching open PR.
1. Review commits and staged changes. Include unstaged or untracked files only if requested. Stop if there's nothing to submit.
1. On the base branch or a detached HEAD, create a descriptive branch before committing.
1. Commit pending changes in scope per `CONTRIBUTING.md`. Ask only if scope is unclear.
1. Follow `AGENTS.md` for validation and PR requirements. Use `pr-desc` for committed changes only.
1. Push if needed, create the PR with `draft: false`, verify it's ready for review, and return its URL.
