#!/bin/bash
# Expo Start Script - Bypasses global Expo CLI issues

echo "Starting Expo development server..."
echo "This script uses the local @expo/cli to avoid global CLI conflicts"
echo ""

# Use the local @expo/cli package directly
npx @expo/cli@latest start --clear

# Alternative if above fails:
# node ./node_modules/@expo/cli/build/bin/cli start
