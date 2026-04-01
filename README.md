# Text Vacuum

Extract text from screenshots using Claude AI vision.

Upload screenshots and Text Vacuum uses Claude's vision API to extract all readable text, excluding UI elements. Works across page breaks and app boundaries.

## Features
- Multi-image upload
- AI-powered text extraction via Claude Sonnet
- Copy all extracted text to clipboard
- Undo/clear functionality

## Setup
```bash
npm install
npm run dev
```

## Usage
1. Click "VACUUM SCREENSHOTS"
2. Select one or more screenshot images
3. Text is extracted automatically
4. Click "Copy All" to copy to clipboard

Requires an Anthropic API key configured in the fetch headers.
