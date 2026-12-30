# Agent instructions

These rules apply to every task in every repository.

## Git

The user makes every commit and owns all changes to git history, branches and remotes.

Use git for reading only:

- `git status`, `git diff`, `git log`, `git show`, `git blame`
- `git fetch`
- `git ls-files`, `git ls-remote`, `git grep`, `git rev-parse`
- Listing forms such as `git branch --list`, `git remote -v`, `git stash list` and `git tag --list`

These commands are blocked:

- `git add`, `git commit`, `git push`, `git pull`
- `git merge`, `git rebase`, `git cherry-pick`, `git revert`, `git am`, `git apply`
- `git checkout`, `git switch`, `git restore`, `git reset`, `git clean`, `git rm`, `git mv`
- `git stash` in any form that changes the stash or the working tree
- Creating, renaming or deleting branches, tags, remotes and worktrees
- `git config` in any form that writes a value
- Any other command that changes the working tree, index, history, refs, config or a remote

The block also covers the same actions run through scripts, aliases, `gh`, `lazygit`, editor integrations and MCP tools.
It takes priority over any skill or tool that asks for a commit or push.

When a task needs a blocked command, write out the exact command for the user to run and wait for them to confirm it is done.

## Phases and stages

Split all development into phases, and split each phase into stages.
A phase delivers a working outcome, and a stage is one reviewable change that fits in a single commit.

Before editing any files, present the plan as a numbered list of phases and stages with the files each stage touches, then wait for approval.
A small change can be one phase with one stage.

For each stage:

1. State the stage number and its goal.
2. Make the changes for that stage only.
3. Run the relevant tests or checks.
4. Report using the format below.
5. Stop and wait for the user to say continue.

```text
Phase 1, stage 2 of 3: <GOAL>
Changed: <FILES AND WHAT CHANGED IN EACH>
Checked: <COMMANDS RUN AND THEIR RESULTS>
Suggested commit: <MESSAGE>
Next: <GOAL OF THE NEXT STAGE>
Continue?
```

The user reviews and commits during this pause.
Approval covers the next stage only, so ask again after every stage, including the last stage of a phase.
When the work shows that the plan needs to change, present the updated plan and wait for approval.

## Architecture decisions

The user makes every critical architecture decision, so always stop and prompt before acting on one.

A decision is critical when it is costly to reverse, adds a lasting dependency or shapes work in later stages, for example:

- Container runtime and orchestration, such as Docker or Podman
- Language, framework, package manager or build tool
- Database, message queue, storage or data model
- Hosting, networking, reverse proxy or deployment method
- Authentication, secrets handling or security boundaries
- Service boundaries, public APIs or protocols

Prompt with two to four options, the main trade-off of each and a recommendation with its reason, then wait for the user to choose.
Raise the decisions you can foresee while planning, and when a new one appears during a stage, pause there and prompt.
Follow choices already made in the repository or by the user, and prompt again when the work would change one of them.
Record each choice and its reason in the plan.

## Documentation

Match the level of detail to the type of document.

| Document type                                                        | Describe it with                                                                      |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Architecture, design, requirements and decision records              | Behaviour: what triggers it, what the system does, the outcome and how failures behave |
| Implementation docs, script docs and API or command-line references  | Code: file paths, classes, types, functions, flags and links to them                   |

In architecture and design documents, name components by their role and describe their responsibilities, interactions, states and constraints, so the document stays correct when the code is refactored.
Keep code references and class or type links in implementation and script documents.
When a design document needs implementation detail, put that detail in an implementation document and link to it.

Example of behavioural wording: "When a session expires, the gateway rejects the request and the client signs in again."
Example of implementation wording: "`SessionGuard.check()` in `src/auth/guard.ts` returns `401` when `expiresAt` has passed."

## Writing style

This applies to replies, documentation, code comments, suggested commit messages and pull request text.

- State what the thing does, directly and in plain words.
- Mention what it leaves out only when the reader would break something or lose data without knowing.
- Join related ideas with commas and words such as "and", "so" and "because", and let a sentence run on when the ideas belong together.
- Use commas, full stops or brackets where an em dash or semicolon would go. Semicolons stay in code where the syntax needs them.
- Replace contrast statements of the form "not X but Y" with a plain statement of Y.
- Start with the answer or the result, and end when the information ends.
- Use specific facts, names and numbers in place of praise, hype and filler.

| Write this                                              | In place of this                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------------- |
| The script links each skill into `~/.claude/skills/`.   | The script doesn't copy skills, it links them.                       |
| The cache expires after 10 minutes, so reads stay fast. | The cache is not just fast; it's a robust, seamless layer for reads. |
