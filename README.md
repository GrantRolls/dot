# Dotfiles

Default packages and settings for Debian and Ubuntu machines, including dev containers.
Bootstrap copies them to your home directory and installs packages.

[A guide on dotfiles](https://dotfiles.github.io/)

[Inspired-by and built-upon](https://github.com/mathiasbynens/dotfiles)

You need `git`, `bash` and `sudo` access.
Bootstrap overwrites files of the same name in your home directory.

## Installation

**Warning:** If you want to give these dotfiles a try, you should first fork this repository, review the code, and remove things you don’t want or need.

```bash
git clone git@github.com:.../dot.git ~/dot
cd ~/dot && source bootstrap.sh                # add --claude for the Claude CLI and skills
```

To update, pull and run it again:

```bash
cd ~/dot && git pull && source bootstrap.sh
```

| Folder or file                                  | Holds                                                      |
| ----------------------------------------------- | ---------------------------------------------------------- |
| `bootstrap.sh`                                  | The copy to your home directory, and its flags             |
| `dotsInstallPackages`                           | The tools to install                                       |
| `.bash_profile`                                 | Shell start-up, which loads the files below                |
| `.path`, `.bash_prompt`, `.exports`, `.aliases` | Shell settings                                             |
| `.config/starship.toml`                         | The prompt                                                 |
| `.my-gitconfig`                                 | Git settings. Copied, but not included from `~/.gitconfig` |
| `claude/skills/`                                | Claude Code skills                                         |
| `claude/AGENTS.md`                              | Agent instructions for every repo                          |
| `claude/settings.json`                          | Claude Code global rules            |

## Settings to keep out of this repo

Put them in `~/.extra`. The shell loads it last, so it overrides the settings here:

```bash
git config --global user.name "<NAME>"
git config --global user.email "<EMAIL>"
```

Based on [Mathias Bynens' dotfiles](https://github.com/mathiasbynens/dotfiles).
