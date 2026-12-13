#!/bin/sh
# Keeps a local, read-only clone of the rules source current, for the doors of tools on this computer.
# First time:  sh sync.sh <owner/repository>     Later:  sh sync.sh
# It only pulls. It never pushes or edits rules; changes go through a change request.
set -eu

DIR="${AI_RULES_DIR:-$HOME/ai-rules}"

if [ ! -d "$DIR/.git" ]; then
  if [ "$#" -lt 1 ]; then
    echo "No rules clone at $DIR yet. Run: sh sync.sh <owner/repository>" >&2
    exit 1
  fi
  git clone --quiet "https://github.com/$1" "$DIR"
  echo "Cloned the rules to $DIR"
  exit 0
fi

if [ -n "$(git -C "$DIR" status --porcelain)" ]; then
  echo "The rules clone at $DIR has local edits. Don't edit the copy: propose the change in the source," >&2
  echo "then discard the local edits (git -C \"$DIR\" checkout -- .) and run this again." >&2
  exit 1
fi

git -C "$DIR" pull --quiet --ff-only
echo "Rules up to date: $(git -C "$DIR" log -1 --format='%cs %s')"
