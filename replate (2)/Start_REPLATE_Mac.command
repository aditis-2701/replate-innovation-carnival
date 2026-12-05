#!/bin/bash
cd "$(dirname "$0")" || exit 1

echo "========================================="
echo "  REPLATE - MacBook Innovation Carnival"
echo "========================================="

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "Node.js is not installed on this Mac yet."
  echo "Please install the LTS version from: https://nodejs.org"
  echo "Then double-click this file again."
  echo ""
  read -p "Press Enter to exit..."
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing packages for first-time setup (takes ~30 seconds)..."
  npm install || {
    echo "Install failed. Check your internet connection and try again."
    read -p "Press Enter to exit..."
    exit 1
  }
fi

echo "Starting REPLATE on http://localhost:3000 ..."
(sleep 2 && open "http://localhost:3000") &
npm run dev
