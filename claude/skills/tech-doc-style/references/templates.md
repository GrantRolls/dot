# Templates

Leave out any section the page does not need.

## Top README

````markdown
# <Project name>

<What it is and what it works on.>
<What comes out of it.>

```bash
<command to install>
<command to run>         # <what it does, or what it needs>
```

| If you want to                 | Start with                             |
| ------------------------------ | -------------------------------------- |
| Set it up and run it           | [Run <project>](docs/run-locally.md)   |
| <Do a common job>              | [<Verb phrase>](docs/<verb-phrase>.md) |
| Understand how it is built     | [<Project> design](docs/design.md)     |
| See what is missing or stubbed | [<Project> gaps](docs/gaps.md)         |

| Folder or file        | Holds                                   |
| --------------------- | --------------------------------------- |
| `src/`                | <One clause>                            |
| `config.example.toml` | <The settings to copy to `config.toml`> |
````

## Usage

````markdown
# <Run the project by hand>

Use this when <the situation>.

## Set up

Once per machine.

1. <One action.>

   ```bash
   <command>
   ```

## Run

```bash
<command>
```

<How to stop it, and anything that surprises a first-time user.>

## Check it worked

<What the reader sees, and where the output goes.>

## If it fails

| You see     | Do this |
| ----------- | ------- |
| `<message>` | <Fix>   |
````

A task doc has the same opening, then only the numbered steps.
A runbook has the usage sections, plus when to stop and which team to call.

## Design

````markdown
# <Project> design

<One sentence on what it does.>

## <The setting: what surrounds it>

```text
<diagram>
```

## <The parts>

<What each part does, what it depends on, and the reason for any surprising choice.>

## <What happens in a run or request>

1. <Step, in order.>

## <Outputs>

| File | Holds |
| ---- | ----- |
````

## Gaps

```markdown
# <Project> gaps

| Gap | What happens now | Effect | Closes when |
| --- | ---------------- | ------ | ----------- |
```
