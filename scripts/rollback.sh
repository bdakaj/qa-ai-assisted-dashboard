#!/bin/bash
# Roll back to the previous release (or a given tag) and health-check it.
#   scripts/rollback.sh <env> [<tag>]
exec "$(dirname "$0")/deploy.sh" "${1:?usage: scripts/rollback.sh <env> [<tag>]}" --rollback ${2:+"$2"}
