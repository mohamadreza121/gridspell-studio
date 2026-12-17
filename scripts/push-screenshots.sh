#!/usr/bin/env bash
# Each capture job creates one local commit on main. Other bots may finish
# during capture, or even between the fetch and the push.
set -euo pipefail

for attempt in 1 2 3; do
  git fetch origin main
  upstream=$(git rev-parse FETCH_HEAD)
  if ! git merge-base --is-ancestor HEAD^ "$upstream"; then
    echo "Unexpected main history. Refusing to publish screenshots." >&2
    exit 1
  fi
  if ! git rebase "$upstream"; then
    git rebase --abort
    echo "Conflicting screenshot changes. Run a fresh capture on main." >&2
    exit 1
  fi
  if git push origin HEAD:refs/heads/main; then
    exit 0
  fi
  # Only retry a concurrent update. Permission and policy failures must surface.
  if [[ $(git ls-remote --exit-code origin refs/heads/main | cut -f1) == "$upstream" ]]; then
    exit 1
  fi
done

echo "Main kept advancing during screenshot publication." >&2
exit 1
