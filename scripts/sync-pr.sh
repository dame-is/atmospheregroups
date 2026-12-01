#!/usr/bin/env bash
# Run by .github/workflows/spec-sync.yml after a clean `pnpm sync`, with the env it sets: commits the
# changes to the spec-sync branch and opens or updates its pull request, or closes it once main has
# them. Falls back to an issue when the repository doesn't let workflows open pull requests.
set -euo pipefail

BRANCH=spec-sync
BASE=main
BOT="github-actions[bot]"
BOT_EMAIL="41898282+github-actions[bot]@users.noreply.github.com"
SYNCED=(proposal lexicons lexicons.json)
export ISSUE_TITLE="The spec sync couldn't open its pull request"

owner=${REPO%%/*}
pr=$(gh api "repos/$REPO/pulls?state=open&base=$BASE&head=$owner:$BRANCH" --jq '.[0].number // empty')
issue=$(gh api "repos/$REPO/issues?state=open&per_page=100" \
  --jq 'map(select(.title == env.ISSUE_TITLE and .pull_request == null))[0].number // empty')

close_issue() {
  if [ -n "$issue" ]; then
    gh api -X PATCH "repos/$REPO/issues/$issue" -f state=closed -f state_reason=completed > /dev/null
    echo "Closed #$issue"
  fi
}

git add -A -- "${SYNCED[@]}"

if git diff --cached --quiet; then
  if [ -n "$pr" ]; then
    gh api "repos/$REPO/issues/$pr/comments" \
      -f body="Main already has everything this took in, so the spec sync closed it ([run]($RUN_URL))." > /dev/null
    gh api -X PATCH "repos/$REPO/pulls/$pr" -f state=closed > /dev/null
    echo "Closed #$pr"
  fi
  close_issue
  echo "Nothing to take in."
  exit 0
fi

commit=$(sed -n 's/.*"commit": "\([0-9a-f]*\)".*/\1/p' proposal/source.json)
spec=$(git diff --cached --quiet -- proposal || echo yes)
lexicons=$(git diff --cached --quiet -- lexicons lexicons.json || echo yes)
if [ -n "$spec" ] && [ -n "$lexicons" ]; then
  title="Take in the spec at ${commit:0:7} and the published lexicons"
elif [ -n "$spec" ]; then
  title="Take in the spec at ${commit:0:7}"
else
  title="Take in the published lexicons"
fi

git -c user.name="$BOT" -c user.email="$BOT_EMAIL" commit -q -m "$title" -m "Made by the spec sync: $RUN_URL"

# An open pull request whose branch someone else has committed to, such as a fix for the build,
# is theirs now; force-pushing would throw their work away.
if [ -n "$pr" ] && git fetch -q origin "$BRANCH"; then
  others=$(git log --format=%an "origin/$BASE..FETCH_HEAD" | grep -vxF "$BOT" || true)
  if [ -n "$others" ]; then
    echo "::notice::#$pr has commits from someone else, so the sync leaves its branch alone. Once it's merged or closed, the next run takes in whatever is left."
    exit 0
  fi
  # Same changes: leave the branch be, but still refresh the checks below, since main may have
  # moved on under it.
  if git diff --quiet FETCH_HEAD HEAD -- "${SYNCED[@]}"; then same=yes; fi
fi

if [ -z "${same:-}" ]; then git push -q --force origin "HEAD:refs/heads/$BRANCH"; fi

body=$(mktemp)
{
  cat "$SUMMARY"
  echo
  echo "### Checks"
  echo
  if [ "$BUILD" = pass ]; then
    echo '`pnpm check`, `pnpm typecheck` and `pnpm build` passed.'
  else
    echo "\`pnpm check\`, \`pnpm typecheck\` or \`pnpm build\` failed, so this needs a fix before it merges. Commit it to the \`$BRANCH\` branch. \`docs/proposal.md\` says what an update to the spec can break. The end of the log:"
    echo
    echo '```text'
    tail -n 40 "$BUILD_LOG"
    echo '```'
  fi
  echo
  echo "---"
  echo
  echo "Opened by the spec sync ([run]($RUN_URL)), which runs daily and from the Actions tab. While this is open, each run updates it, and closes it if main gets these changes another way. Once someone else commits to \`$BRANCH\`, the sync leaves the branch alone."
} > "$body"

if [ -n "$pr" ]; then
  gh api -X PATCH "repos/$REPO/pulls/$pr" -f title="$title" -F body=@"$body" > /dev/null
  echo "Updated #$pr"
  close_issue
  exit 0
fi

if out=$(gh api "repos/$REPO/pulls" -f title="$title" -f head="$BRANCH" -f base="$BASE" \
  -F body=@"$body" --jq .number 2>&1); then
  echo "Opened #$out"
  close_issue
  exit 0
fi

echo "$out"
if ! grep -q "not permitted to create" <<< "$out"; then exit 1; fi

# The repository doesn't let workflows open pull requests, so say so where people will see it.
note=$(mktemp)
{
  echo "The spec sync pushed its changes to \`$BRANCH\`, but GitHub doesn't let workflows open pull requests in this repository. [Open it by hand](https://github.com/$REPO/compare/$BASE...$BRANCH?expand=1), or turn on Settings, Actions, General, \"Allow GitHub Actions to create and approve pull requests\" so the next run can. This issue closes itself once there's a pull request."
  echo
  cat "$body"
} > "$note"
if [ -n "$issue" ]; then
  gh api -X PATCH "repos/$REPO/issues/$issue" -F body=@"$note" > /dev/null
  echo "Updated #$issue"
else
  gh api "repos/$REPO/issues" -f title="$ISSUE_TITLE" -F body=@"$note" --jq '"Opened #\(.number)"'
fi
