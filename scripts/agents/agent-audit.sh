#!/usr/bin/env bash
# Read-only audit by a free external coding agent (Kilo CLI or GitHub Copilot CLI).
#
# Usage: scripts/agents/agent-audit.sh <kilo|copilot> <pr-number|master>
#
#   <pr-number>  audits the changes of that pull request (the PR head).
#   master       audits the whole code base on origin/master.
#
# The target is checked out into a temporary detached worktree, the agent
# reviews it without write or shell access, and the report is saved to
# .local/reports/ (ignored by Git). The temporary worktree is always removed.
#
# Env: KILO_MODEL (default kilo/kilo-auto/free), COPILOT_MODEL (optional),
#      AGENT_TIMEOUT in seconds (default 900).
# Kilo needs the agent from scripts/agents/kilo/admin-panel-auditor.md
# installed in ~/.config/kilo/agent/.
set -euo pipefail
# shellcheck source=lib.sh
source "$(dirname "$0")/lib.sh"

tool="${1:-}"
target="${2:-}"
if [[ ! "$tool" =~ ^(kilo|copilot)$ || ! "$target" =~ ^([0-9]+|master)$ ]]; then
  echo "Usage: $0 <kilo|copilot> <pr-number|master>" >&2
  exit 2
fi

root="$(git rev-parse --show-toplevel)"
out_dir="$root/.local/reports"
mkdir -p "$out_dir"
label="$([[ "$target" == master ]] && echo master || echo "pr${target}")"
report="$out_dir/${tool}-audit-${label}-$(date +%Y%m%d-%H%M%S).md"

wt="$(mktemp -d "${TMPDIR:-/tmp}/agent-audit-${label}-XXXXXX")"
cleanup() {
  git -C "$root" worktree remove --force "$wt" >/dev/null 2>&1 || rm -rf "$wt"
  git -C "$root" worktree prune >/dev/null 2>&1 || true
}
trap cleanup EXIT

checks="bugs and edge cases in the users table, the create/edit/delete form, its validation
and the mock API (errors, duplicate usernames, delays), Angular 22 practices (standalone,
inject(), zoneless change detection, signals, OnPush), TypeScript strictness, accessibility
(labels, contrast, keyboard), tests that miss behavior, unnecessary complexity or
dependencies, secrets, and a README that no longer matches the code."

if [[ "$target" == master ]]; then
  git -C "$root" fetch --quiet origin master
  git -C "$root" worktree add --quiet --detach "$wt" FETCH_HEAD
  title="whole code base (master)"
  prompt="You are auditing the whole code base of this repository (branch master).
The working directory is the repository root. Follow AGENTS.md. Check: ${checks}
Report at most 10 findings, most severe first. For each finding give: file and line,
severity (high/medium/low), the problem, and a one-line fix. If there are no real
problems, say so. This is read-only: do not modify any file and do not run commands."
else
  git -C "$root" fetch --quiet origin "pull/${target}/head"
  git -C "$root" worktree add --quiet --detach "$wt" FETCH_HEAD
  gh pr diff "$target" > "$wt/.pr-${target}.diff"
  title="PR #${target}: $(gh pr view "$target" --json title -q .title)"
  prompt="You are auditing pull request ${title} of this repository.
The working directory is the PR head. The full PR diff is in the file .pr-${target}.diff.
Follow AGENTS.md. Check the changed files for: ${checks}
Report at most 10 findings, most severe first. For each finding give: file and line,
severity (high/medium/low), the problem, and a one-line fix. If there are no real
problems, say so. This is read-only: do not modify any file and do not run commands."
fi

{
  echo "# ${tool} audit: ${title}"
  echo
  echo "- Date: $(date '+%Y-%m-%d %H:%M %Z')"
  echo "- Head: $(git -C "$wt" rev-parse --short HEAD)"
  echo
} > "$report"

rc=0
case "$tool" in
  kilo)
    run_with_timeout "$AGENT_TIMEOUT" kilo run "$prompt" \
      --agent admin-panel-auditor \
      --model "${KILO_MODEL:-kilo/kilo-auto/free}" \
      --dir "$wt" >> "$report" || rc=$?
    ;;
  copilot)
    model_args=()
    [[ -n "${COPILOT_MODEL:-}" ]] && model_args=(--model "$COPILOT_MODEL")
    (cd "$wt" && run_with_timeout "$AGENT_TIMEOUT" copilot -p "$prompt" --silent "${model_args[@]+"${model_args[@]}"}" \
      --deny-tool write --deny-tool shell --no-ask-user) >> "$report" || rc=$?
    ;;
esac

[[ "$rc" -eq 124 ]] && printf '\n**Stopped: time limit of %ss reached.**\n' "$AGENT_TIMEOUT" >> "$report"
echo "Report: $report"
exit "$rc"
