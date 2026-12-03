# 0.14.2
- Fix settings (especially a custom prompt) sometimes going back to the defaults. Settings that can't be read are no longer overwritten with the defaults: the page uses the defaults for the moment, tells you why, and leaves your saved settings alone
- Pick up settings saved in another tab: a YouTube tab that was already open now uses your latest settings instead of the ones it loaded with, and opening its settings panel no longer brings back the old values (saving them used to undo the change made in the other tab)

# 0.14.1
- Fix Google AI Studio sometimes answering "Permission denied. Please check your account permissions and project settings." (or not running at all): the prompt is now sent only after the AI's page has finished loading, instead of the moment its send button appears, and sent again if the page ignored it. This applies to every supported AI

# 0.14.0
- Pick subtitles more sensibly: creator-uploaded tracks are preferred over auto-generated ones, Traditional and Simplified Chinese (including Cantonese) are told apart, and with no preferred languages set the script now takes the video's best track instead of guessing from the browser language; on auto-dubbed videos that's the original-language track, not one transcribed from a dub
- Honor the preferred subtitle languages in the tab that opens for videos the thumbnail button can't read directly, instead of taking whichever track the player happened to turn on
- Report the language and track name of the subtitles that were actually captured, which could previously be mislabeled when the player showed a different track than the one picked

# 0.13.1
- Update the Google AI Studio note in the settings: Pro models are no longer free there, so it now names Gemini 4 Hydrogen as the free model

# 0.13.0
- Add a setting to stop the thumbnail button from using your YouTube sign-in for member-only and age-restricted videos; when it's off, those videos are opened in a short-lived tab to read their subtitles instead, as before 0.11.0

# 0.12.0
- Choose where the thumbnail summarize button sits — any of the four corners — or turn it off, in the settings; the settings also point you to YouTube's video-preview-on-hover option, which hides the button while it's on
- Keep the thumbnail button inside the image: on the home feed, search and related lists it could sit partly outside the thumbnail's edge

# 0.11.0
- Summarize member-only and age-restricted videos straight from their thumbnail without opening them: the script now asks YouTube for the subtitles with your existing sign-in, and only falls back to the short-lived tab if that fails
- Add a Privacy section to the README explaining that your YouTube sign-in is only ever sent to YouTube

# 0.10.0
- Include the channel name in the summary: the default prompt now passes it to the AI (via a new `{{channel}}` token), giving the summary the context of who made the video

# 0.9.0
- Summarize in your interface language: the default prompt now tells the AI which language to answer in (via a new `{{language}}` token), so a foreign-language video is no longer summarized in an unexpected language

# 0.8.4
- Summarize member-only and age-restricted videos that previously failed: the player's first caption request on these PoToken-gated videos is issued without a token and comes back empty, so the script now re-triggers captions until the player makes a token-bearing request it can read

# 0.8.3
- Fix subtitles not being captured in the brief tab that opens for member-only and age-restricted videos, by opening it as a normal browser tab instead of routing it through the userscript manager

# 0.8.2
- Treat a video that simply has no captions as a plain notice instead of a failure, so hitting a couple of caption-less videos no longer escalates to the copyable debug report and a prompt to file an issue

# 0.8.1
- Match the settings and feedback dialogs to YouTube's dark theme, instead of always showing them in light mode; a custom Enhancer for YouTube palette is still respected

# 0.8.0
- Reliably (re)insert the summary button across YouTube's SPA navigation: the watch action row is rebuilt a few times right after each in-page navigation, which previously dropped the button when moving in and out of the watch page

# 0.7.0
- Summarize a video straight from its thumbnail — on the home feed, search, related list, or a channel page — without opening the watch page first: hover for a sparkle button that captures its subtitles and hands them to your chosen AI
- Capture public videos off-page via YouTube's ANDROID player, whose caption tracks aren't PoToken-gated (the static caption URL from the normal web response returns an empty body)
- Handle member-only and age-restricted videos off-page by opening a short-lived tab that captures them with your signed-in session and closes itself, leaving your current page and scroll position untouched

# 0.6.0
- Localize the whole UI with a new i18n engine and 10 locales; language auto-detects from the browser with a manual override in settings
- The default prompt follows the interface language and auto-switches while it is unmodified
- Localize the userscript's `@name` / `@description` header at build time

# 0.5.0
- Choose which AI service handles the summary — AI Studio, Gemini, ChatGPT, Claude, or Grok — from settings, with per-provider quality notes and a recommended pick
- Route the transcript to the chosen provider by hostname, with a verified injection cascade and a DOM-quiet settle so submission is reliable
- Rename the project YoutubeFreeSummaryWithGemini → YoutubeFreeAISummary, since it is no longer Gemini-only

# 0.4.0
- Support Trusted Types CSP so the script works in incognito windows, where YouTube enforces `require-trusted-types-for 'script'` (previously every `innerHTML` assignment threw a "Sink type mismatch" violation)
- Insert the "Summarize" button on `/live/` pages

# 0.3.0
- Grey out the "Summarize" button (with an explanatory hover tooltip) on videos that have no captions, instead of failing after a click
- Add clearer failure feedback: a spinner while working, a retry dialog, and a copyable debug report
- Avoid re-toggling the player's captions when a usable subtitle request has already been captured
- Replace the placeholder icon with a custom project icon

# 0.2.0
- Add a "Summarize" button next to the like/dislike buttons on the watch page
- Capture subtitles (including member-only / PoToken videos) by intercepting the player's timedtext request, with a transcript-panel fallback; output includes timestamps
- Open Google AI Studio and inject the prompt automatically, with optional auto-submit
- Settings panel: prompt template, include timestamps, auto-submit, preferred subtitle languages

# 0.1.0
- Initial release