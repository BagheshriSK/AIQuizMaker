# AI Quiz Maker - Chrome Extension

A Chrome Extension (Manifest V3) that generates 3 multiple-choice questions from selected text on any webpage and lets you check answers inside the popup.

## Features

- **Right-click context menu**: "Generate Quiz from Selection"
- **Toolbar popup button**: "Use page selection" - generates quiz from selected text or first 2,000 characters of page content
- **Exactly 3 questions** with 4 options each (A–D), one correct answer, and explanations
- **Interactive grading**: Highlights correct/incorrect answers, shows explanations, and displays final score
- **Options page**: Save OpenAI-compatible API key and configure settings (model, temperature)
- **Offline fallback mode**: Generate simple keyword-based questions locally when API is unavailable
- **Lightweight**: No analytics, minimal permissions, all AI calls in background service worker

## Installation

### Method 1: Load Unpacked Extension (Development)

1. **Download or clone** this repository to your local machine
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer mode** (toggle in the top-right corner)
4. **Click "Load unpacked"** and select the AI Quiz Maker folder
5. **Set up your API key** (see Configuration section below)

### Method 2: Chrome Web Store (Coming Soon)

*This extension will be available on the Chrome Web Store once published.*

## Configuration

### API Key Setup

1. **Click the extension icon** in your browser toolbar
2. **Click "Options"** or right-click the extension icon → Options
3. **Enter your OpenAI API key** in the API Key field
4. **Configure additional settings** (optional):
   - **API Endpoint**: Default is OpenAI, but supports custom OpenAI-compatible APIs
   - **Model**: Choose between GPT-4o Mini (recommended), GPT-4o, GPT-4 Turbo, or GPT-3.5 Turbo
   - **Temperature**: Control creativity vs. consistency (0.0-0.7)
   - **Offline Fallback**: Enable to generate simple questions locally when API is unavailable
5. **Click "Save Settings"**

### Getting API Keys

#### Option 1: Google Gemini (FREE!)
1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Click "Get API Key"
4. Create a new API key
5. Copy the key (starts with "AIza") and paste it into the extension options
6. Select "Google Gemini" as your API provider

#### Option 2: OpenAI (Paid)
1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to [API Keys](https://platform.openai.com/api-keys)
4. Click "Create new secret key"
5. Copy the key (starts with "sk-") and paste it into the extension options
6. Select "OpenAI" as your API provider

## Usage

### Method 1: Right-click Context Menu

1. **Select text** on any webpage
2. **Right-click** and choose "Generate Quiz from Selection"
3. **Click the extension icon** to view the generated quiz
4. **Answer the questions** by selecting A, B, C, or D
5. **Click "Check Answers"** to see your score and explanations

### Method 2: Extension Popup

1. **Click the extension icon** in your browser toolbar
2. **Click "Use page selection"**
   - If text is selected: Uses the selected text
   - If no text selected: Uses first 2,000 characters of page content
3. **Answer the questions** and **check your results**

### Keyboard Shortcuts

- **Enter**: Generate quiz (initial state) or check answers (quiz state)
- **Escape**: Reset to initial state

## Technical Details

### Architecture

- **Manifest V3**: Uses the latest Chrome extension format
- **Background Service Worker**: Handles API calls and context menu creation
- **Content Script**: Extracts text from web pages
- **Popup Interface**: Quiz display and grading UI
- **Options Page**: Settings and API key management

### Permissions

- `storage`: Save user settings and API keys
- `activeTab`: Access current tab for text extraction
- `scripting`: Inject content script on web pages
- `contextMenus`: Create right-click context menu
- `<all_urls>`: Work on any webpage

### Data Handling

- **API Key**: Stored locally in Chrome's sync storage
- **Settings**: Saved locally and synced across devices (if Chrome sync is enabled)
- **Quiz Results**: Temporarily cached in session storage
- **Selected Text**: Sent only to AI API when generating quiz
- **No Analytics**: No tracking or data collection

### Supported Pages

Works on most web pages including:
- Static websites
- Single Page Applications (SPAs)
- News articles
- Blog posts
- Documentation sites

**Excluded Pages**: Chrome internal pages (`chrome://`, `about:`) and Chrome Web Store

## API Compatibility

The extension supports multiple AI providers:

- **Google Gemini**: Free tier with 60 requests/minute, 1M tokens/day
- **OpenAI API**: GPT models (paid)
- **Custom APIs**: Any OpenAI-compatible endpoint
- **Local Models**: Self-hosted OpenAI-compatible services

### JSON Schema

The AI must return exactly this JSON structure:

```json
{
  "questions": [
    {
      "question": "string",
      "choices": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "answer": "A|B|C|D",
      "explanation": "string"
    },
    { ... },
    { ... }
  ]
}
```

## Troubleshooting

### Common Issues

**"Please set your API key" Error**
- Go to extension Options and enter your OpenAI API key
- Or enable "Offline fallback mode" for local question generation

**"Failed to generate quiz" Error**
- Check your internet connection
- Verify your API key is correct
- Check if you have sufficient API credits
- Try a different model in Options

**"No readable content found" Error**
- Select specific text on the page
- Try refreshing the page and selecting text again
- Some pages may not be compatible

**Extension not working on certain sites**
- Some sites block content scripts for security
- Try selecting text manually and using right-click context menu
- Chrome internal pages are not supported

### API Rate Limits

If you encounter rate limit errors:
- Wait a few minutes before trying again
- Consider upgrading your OpenAI plan
- Use offline fallback mode for testing

### Performance

- Quiz generation typically takes 2-5 seconds
- Large text selections are automatically trimmed to 2,000 characters
- Extension uses minimal memory and CPU resources

## Development

### File Structure

```
AIQuizMaker/
├── manifest.json          # Extension configuration
├── background.js          # Service worker
├── content.js            # Content script
├── popup.html            # Popup interface
├── popup.css             # Popup styles
├── popup.js              # Popup logic
├── options.html          # Options page
├── options.css           # Options styles
├── options.js            # Options logic
├── icons/                # Extension icons
│   ├── icon16.svg
│   ├── icon48.svg
│   └── icon128.svg
├── README.md             # This file
└── test.md               # Testing checklist
```

### Building from Source

1. Clone the repository
2. No build process required - it's vanilla JavaScript
3. Load as unpacked extension in Chrome
4. Make changes and reload the extension in `chrome://extensions/`

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly (see `test.md`)
5. Submit a pull request

## Privacy Policy

**Data Collection**: This extension does not collect, store, or transmit any personal data.

**API Usage**: Your selected text is sent only to the AI service when you request a quiz generation. This is necessary for the extension to function.

**Local Storage**: Settings and API keys are stored locally in your browser using Chrome's storage APIs.

**No Tracking**: No analytics, tracking, or telemetry is performed.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues, feature requests, or questions:

1. Check the troubleshooting section above
2. Review the test checklist in `test.md`
3. Create an issue on GitHub
4. Contact the maintainer

## Changelog

### Version 1.0.0
- Initial release
- OpenAI API integration
- Context menu support
- Popup quiz interface
- Options page with settings
- Offline fallback mode
- Responsive design
- Error handling and validation

## Known Limitations

- Requires internet connection for AI-generated quizzes
- Some websites may block content script injection
- Chrome internal pages are not supported
- Maximum 2,000 characters for text input
- Exactly 3 questions with 4 options each (by design)

---

**Made with ❤️ for learners and educators**
