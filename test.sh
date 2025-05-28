#!/bin/bash

# Define colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
CYAN='\033[0;36m'
RESET='\033[0m' # No color

# Resolve actual workspace names from the wildcard
WORKSPACES=$(find packages/* -maxdepth 0 -type d | sed 's|packages/||' | paste -sd ', ' -)

# Check if an argument is provided
if [ -z "$1" ]; then
  echo -e "${RED}❌ No test specified.${RESET} ${YELLOW}Please select one:${RESET} ${CYAN}${WORKSPACES}${RESET}"
  exit 1
fi

# Validate the input
if echo "$WORKSPACES" | grep -qw "$1"; then
  echo -e "${GREEN}✅ Running tests for workspace:${RESET} ${CYAN}$1${RESET}"
  npm run --workspace="packages/$1" test
else
  echo -e "${RED}❌ Invalid input:${RESET} ${CYAN}$1${RESET}. ${YELLOW}Please select one:${RESET} ${CYAN}${WORKSPACES}${RESET}"
  exit 1
fi
