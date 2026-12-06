#!/usr/bin/env bash

source "$(dirname "${BASH_SOURCE[0]}")/title.sh"

issue_checkout() {
  local title branch status
  title=$(issue_title issue:checkout "$@") || return
  branch=$(printf '%s\n' "$title" | sed -E 's#^([a-z]+)\(([a-z]+)\): #\1/\2/#' | tr '[:upper:] ' '[:lower:]-')
  git switch -c "$branch" || {
    status=$?
    if git show-ref --verify --quiet "refs/heads/$branch"; then
      printf 'issue:checkout: branch "%s" already exists. To use it, run\n  git switch %q\n' "$branch" "$branch" >&2
    else
      printf 'issue:checkout: could not create branch "%s" from issue #%s. See the Git error above.\n' "$branch" "$1" >&2
    fi
    return "$status"
  }
}

[[ "${BASH_SOURCE[0]:-}" != "$0" ]] || issue_checkout "$@"
