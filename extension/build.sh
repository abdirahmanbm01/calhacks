#!/bin/bash
# Build script for Chrome extension

echo "Building PROJECT_NAME Extension..."

# Clean previous build
rm -rf dist
mkdir -p dist

# Copy manifest
cp manifest.json dist/

# Copy icons (create placeholders if not exist)
mkdir -p dist/icons
if [ ! -f "icons/icon16.png" ]; then
  # Create placeholder icon files (in production, use actual icons)
  echo "Creating placeholder icons..."
  # For now, just create empty files - in production use actual PNG files
  touch dist/icons/icon16.png
  touch dist/icons/icon48.png
  touch dist/icons/icon128.png
fi
cp -r icons/* dist/icons/ 2>/dev/null || true

# Bundle JavaScript files using simple concatenation (since no JSX transform needed for build)
echo "Bundling background worker..."
cat src/shared/storage.js src/shared/mockCards.js src/shared/mockPromos.js src/shared/rewardEngine.js src/background/serviceWorker.js > dist/background.js

echo "Bundling content script..."
cat src/content/checkoutDetector.js src/content/overlayManager.js src/content/index.js > dist/content.js

# Copy content CSS
cp src/content/content.css dist/content.css

# Copy popup files
echo "Copying popup..."
mkdir -p dist/popup
cp src/popup/index.html dist/popup.html
cp src/popup/popup.js dist/popup.js
cp src/popup/popup.css dist/popup.css

# Copy options files  
echo "Copying options..."
mkdir -p dist/options
cp src/options/index.html dist/options.html
cp src/options/options.js dist/options.js
cp src/options/options.css dist/options.css

# Note: For production, we'd use Vite or another bundler to:
# - Transform JSX/React
# - Minify code
# - Bundle dependencies
# - Handle imports properly

echo "✓ Build complete! Extension ready in ./dist/"
echo ""
echo "To load in Chrome:"
echo "1. Open chrome://extensions/"
echo "2. Enable 'Developer mode'"
echo "3. Click 'Load unpacked'"
echo "4. Select the 'dist' folder"
