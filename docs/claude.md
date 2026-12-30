# Set up Claude

Use this when you want the Claude CLI and your skills on a machine or in a dev container, or want to add a skill to
this repo.

## Install the CLI and skills

Bootstrap leaves both out unless you pass `--claude`:

```bash
cd ~/dot && source bootstrap.sh --claude
```

This links each folder in `claude/skills/` into `~/.claude/skills/`, and links `claude/AGENTS.md` to
`~/.claude/CLAUDE.md`, which Claude Code loads in every session.
Keep the clone in place, because the links point to it.
An edit made through either path shows up in `git status`.

It also adds the deny rules in `claude/settings.json` to `~/.claude/settings.json` and keeps your other settings.

Run `claude` and sign in the first time.

## Change the deny rules

To add a rule, edit `claude/settings.json` and run the command above again.
To remove a rule, delete it from both `claude/settings.json` and `~/.claude/settings.json`.

## Add a skill

1. Create `claude/skills/<SKILL_NAME>/SKILL.md`.
2. Run the command above again.

Do not add skills that another tool installs, such as `twg`.

## If a link is skipped

Bootstrap does not replace a real folder in `~/.claude/skills/`.
Move that folder out of `~/.claude/skills/`, then run bootstrap again.
The same applies to a real file at `~/.claude/CLAUDE.md`.
