#!/bin/bash
echo "========================================================"
echo "  Starting SmartInv Analytical System"
echo "========================================================"
echo ""
cd "$(dirname "$0")"

if [ ! -d "node_modules" ]; then
    echo "Installing system dependencies for first run..."
    npm install
    echo "Dependencies installed successfully."
    echo ""
fi

echo "Opening application in default web browser..."
if which xdg-open > /dev/null; then
  (sleep 2 && xdg-open http://localhost:3000) &
elif which open > /dev/null; then
  (sleep 2 && open http://localhost:3000) &
fi

echo "Launching SmartInv local engine..."
npm run dev
