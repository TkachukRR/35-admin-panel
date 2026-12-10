# Independent audits by Kilo and Copilot

`agent-audit.sh` runs a free external agent, Kilo CLI or GitHub Copilot CLI, as a **read-only** reviewer and saves its report to `.local/reports/` (ignored by Git). It is adapted from `TkachukRR/project-template`.

## Usage

```bash
scripts/agents/agent-audit.sh kilo 12        # audit the changes of PR #12
scripts/agents/agent-audit.sh copilot 12
scripts/agents/agent-audit.sh kilo master    # audit the whole code base on origin/master
scripts/agents/agent-audit.sh copilot master
```

The target is checked out into a temporary detached worktree, so your working copy is not touched. The agent gets no write or shell access. Each run stops after `AGENT_TIMEOUT` seconds (default 900).

Free models make mistakes and report false positives, so check every finding before acting on it.

## Setup (once per machine)

1. Kilo CLI: `npm i -g @kilocode/cli`, then `kilo auth login` (choose Kilo Gateway).
2. Install the Kilo reviewer agent: `mkdir -p ~/.config/kilo/agent && cp scripts/agents/kilo/*.md ~/.config/kilo/agent/`. The agent is named `admin-panel-auditor`, so it does not overwrite the auditors of other repositories.
3. Copilot CLI: `brew install copilot-cli` (or `npm i -g @github/copilot`), then run `copilot` once and sign in with GitHub.
4. GitHub CLI for PR access: `gh auth login`.

## Models

- Kilo: `kilo/kilo-auto/free` by default; override with `KILO_MODEL` (see `kilo models kilo` and pick a `:free` model).
- Copilot: the free plan chooses the model; set `COPILOT_MODEL` only if your plan allows it. Free monthly limits apply.
