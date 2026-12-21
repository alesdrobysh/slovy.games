# Privacy operations for slovy.games

## Before rollout

- Confirm the controller's legal identity and contact details, the basis for essential processing, Vercel log retention, applicable transfers and signed processor terms. Update the Belarusian notice with verified details.
- Record the rollout time in UTC. Separate earlier analytics, including unknown words, long-lived identifiers, error reports and exports, from new consented events. Suspend reuse of earlier records pending review. Document the purpose, basis and necessary retention for each category. New consent cannot establish what someone agreed to previously.
- Review deletion with the operator before modifying data. The PostHog project also lists pobach.app. Check the impact on other hosts before any project-wide retention change. The observed default is 12 months, with the first cleanup pass scheduled for 2027-04-03. Check actual cleanup and update the notice if the schedule changes.
- In a clean browser check requests to /a/, PostHog hosts and /_vercel/insights/ before choosing, after refusal, after allowing and after revoking in another tab. Test reload and old cookie_consent=1. Verify the event payloads and check ingested events for unexpected GeoIP enrichment. Check repeated GET guesses at the CDN. Dictionary results should cache for 24 hours. Unknown guesses and POST responses must stay private and uncached. GET query strings can appear in request logs, including unknown words.

## Requests sent to support@slovy.games

1. Record receipt, scope and applicable response deadline. Ask which browser and site were used and whether the player saved the identifier shown under Прыватнасць. Never request a full storage dump.
2. Verify control proportionately before disclosure or deletion. A browser ID is a lookup key and can be shared by multiple players. Escalate ambiguous matches. Avoid identifying someone by guessing from words or geography.
3. Search the relevant site's events by distinct ID, including events without a person profile. Check relevant logs, exports and support correspondence separately. Keep unrelated users' data out of the result.
4. For access, provide a scoped copy securely. For erasure, confirm scope and authorization, request deletion from relevant processors, verify completion and communicate any remaining retention and reasons. Record the outcome without retaining another copy of gameplay.
