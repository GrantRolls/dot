#!/usr/bin/env bash

USER=$(id -un)
USER_GROUP=$(id -gn)

pull=false
branch="main"
claude=false

while [[ $# -gt 0 ]]; do
    case $1 in
	--pull | -p)
		pull=true
		shift
		;;

	--branch | -b)
		branch=$2
		shift 2
		;;

	--claude | -c)
		claude=true
		shift
		;;
	esac
done

cd "$(dirname "${BASH_SOURCE}")"

function installDependencies() {
	echo "Installing Dependencies"
	sudo apt-get update
	if ! sudo apt-get install -y git rsync curl jq; then
		echo "Failed to install dependencies"
		exit 1
	fi
}

function dotsUpdate {
	branch=$1
	pull="${2:-false}"

	if git rev-parse --verify "$branch" >/dev/null 2>&1; then
		git checkout "$branch"
	fi

	if [ "$pull" = true ]; then
		echo "Pulling latest of $branch"
		git pull origin $branch
	fi
}

function syncDotfiles() {
	echo "Syncronising dotfiles to $HOME"

	rsync --exclude ".git/" \
		--exclude ".DS_Store" \
		--exclude ".osx" \
		--exclude "bootstrap.sh" \
		--exclude "dotsInstallPackages" \
		--exclude "dotsUpdate" \
		--exclude "README.md" \
		--exclude "/claude/" \
		--exclude "/docs/" \
		--exclude "LICENSE-MIT.txt" \
		-avh --no-perms . $HOME
	echo "dotfiles have been synced!"
}

# Link each skill on its own, so skills from other sources in ~/.claude/skills are left alone.
function linkClaudeSkills() {
	local skill target
	mkdir -p "$HOME/.claude/skills"
	for skill in "$PWD"/claude/skills/*/; do
		skill="${skill%/}"
		target="$HOME/.claude/skills/$(basename "$skill")"
		if [ -e "$target" ] && [ ! -L "$target" ]; then
			echo "⚠️ Skipped $target: a real directory is already there"
			continue
		fi
		ln -sfn "$skill" "$target"
		echo "Linked $target"
	done
}

# Link the global agent instructions to the path Claude Code loads in every session.
function linkClaudeInstructions() {
	local target="$HOME/.claude/CLAUDE.md"
	mkdir -p "$HOME/.claude"
	if [ -e "$target" ] && [ ! -L "$target" ]; then
		echo "⚠️ Skipped $target: a real file is already there"
		return
	fi
	ln -sfn "$PWD/claude/AGENTS.md" "$target"
	echo "Linked $target"
}

# Add the deny rules from claude/settings.json to the user settings, keeping everything already there.
function mergeClaudeSettings() {
	local rules="$PWD/claude/settings.json"
	local target="$HOME/.claude/settings.json"
	local current='{}' merged
	mkdir -p "$HOME/.claude"
	if [ -s "$target" ]; then
		current=$(cat "$target")
	fi
	if ! merged=$(jq --slurpfile new "$rules" \
		'(.permissions.deny // []) as $old | .permissions.deny = $old + ($new[0].permissions.deny - $old)' <<<"$current"); then
		echo "⚠️ Skipped $target: could not merge the deny rules"
		return
	fi
	printf '%s\n' "$merged" >"$target"
	echo "Merged deny rules into $target"
}

function updateGitconfig() {
	
PERSONAL_GITCONFIG=".my-gitconfig"
TARGET_GITCONFIG="$HOME/.gitconfig"
INCLUDE_LINE="[include]\n\tpath = ~/${PERSONAL_GITCONFIG}"

# # Check if .gitconfig exists and if it already includes the personal config
# if [ -f "$TARGET_GITCONFIG" ]; then
#     if ! grep -q "path = ~/my-personal.gitconfig" "$TARGET_GITCONFIG"; then
#         echo -e "\n$INCLUDE_LINE" >> "$TARGET_GITCONFIG"
#         echo "Added include to .gitconfig"
#     else
#         echo "Include already present in .gitconfig"
#     fi
# else
#     # Create .gitconfig with the include if it doesn't exist
#     echo -e "$INCLUDE_LINE" > "$TARGET_GITCONFIG"
#     echo ".gitconfig created with include"
# fi

}

function cleanup {
	sudo apt-get clean && sudo rm -rf /var/lib/apt/lists/*
	unset installDependencies dotsUpdate syncDotfiles linkClaudeSkills linkClaudeInstructions mergeClaudeSettings
}

installDependencies
dotsUpdate

syncDotfiles
if [ "$claude" = true ]; then
	linkClaudeSkills
	linkClaudeInstructions
	mergeClaudeSettings
fi
updateGitconfig
source $HOME/.bash_profile

source dotsInstallPackages
dotsInstallPackages
unset dotsInstallPackages

source $HOME/.bash_profile

cleanup

echo "💪 Bootstrap Complete"
