/**
 * English locale — the reference dictionary.
 *
 * Its keys define the {@linkcode TranslationKey} union that every other locale must satisfy, and its
 * values are the runtime fallback used whenever an active locale is missing a key. When you add a new
 * user-facing string, add it here first; TypeScript will then flag it as missing in the other locales.
 *
 * Values may contain trusted inline HTML (e.g. `<code>…</code>`) — they are our own constants, never
 * user input, and are injected through the Trusted Types policy. `%1`, `%2`, … are positional
 * placeholders replaced by {@linkcode t} arguments.
 */
export const en = {
  // Settings modal
  "settings.dialogLabel": "YFAS Settings",
  "settings.title": "YouTube Summary Settings",
  "settings.provider.label": "AI service",
  "settings.provider.hint": "Choose which AI receives the summary (you must be signed in to it first)",
  "settings.provider.recommended": " (recommended)",
  "settings.language.label": "Interface language",
  "settings.language.hint": "Language this script's own interface is shown in",
  "settings.language.auto": "Follow browser",
  "settings.prompt.label": "Prompt template",
  "settings.prompt.hint": "Variables: <code>{{title}}</code> title, <code>{{channel}}</code> channel, <code>{{url}}</code> link, <code>{{language}}</code> output language, <code>{{transcript}}</code> subtitles",
  "settings.langs.label": "Preferred subtitle languages",
  "settings.langs.hint": "Comma-separated language codes, e.g. <code>zh-TW, ja, en</code>. Empty = follow browser language",
  "settings.langs.placeholder": "Empty = auto",
  "settings.thumbPos.label": "Thumbnail summary button",
  "settings.thumbPos.hint": "Where the summarize button appears when you hover a video thumbnail. Not showing up? Turn off video previews on hover in <a href=\"https://www.youtube.com/account_playback\" target=\"_blank\" rel=\"noopener\">YouTube's playback settings</a>.",
  "settings.thumbPos.topLeft": "Top left",
  "settings.thumbPos.topRight": "Top right (may be covered by YouTube's own buttons)",
  "settings.thumbPos.bottomLeft": "Bottom left",
  "settings.thumbPos.bottomRight": "Bottom right",
  "settings.thumbPos.off": "Off",
  "settings.signedInCapture": "Use my YouTube sign-in to read restricted videos' subtitles from thumbnails (sent only to YouTube; when off, the video opens in a tab instead)",
  "settings.timestamps": "Include timestamps in subtitles (<code>[h:mm:ss]</code>)",
  "settings.autoSubmit": "Auto-submit after injecting",
  "settings.reset": "Reset to defaults",
  "settings.cancel": "Cancel",
  "settings.save": "Save",

  // Summary button (YouTube side)
  "button.label": "Summarize",
  "button.summarizeWith": "Summarize with %1",
  "button.settings": "Settings",
  "button.noCaptions": "This video has no captions available, so it can't be summarized",

  // Failure-feedback modal
  "feedback.title": "Summary failed",
  "feedback.defaultMessage": "The summary failed. Please refresh the page and try again.",
  "feedback.debug.lead": "This problem seems to keep happening. If it persists, please help report it so it can be fixed faster:",
  "feedback.debug.step1": "Click “Copy diagnostics” below.",
  "feedback.debug.step2": "Go to the issue tracker and open a new issue.",
  "feedback.debug.step3": "Paste what you copied and briefly describe what you did.",
  "feedback.debug.copy": "Copy diagnostics",
  "feedback.debug.copied": "Copied ✓",
  "feedback.debug.copyFailed": "Copy failed, please select manually",
  "feedback.debug.issue": "Go to the issue tracker ↗",
  "feedback.close": "Close",

  // Shown when the saved settings can't be read
  "settingsLoad.title": "Couldn't load your settings",
  "settingsLoad.message": "Your saved settings couldn't be read, so this page is using the default settings for now. Your saved settings have not been changed: refresh the page to try again. If you save settings on this page, they will replace the saved ones.",
  "settingsLoad.debugLead": "Please help report this so it can be fixed:",

  // Notice modal — an expected, non-error condition (e.g. a video simply has no captions)
  "notice.title": "No captions found",

  // Error messages shown in the feedback modal
  "error.noCaptions": "No subtitles/translations were found for this video, so it can't be summarized. Make sure the video has captions, then refresh and try again.",
  "error.noInput": "Couldn't find the input box on %1 — the page may not have finished loading, or its layout changed. Please refresh and try again.",

  // Per-provider quality/limitation notes (shown in settings when selected)
  "provider.aistudio.note": "Best quality: no length limit, Gemini 4 Hydrogen for free; longer thinking time, but very accurate. Great for long subtitles.",
  "provider.gemini.note": "Good results, but the input box has a length limit; longer subtitles may not paste in full.",
  "provider.chatgpt.note": "Weaker free model; may not respond at all when the subtitles are too long. Best for shorter videos.",
  "provider.claude.note": "Longer thinking time; results occasionally have minor flaws.",
  "provider.grok.note": "Quality below AI Studio; results occasionally have minor flaws.",

  // Development-only menu command
  "dev.clearFailures": "[dev] Clear failure count",

  // Default summary prompt sent to the AI. Keep the {{title}}/{{channel}}/{{url}}/{{transcript}}
  // tokens verbatim; the {{channel}} line is dropped when the channel name can't be read.
  "prompt.default": [
    "Summarize the key points of the following YouTube video subtitles (with timestamps), and mark the corresponding timestamp for each point. Write the summary in {{language}}.",
    "",
    "Title: {{title}}",
    "Channel: {{channel}}",
    "URL: {{url}}",
    "",
    "{{transcript}}",
  ].join("\n"),
} as const;

/** Every translation key. Each non-reference locale must provide a value for all of these. */
export type TranslationKey = keyof typeof en;

/** Shape of a complete locale dictionary. */
export type Translations = Record<TranslationKey, string>;
