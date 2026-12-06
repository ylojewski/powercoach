#!/usr/bin/env bash

source "$(dirname "${BASH_SOURCE[0]}")/title.sh"

issue_commit() {
  local title branch status
  title=$(issue_title issue:commit "$@") || return
  if ! branch=$(git symbolic-ref --quiet --short HEAD); then
    printf 'issue:commit: HEAD is detached. Switch to the issue branch before committing.\n' >&2
    return 1
  fi
  if [[ ! $branch =~ ^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)/[a-z]+/[A-Za-z0-9_-]+$ ]]; then
    printf 'issue:commit: branch "%s" must match type/scope/slug, e.g. fix/api/handle-errors.\n' "$branch" >&2
    printf 'Use a conventional commit type, a lowercase alphabetic scope and a slug containing only letters, digits, "_" or "-".\n' >&2
    return 1
  fi
  git commit -m "$title" -m "Closes #$1"$'\n'"From $branch" || {
    status=$?
    printf 'issue:commit: Git could not create the commit for issue #%s. Check git status and any hook output above.\n' "$1" >&2
    return "$status"
  }
}

[[ "${BASH_SOURCE[0]:-}" != "$0" ]] || issue_commit "$@"
