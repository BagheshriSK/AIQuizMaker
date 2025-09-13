# AI Quiz Maker - Testing Checklist

This document provides a comprehensive manual testing plan for the AI Quiz Maker Chrome Extension.

## Pre-Testing Setup

### Environment Preparation
- [ ] Chrome browser (latest version)
- [ ] Developer mode enabled in `chrome://extensions/`
- [ ] Extension loaded as "Load unpacked"
- [ ] Valid OpenAI API key configured in Options
- [ ] Test pages bookmarked (news articles, blog posts, documentation)

### Test Data Preparation
- [ ] Short text sample (< 100 words)
- [ ] Medium text sample (200-500 words)
- [ ] Long text sample (> 1000 words)
- [ ] Text with special characters and formatting
- [ ] Text in different languages (optional)

## Core Functionality Tests

### 1. Extension Installation & Setup
- [ ] Extension loads without errors
- [ ] Context menu "Generate Quiz from Selection" appears
- [ ] Extension icon displays in toolbar
- [ ] Popup opens when clicking extension icon
- [ ] Options page opens when clicking "Options"

### 2. API Configuration
- [ ] Options page displays correctly
- [ ] API key can be entered and saved
- [ ] API endpoint can be customized
- [ ] Model selection works (all options)
- [ ] Temperature slider functions (0.0-0.7)
- [ ] Offline fallback toggle works
- [ ] Settings persist after browser restart
- [ ] "Test API Connection" button works with valid key
- [ ] Error handling for invalid API key

### 3. Text Selection & Context Menu
- [ ] Select text on webpage → right-click → "Generate Quiz from Selection"
- [ ] Quiz generates successfully with selected text
- [ ] Context menu doesn't appear when no text selected
- [ ] Works on different types of websites (news, blogs, docs)
- [ ] Handles text with special characters
- [ ] Works with text in different languages

### 4. Popup Button Functionality
- [ ] Click extension icon → popup opens
- [ ] "Use page selection" button works with selected text
- [ ] "Use page selection" button works with no selection (uses page content)
- [ ] Popup displays loading state during generation
- [ ] Popup shows error state for failures
- [ ] Popup transitions between states correctly

### 5. Quiz Generation
- [ ] Generates exactly 3 questions
- [ ] Each question has exactly 4 options (A, B, C, D)
- [ ] Questions are relevant to the source text
- [ ] Options are properly formatted with A), B), C), D) prefixes
- [ ] One correct answer per question
- [ ] Explanations provided for each question
- [ ] JSON parsing handles malformed responses gracefully

### 6. Quiz Interaction
- [ ] Radio buttons work correctly (only one selection per question)
- [ ] "Check Answers" button is enabled/disabled appropriately
- [ ] Can answer all questions before checking
- [ ] Can change answers before checking
- [ ] Keyboard navigation works (Tab, Enter, Escape)

### 7. Answer Grading & Results
- [ ] Correct answers highlighted in green
- [ ] Incorrect answers highlighted in red
- [ ] Score calculation is accurate (X / 3 format)
- [ ] Explanations display for each question
- [ ] Shows user's selected answer
- [ ] Shows correct answer for wrong responses
- [ ] Results persist when popup is reopened

### 8. Error Handling
- [ ] Network errors display appropriate messages
- [ ] Invalid API key shows setup prompt
- [ ] Rate limit errors show user-friendly message
- [ ] Malformed JSON responses handled gracefully
- [ ] Empty text selection handled properly
- [ ] No internet connection handled (if offline mode enabled)

## Edge Cases & Special Scenarios

### 9. Text Input Variations
- [ ] Very short text (< 50 characters)
- [ ] Very long text (> 2000 characters - should be trimmed)
- [ ] Text with only whitespace
- [ ] Text with HTML tags (should be cleaned)
- [ ] Text with special characters (emojis, symbols)
- [ ] Text in different languages
- [ ] Text with line breaks and formatting

### 10. Website Compatibility
- [ ] Static HTML pages
- [ ] Single Page Applications (SPAs)
- [ ] Pages with heavy JavaScript
- [ ] Pages with iframes
- [ ] Pages with dynamic content loading
- [ ] HTTPS and HTTP pages
- [ ] Local file:// pages

### 11. Browser Integration
- [ ] Extension works after browser restart
- [ ] Extension works in incognito mode
- [ ] Extension works with multiple tabs
- [ ] Extension state persists across tabs
- [ ] Extension doesn't interfere with page functionality
- [ ] Extension doesn't slow down page loading

### 12. Offline Fallback Mode
- [ ] Enable offline fallback in Options
- [ ] Disable internet connection
- [ ] Generate quiz → should use offline mode
- [ ] Offline questions are simple but functional
- [ ] Offline mode questions are marked appropriately
- [ ] Re-enable internet → should switch back to API

## Performance & Usability Tests

### 13. Performance
- [ ] Quiz generation completes within 10 seconds
- [ ] Popup opens quickly (< 1 second)
- [ ] No memory leaks during extended use
- [ ] Extension doesn't impact browser performance
- [ ] Large text processing doesn't freeze browser

### 14. User Experience
- [ ] Interface is intuitive and self-explanatory
- [ ] Error messages are clear and helpful
- [ ] Loading states provide feedback
- [ ] Responsive design works on different screen sizes
- [ ] Keyboard shortcuts work as expected
- [ ] Visual feedback for user actions

### 15. Accessibility
- [ ] All buttons are keyboard accessible
- [ ] Color contrast is sufficient
- [ ] Text is readable at default zoom levels
- [ ] Screen reader compatibility (if applicable)
- [ ] Focus indicators are visible

## Security & Privacy Tests

### 16. Data Handling
- [ ] API key is stored securely
- [ ] No sensitive data logged to console
- [ ] Selected text sent only when requested
- [ ] No data transmitted to unauthorized services
- [ ] Extension works without internet (offline mode)

### 17. Permission Usage
- [ ] Extension requests only necessary permissions
- [ ] No access to unauthorized websites
- [ ] Content script only runs on appropriate pages
- [ ] Background script doesn't run unnecessarily

## Regression Tests

### 18. Common Workflows
- [ ] Complete workflow: Select text → Generate quiz → Answer questions → Check results
- [ ] Multiple quizzes in sequence
- [ ] Switch between different websites
- [ ] Use both context menu and popup button
- [ ] Change settings and test immediately

### 19. State Management
- [ ] Quiz results persist when popup is closed/reopened
- [ ] Settings persist across browser sessions
- [ ] Extension state resets appropriately
- [ ] No conflicts between multiple instances

## Browser-Specific Tests

### 20. Chrome Compatibility
- [ ] Works in Chrome (latest stable)
- [ ] Works in Chrome Beta
- [ ] Works in Chrome Canary (if applicable)
- [ ] Manifest V3 compliance
- [ ] Service worker functionality

## Test Results Template

For each test case, record:
- **Test Case**: [Description]
- **Expected Result**: [What should happen]
- **Actual Result**: [What actually happened]
- **Status**: [PASS/FAIL/SKIP]
- **Notes**: [Any additional observations]

## Known Issues to Monitor

- [ ] API rate limiting behavior
- [ ] Network timeout handling
- [ ] Large text processing performance
- [ ] Memory usage during extended sessions
- [ ] Compatibility with specific websites

## Test Environment Checklist

### Browser Settings
- [ ] Chrome version: ___________
- [ ] Extensions enabled: ___________
- [ ] Developer mode: ___________
- [ ] Popup blockers: ___________

### Network Conditions
- [ ] Internet connection: Stable/Unstable/Offline
- [ ] API endpoint accessible: ___________
- [ ] Rate limits: ___________

### Test Data
- [ ] API key: Valid/Invalid/Not set
- [ ] Test websites: ___________
- [ ] Text samples prepared: ___________

## Sign-off

- [ ] All critical tests passed
- [ ] No blocking issues found
- [ ] Performance acceptable
- [ ] User experience satisfactory
- [ ] Ready for release

**Tester**: ___________
**Date**: ___________
**Version**: ___________
**Notes**: ___________

---

*This testing checklist should be completed before each release to ensure quality and reliability.*
