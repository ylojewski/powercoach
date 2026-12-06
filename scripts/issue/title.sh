#!/usr/bin/env bash

issue_title() {
  local command=$1
  shift
  if [[ $# -ne 1 || ! ${1:-} =~ ^[1-9][0-9]*$ ]]; then
    printf '%s: expected one positive issue number.\nUsage: pnpm %s <issue-number>\nExample: pnpm %s 117\n' \
      "$command" "$command" "$command" >&2
    return 1
  fi

  local remote repo
  if ! git rev-parse --git-dir >/dev/null 2>&1; then
    printf '%s: run this command inside the Git repository for issue #%s.\n' "$command" "$1" >&2
    return 1
  fi
  if ! remote=$(git remote get-url origin); then
    printf '%s: configure the GitHub remote named origin, then retry.\n' "$command" >&2
    return 1
  fi
  local github_origin='^((https?|ssh|git)://([^/@]+@)?github\.com(:[0-9]+)?/|([^/@:]+@)?github\.com:)'
  if [[ $remote =~ $github_origin ]]; then
    repo=${remote#"${BASH_REMATCH[0]}"}
    repo=${repo%/}
    repo=${repo%.git}
  fi
  if [[ ! ${repo:-} =~ ^[a-zA-Z0-9_.-]+/[a-zA-Z0-9_.-]+$ ]]; then
    printf '%s: origin must point to a github.com repository, such as git@github.com:OWNER/REPO.git.\n' "$command" >&2
    return 1
  fi
  if [[ -z ${GITHUB_TOKEN:-} ]]; then
    printf '%s: export GITHUB_TOKEN with read access to issues in %s, then retry.\n' "$command" "$repo" >&2
    return 1
  fi

  local response status hint title
  response=$(curl --silent --show-error --write-out '\n%{http_code}' \
    -H "Authorization: Bearer ${GITHUB_TOKEN}" "https://api.github.com/repos/$repo/issues/$1") || {
    status=$?
    printf '%s: the request for %s#%s failed. See the curl error above.\n' "$command" "$repo" "$1" >&2
    return "$status"
  }
  status=${response##*$'\n'}
  if [[ $status != 200 ]]; then
    case $status in
      401) hint='Check that GITHUB_TOKEN is valid.' ;;
      403) hint='Check token permissions and the GitHub API rate limit.' ;;
      404) hint='Check the issue number and that GITHUB_TOKEN can read this repository.' ;;
      *) hint='Check the repository and the GitHub API status.' ;;
    esac
    printf '%s: GitHub returned HTTP %s for %s#%s. %s\n' "$command" "$status" "$repo" "$1" "$hint" >&2
    return 1
  fi
  if ! title=$(node -p 'JSON.parse(require("node:fs").readFileSync(0, "utf8")).title ?? ""' \
    <<< "${response%$'\n'*}" 2>/dev/null) || [[ -z $title ]]; then
    printf '%s: GitHub returned an unreadable issue or a missing title for %s#%s.\n' "$command" "$repo" "$1" >&2
    return 1
  fi
  if [[ ! $title =~ ^[a-z]+\([a-z]+\):\ .+ ]]; then
    printf '%s: issue #%s has title "%s". Expected "type(scope): description", e.g. "fix(api): handle errors".\n' \
      "$command" "$1" "$title" >&2
    return 1
  fi
  printf '%s\n' "$title"
}
