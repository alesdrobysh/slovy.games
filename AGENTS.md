Follow [PLAYBOOK.md](./PLAYBOOK.md) for all UI work.

## Workflow Rules
- For concrete refactors or 'add a Storybook story for X' tasks, act directly — do NOT invoke brainstorming skills or do extended codebase exploration first.
- Match Storybook stories to ACTUAL app usage. Start with 1–2 stories reflecting real props; do not pre-emptively add 5+ variants.
- When a Storybook story needs context providers (ThemeProvider, etc.), add a decorator from the start.

## Debugging Rules
- When fixing build/import/CSS errors, identify the ROOT CAUSE before attempting workarounds. Check config files (next.config.ts, tailwind, tsconfig) first.
- Don't propose alias changes or removing imports as a first fix.