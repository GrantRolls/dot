# Set up the Cursor CLI key

Use this when you want the [Cursor CLI](https://cursor.com/docs/cli/installation) (`agent`) signed in on the host and in
dev containers.
Bootstrap installs the CLI. The API key stays on the host and never goes in this repo.

## Save the key on the host

1. Create a key in the [Cursor dashboard](https://cursor.com/dashboard/api).
2. Save it to a file only you can read:

   ```bash
   mkdir -p ~/.config/cursor-secrets
   chmod 700 ~/.config/cursor-secrets
   install -m 600 /dev/null ~/.config/cursor-secrets/api_key
   vim ~/.config/cursor-secrets/api_key
   ```

3. Open a new shell. `.exports` loads the file into `CURSOR_API_KEY`, unless the variable is already set.

To keep the key somewhere else, set `CURSOR_API_KEY_FILE` to its path.

## Pass the key to every dev container

Add a read-only mount to your user settings in Cursor or VS Code, then rebuild the container:

```json
"dev.containers.mounts": [
  "source=${localEnv:HOME}/.config/cursor-secrets,target=/run/cursor-secrets,type=bind,readonly"
]
```

## Pass the key to one project only

Skip the mount and add this to the project's `devcontainer.json`.
Set `CURSOR_API_KEY` on the host first, because an empty value can break the login fallback.

```json
"containerEnv": {
  "CURSOR_API_KEY": "${localEnv:CURSOR_API_KEY}"
}
```
