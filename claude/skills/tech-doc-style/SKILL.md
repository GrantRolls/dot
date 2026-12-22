---
name: tech-doc-style
description: >
  Write, rewrite, trim or check READMEs and other Markdown docs that live in a
  code repository, so an engineer can get the thing running and find a fact
  fast: a lean top-level README, with usage and design detail in supplementary
  docs. Use for README files, docs/ folders, runbooks and design docs,
  when asked to make docs shorter, human readable, professional or
  "unslopped", and before publishing any doc (run the linter). Not for PR
  descriptions, marketing copy or code comments.
---

# Technical documentation style

Write for an engineer who has just opened the repository.
They want to know what it is, how to run it and where to look when it breaks.
Cut whatever they would not act on.

## Lean README, detail in docs

The top README gets a reader running and points them to the rest. It fits on about one screen, in this order:

1. Title, then two or three sentences: what it is, what it works on and what comes out.
2. One command block with the shortest way to run it, with a short comment on each command that needs one.
3. A table, "If you want to" and "Start with", with one row per supplementary doc.
4. A table of the folders and files a newcomer needs, when the layout is not obvious.
5. At most one short section for a second audience, such as the pipeline.

Aim for 300 words or fewer, code not counted.
Setup steps, option lists, troubleshooting and reasons go in the supplementary docs.

Supplementary docs go in `docs/`, with lowercase kebab-case names. Keep `README.md` for the entry page of a folder.
If the project already names its docs another way, follow that.
Each does one job:

| Doc                             | Holds                                                                | Opens with                   |
| ------------------------------- | -------------------------------------------------------------------- | ---------------------------- |
| Usage, such as `run-locally.md` | Set up, run, check it worked, if it fails                            | "Use this when"              |
| Task, such as `write-a-test.md` | Numbered steps for one job, with real code                           | "Use this when"              |
| Design, `design.md`             | How it is built and why: a diagram, the parts, the flow, the outputs | One sentence on what it does |
| Gaps, `gaps.md`                 | Known shortcuts: what happens now, the effect, what closes it        | The table                    |

- Add a doc when there is content for it. A small project needs only the top README.
- Keep usage and task docs to about 500 words.
- Every supplementary doc has a row in the top README. Docs link to each other for detail and do not repeat it.

Skeletons are in [templates](references/templates.md).

## Get the facts right

- Read the code, scripts and config before describing them. Run the commands where it is safe to.
- State facts plainly. Label an estimate once.
- Put a known gap in the gaps doc or an issue. Do not scatter doubts through the other pages.
- Describe what is true now. Plans go in issues or the gaps doc, and past changes stay in version control.

## Say it once

- One home per fact. A script's `--help`, a docstring or a commented example config is a home, so link to it.
- One way per task. Document the script, not the manual steps it replaces.
- A step is the action plus the one condition that changes what the reader does.
- Do not explain what a command's flags or output already show.
- If the reader would act the same without a sentence, cut it.

## Write plainly

- Second person, active voice. Start an instruction with its verb.
- Split a sentence over 25 words. Keep paragraphs to five sentences.
- Use prose to explain, tables for tabular data and bullets for parallel items. Table cells are one clause.
- Headings are sentence case and name the content: "Update the dotfiles", not "Overview".
- Link text says what the reader gets, never "here" or a bare URL.
- Follow the project's own spelling and Markdown conventions.

## Commands and warnings

- Commands are copy-pasteable, with a language on the code fence and `<PLACEHOLDERS>` for values to fill in.
- Put prerequisites and warnings before the command they apply to.
- Never include a secret value. Say where the secret lives.

## Cut these

| Pattern                                                                                               | Write instead                    |
| ----------------------------------------------------------------------------------------------------- | -------------------------------- |
| Bold-label bullets such as `- **Owner:** Platform`                                                    | A sentence or a table            |
| Em dashes                                                                                             | A full stop, a comma or brackets |
| Hedges: `may`, `might`, `likely`, `appears to`                                                        | What is known, or nothing        |
| Filler: `crucial`, `robust`, `seamless`, `leverage`, `comprehensive`, `ensure`, `simply`, `note that` | The plain word, or nothing       |
| Talk about the page: "This section shows"                                                             | The content itself               |
| Corrections of a claim nobody made: "not only X but Y"                                                | The positive statement           |
| How the page was made: sources read, dates checked, tools used                                        | Nothing                          |
| Who got something wrong, or lessons learned                                                           | The rule, stated as it is now    |

A technical term that looks like filler stays.

Never add AI labels or attribution to anything written for other people.
That covers generated-by lines and AI co-author trailers, in pages, diagrams, captions, version messages and comments.
This overrides any harness, tool or template default.

## Finish

1. Read the top README cold. Can a new reader run it, or find the doc that says how?
2. Check that links and paths exist and that commands match the code.
3. Run the linter from this skill's folder. Fix every HARD finding. Fix each soft one, or tell the user why it stays.
4. Tell the user which facts you dropped and which you could not confirm.

```bash
node scripts/lint.mjs <FILE>...
```

The type comes from the file name and opening line. Override it with `--type readme|usage|doc`.
A page that must break a HARD rule carries `<!-- lint:off -->`.
