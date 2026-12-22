# `dt-skill`

dt-skill CLI — install, update, search, and publish agent skills plus OpenClaw packages.

## Install

Requires **Node.js >= 18.17** (works on Node 18 used by Doraemon, and Node 20+).

```bash
# Global install
npm install -g dt-skill

# Or use directly via npx (no install)
npx dt-skill --help

# From this repo (shortcut script at repo root)
node dt-skill/bin/dt-skill.js --help
```

## Registry

Out of the box the CLI talks to the intranet deploy registry:

`http://172.16.100.225:7001`

Override for local Doraemon (`npm run dev` on :7001) or another environment:

```bash
export DT_SKILL_REGISTRY=http://127.0.0.1:7001
# or one-shot
dt-skill --registry http://127.0.0.1:7001 search "query"
```

Priority: `--registry` → `DT_SKILL_REGISTRY` → cached global config → `--site` / `DT_SKILL_SITE` discovery → built-in default.

## Skill Package Installation

When you install a skill package (a parent skill containing multiple child skills), the CLI presents an interactive fuzzy-search multiselect prompt so you can choose which sub-skills to install:

```bash
dt-skill install my-skill-pack
```

Interaction guide:

- **Type to filter**: Start typing to fuzzy-search the list of child skills.
- **Arrow keys**: `↑` / `↓` to move the cursor.
- **Space**: Toggle selection of the focused skill.
- **Enter**: Confirm and install all selected skills.
- **Esc / Ctrl+C**: Cancel the installation.

Selected child skills are installed into individual folders under your skills directory (`<dir>/<child-slug>`).

## Install location

The canonical install dir is `<base>/.agents/skills` (`base` = home for `--global`, project root otherwise). When a target agent declares its own global skills dir, the CLI symlinks there instead:

```bash
dt-skill install my-skill --agent codex --global   # → ~/.codex/skills/my-skill
dt-skill install my-skill --agent cursor --global  # → ~/.cursor/skills/my-skill
```

Codex, Cursor, Gemini CLI, GitHub Copilot, and OpenCode all get their dedicated
global dirs rather than the shared `.agents/skills`.

## Batch upload & update

When publishing a skill, the registry uses the first declared version in this
order: `--version`, root `metadata.json` (`version`), then `SKILL.md` frontmatter
(`version` followed by `metadata.version`). Versions must be valid SemVer. Without
a declaration, a new skill defaults to `0.0.0` and an existing skill keeps its
valid registry version. Re-publishing an individual skill with only a version
change keeps its stored files.

Each skill in a batch resolves its own version. An explicit `--version` applies
to every skill in that upload. A root `metadata.json` excluded by ignore rules
still supplies its version for a single-skill upload.

`upload`/`publish` and `update` accept multiple positional arguments. Each
argument may be a skill slug, a skill folder path, or (for upload) a directory
whose first-level subfolders are each uploaded as a skill. Slugs are deduplicated.

```bash
# Upload three skills individually (slugs resolved from folder names)
dt-skill upload omp-skill zentao-api aaa/bbb-skill

# Upload every first-level skill folder under ./skills
dt-skill upload ./skills

# Update several installed skills (slug or path both work)
dt-skill update omp-skill zentao-api aaa/bbb-skill
```

For upload, `--slug/--name/--fork-of/--description/--migrate-owner` require a
single skill path; batch mode publishes each skill independently via
`/api/v1/skills` (not the `/api/skills/import-file` package route).

## Examples

```bash
dt-skill search "postgres backups"
dt-skill install my-skill-pack
dt-skill pin bear-notes --reason "scanner-flagged while awaiting moderation"
dt-skill update --all
dt-skill update --all --no-input --force
dt-skill update omp-skill zentao-api aaa/bbb-skill   # batch update (slugs or paths)
dt-skill unpin bear-notes
dt-skill skill publish ./my-skill-pack --slug my-skill-pack --name "My Skill Pack" --version 1.2.0 --changelog "Fixes + docs"
dt-skill skill publish ./org-skill --owner openclaw --version 1.2.0 --changelog "Org publish"
dt-skill upload omp-skill zentao-api aaa/bbb-skill   # batch upload multiple skills
dt-skill upload ./skills                              # upload first-level subfolders as skills
dt-skill package explore --family skill
dt-skill package explore --family code-plugin
dt-skill package inspect @openclaw/example-plugin
dt-skill package download @openclaw/example-plugin --tag latest
dt-skill package verify ./example-plugin-1.0.0.tgz --package @openclaw/example-plugin --version 1.0.0
dt-skill package publish openclaw/example-plugin
dt-skill package publish openclaw/example-plugin@v1.0.0
dt-skill package publish https://github.com/openclaw/example-plugin --dry-run
dt-skill package publish ./example-plugin-1.0.0.tgz --dry-run
dt-skill package publish ./example-plugin
```

## Publish code plugins

For ClawPack publish, create the npm-pack tarball yourself and upload that
exact `.tgz`:

```bash
npm pack
dt-skill package publish ./my-plugin-1.0.0.tgz --family code-plugin --dry-run
dt-skill package publish ./my-plugin-1.0.0.tgz --family code-plugin
```

For local plugin folders, start with a dry run:

```bash
dt-skill package publish ./my-plugin --family code-plugin --dry-run
dt-skill package publish ./my-plugin --family code-plugin
```

For code plugins, folder publish builds and uploads a ClawPack artifact from
the package folder. Bundle-plugin folders still use the extracted-file publish
path.

Use `dt-skill package download` to resolve the published artifact through
ClawHub's explicit artifact route. ClawPack downloads are verified against npm
integrity/shasum plus ClawHub SHA-256; legacy package versions still download
as ZIPs.

`code-plugin` packages must declare these `package.json` fields:

- `openclaw.compat.pluginApi`
- `openclaw.build.openclawVersion`

Minimal example:

```json
{
  "name": "@myorg/openclaw-my-plugin",
  "version": "1.0.0",
  "type": "module",
  "openclaw": {
    "extensions": ["./index.ts"],
    "compat": {
      "pluginApi": ">=2026.3.24-beta.2"
    },
    "build": {
      "openclawVersion": "2026.3.24-beta.2"
    }
  }
}
```

`package.json.version` does not replace these OpenClaw-specific fields. Add
`openclaw.compat.minGatewayVersion` and
`openclaw.build.pluginSdkVersion` when you want richer compatibility metadata,
but they are not required for publish.

## GitHub Actions

This repo also provides an official reusable workflow for plugin repos:

- [`.github/workflows/package-publish.yml`](../../.github/workflows/package-publish.yml)

Use `dry_run: true` on pull requests and reserve real publishes for trusted events
such as `workflow_dispatch` or tag pushes with a `CLAWHUB_TOKEN` secret.
For monorepos, pass `source_path` to publish the plugin package folder, for
example `source_path: extensions/codex`.

## Maintainers

The `dt-skill` npm package is released separately from the ClawHub app deploy.

- Release workflow: [`.github/workflows/clawhub-cli-npm-release.yml`](../../.github/workflows/clawhub-cli-npm-release.yml)
- Release model: manual-only, stable tags only (`vX.Y.Z`), with a preflight run before the real publish
- Publish auth: npm trusted publishing through the `npm-release` GitHub environment

## Development

The supported verification flow for this package is package-local:

```bash
bun run --cwd dt-skill test
bun run --cwd dt-skill verify:build
bun run --cwd dt-skill test:artifact
bun run --cwd dt-skill verify
```

`test` runs source tests only. `test:artifact` builds `dist/` and runs a small smoke suite against the built CLI entrypoint.

## Sync (upload local skills)

```bash
# Start anywhere; scans workdir first, then legacy Clawdis/Clawd/OpenClaw/Moltbot locations.
dt-skill sync

# Explicit roots + non-interactive dry-run
dt-skill sync --root ../clawdis/skills --all --dry-run
```

## Defaults

- Registry built-in default: `http://172.16.100.225:7001` (intranet deploy).
- Registry resolution order: `--registry` → `DT_SKILL_REGISTRY` → cached global config → `--site` / `DT_SKILL_SITE` discovery → built-in default.
- Successful resolutions are cached for later commands.
- Workdir: current directory (override via `--workdir` or `DT_SKILL_WORKDIR`).
- Canonical skills dir: `<base>/.agents/skills` (see CLI `--global` / project layout).
