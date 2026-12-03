# Showcase readiness

**Goal:** Complete sample content and validate the existing visitor experience without changing its design.

**Constraints:** Preserve CSS, visual classes, layout, components, typography, and navigation labels. Use the supplied real contact channels. Clearly label the representative district as an example location. Prices and opening hours are showcase fixtures, not an actual business offer.

## Implementation

- [x] Verify browser tests fail for the missing prices and location query.
- [x] Fill 26 example prices, opening hours, and an explicitly marked example district.
- [x] Restrict menu categories and price format using TypeScript.
- [x] Match the package-manager declaration to the successfully used pnpm version.
- [x] Add CI to install locked dependencies, build, type-check, and exercise desktop/mobile interactions.
- [x] Run the complete local verification suite and compare CSS/classes against the original commit.
- [x] Document sample data and remaining design limitations; commit and push.

## Verification

`pnpm check` builds production output and runs Chromium tests for category filtering, menu prices, route navigation, contact URL targets, and the example map target on desktop and mobile viewports. External calls/messages are not sent.
