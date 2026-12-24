# Словы Playbook

Read this before changing the UI. If the code and this guide disagree, bring them into sync in the same commit.

## 1. Product

1. Give everyone one free puzzle per game each day. Require no account and keep progress on the device.
2. Switch puzzles at midnight in Minsk for everyone. Use `src/shared/lib/timezone` for the puzzle day, regardless of the device’s time zone.
3. Keep the answer hidden until a win or a confirmed give-up. Check page titles and accessible text too. Shares and analytics must always be spoiler-free.
4. Give each game its own accent and outline icon. Share the rest of the interface.
5. Show how to play on the first visit. After play, show a finish card with options to share and try another game.

## 2. Code and components

1. Start with `src/shared/components/ui` for Button, Modal, Typography, Badge, StatCard and ErrorMessage. Add missing variants there instead of overriding components at the call site.
2. Keep game-specific code in `src/games/<game>/`. Move it to `src/shared/` when a second game needs it.
3. **No emojis in the UI**, including hub cards. Use `lucide-react` for icons. Emojis are allowed only in outgoing share text.

## 3. Tokens

1. Use semantic colors such as `ink`, `paper`, `card` and `rule`, plus `--accent` within a game. Keep hex colors out of TSX.
2. Use `inset-*` for internal spacing and `flow-*` between siblings. Avoid raw spacing utilities such as `mt-0.5`.
3. Never pass `className` or `style` to Typography. Add a variant only for a reusable text role.
4. Use serif for titles, words in play and numbers. Use sans serif for reading and controls.
5. Make tap targets at least `--control-min-height` (44px).
6. Give each new game light and dark colors, a `.theme-<game>` block and a `-soft` color. Check both themes.

## 4. Mobile

1. Keep the input and latest feedback visible on a phone with the keyboard open. Use the `keyboard:` and `short:` variants.
2. Keep the layout steady while typing. Reserve space for fixed bottom controls and respect safe areas on every fixed edge.
3. On phones, open menus as bottom sheets and decisions as centered dialogs.

## 5. Feedback and states

1. Shake the input for an invalid guess. Show an ErrorMessage below it with the guess in quotation marks, as in «слова». Avoid modals and toasts.
2. Show a valid guess immediately, in view without manual scrolling.
3. Celebrate a win once with confetti and a long vibration. Reserve confetti for wins.
4. Confirm giving up and explain that it resets the streak. Put the safe action first and use a solid danger button for confirmation.
5. Show only one BottomBanner at a time.
6. Handle loading, empty, error and offline states on every screen. Keep the layout in place during loading and disable input instead of replacing the screen with a spinner.
7. Preserve input after a failed request and explain the problem in plain Belarusian. Keep raw errors out of the UI.
8. Save after every move. Offer the new puzzle if the Minsk day changes while the tab is open.

## 6. Motion

1. Reuse existing keyframes. Keep transitions to 150–350ms and animate only opacity and transform.
2. Respect `prefers-reduced-motion` everywhere, including confetti.

## 7. Sharing

1. Put the game name and date (`dd.mm.yyyy`) on the first line, followed by the result, then emoji. End with `slovy.games` on its own line.
2. Match emoji colors to the player’s feedback. Omit the answer and all guessed words.

## 8. Language

1. Write all UI copy in Belarusian with consistent spelling. Address the player as «вы».
2. Label actions with infinitives that describe the outcome, such as «Здацца» and «Падзяліцца».
3. Use «ёлачкі» quotation marks and spaced em dashes ( — ). Leave out exclamation marks.
4. Use `pluralize` whenever a number takes a noun.
5. Keep terminology consistent across games. Use «спроба», «падказка» and «серыя».

## 9. Accessibility

1. Use Modal for dialogs. It handles focus, Escape and making the background inert.
2. Give icon-only buttons a Belarusian `aria-label`. Announce errors with `role="alert"`.
3. Pair color with a number, word or icon so the meaning is clear without color.
4. Make sure stories pass the Storybook accessibility addon.

## 10. Data and privacy

1. Run `npm run validate-data`. The build also runs this check.
2. Generate Побач and Валошка data in `slovy.data`. Leave the generated files here untouched by hand.
3. Honor the analytics opt-out. Never send guesses or answers.

## Before you merge

- [ ] Use shared components and tokens. Review `npm run check:design` warnings for hex colors, Typography overrides and exclamation marks in Cyrillic copy. Lint runs the same checks.
- [ ] Check both themes on a phone with the keyboard open.
- [ ] Check for spoilers in the UI, page title, shares and analytics.
- [ ] Exercise loading, empty, error and offline states.
- [ ] Check «вы», quotation marks, punctuation and plurals.
- [ ] Add or update a story for the UI change.
