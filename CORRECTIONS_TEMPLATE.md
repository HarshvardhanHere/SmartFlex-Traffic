# Corrections Template

Use this format to report issues and corrections. You can either:
- Fill out this template file and share it
- List corrections in your message using this format
- Provide corrections one at a time or all at once

---

## Format for Each Correction

For each correction, please provide:

### 1. **Location** (Where is the issue?)
- File path: `src/components/UserMode/UserModeScreen.tsx`
- Component/Function name: `UserModeScreen`
- Line number (if known): ~45

### 2. **Issue Description** (What's wrong?)
- Brief description of what's not working or what should be different
- Example: "Lane confidence score doesn't update after feedback"

### 3. **Expected Behavior** (What should happen?)
- What the correct behavior should be
- Example: "When user clicks 'Yes', confidence should increase by 2-3 points"

### 4. **Current Behavior** (What's happening now?)
- What actually happens (if different from expected)
- Example: "Confidence score stays the same"

### 5. **Priority** (How urgent is this?)
- **High**: Blocks core functionality
- **Medium**: Affects user experience but workaround exists
- **Low**: Minor issue, cosmetic, or enhancement

### 6. **Screenshots/Examples** (Optional but helpful)
- Screenshot of the issue
- Example values that demonstrate the problem

---

## Example Corrections

### Example 1: Bug Fix

**Location**: `src/utils/calculations.ts`, `calculateLaneConfidence` function

**Issue**: Lane confidence calculation is incorrect when lane is locked

**Expected**: When `delta_active = false`, C_L should be 0

**Current**: Returns negative value or previous confidence

**Priority**: High

---

### Example 2: UI/UX Issue

**Location**: `src/components/UserMode/LaneCard.tsx`

**Issue**: Lane cards are too small on mobile devices

**Expected**: Cards should stack vertically and be full-width on screens < 768px

**Current**: Cards remain in 2-column grid, text is too small

**Priority**: Medium

---

### Example 3: Formula Correction

**Location**: `src/utils/calculations.ts`, `calculateCRU` function

**Issue**: CRU calculation doesn't match formula from document

**Expected**: `CRU = 10 × MARI × (1 + detourDistance/10)`

**Current**: `CRU = 10 × MARI × detourDistance`

**Priority**: High

---

## Quick Format (For Simple Issues)

If the issue is simple, you can use this shorter format:

```
[File/Component] - [Brief Description]
- Expected: [what should happen]
- Current: [what happens now]
- Priority: [High/Medium/Low]
```

Example:
```
[UserModeScreen] - Popup doesn't close after selecting feedback
- Expected: Popup closes and shows updated lane card
- Current: Popup stays open
- Priority: High
```

---

## Tips for Effective Corrections

1. **Be Specific**: Include file paths, function names, or component names
2. **Include Context**: Mention which screen/mode you're in
3. **Provide Examples**: "When I click X, Y happens instead of Z"
4. **Group Related Issues**: If multiple issues are related, group them together
5. **Priority Matters**: Help me know what to fix first

---

## How to Submit

### Option 1: All at Once
- List all corrections in one message
- Use the format above for each
- I'll fix them in priority order

### Option 2: One by One
- Send corrections one at a time
- I'll fix each before moving to next
- Good for complex issues that need discussion

### Option 3: Categorized
- Group by screen (God Mode, User Mode, Authority Mode)
- Or group by type (Bugs, UI, Formulas, Features)
- Makes it easier to tackle systematically

---

## Ready to Start?

Just paste your corrections in your next message using any of these formats, and I'll get to work fixing them!


