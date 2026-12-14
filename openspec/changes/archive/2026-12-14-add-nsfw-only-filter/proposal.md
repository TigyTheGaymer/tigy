# Proposal

## Why

With the "Show NSFW" switch on, the gallery mixes NSFW pieces in with everything else, and a visitor who wants only the NSFW pieces has no way to pick them out. The gallery already filters by character, artist, tag and year, so NSFW is the one thing about a piece that visitors can see but not filter by.

## What Changes

- The filter row gains an "NSFW only" chip after the pickers. Pressing it narrows the gallery to NSFW pieces; pressing it again removes the filter.
- The chip is offered only while the "Show NSFW" switch is on and at least one NSFW piece matches the other active filters. While the filter is active the chip always shows, so it can be removed.
- The filter combines with the others, is removed by "Clear all", and is carried in the address as `rating=nsfw`, so a filtered gallery can be shared and returned to.
- With the filter active and the switch off, for example from a shared link or after turning the switch off, the gallery shows no pieces. It says that the filter shows NSFW art and offers "Show NSFW", which goes through the age check, or "Clear the filters".
- The "Show NSFW" switch, the age check and the confirm screen stay as they are. The switch still decides alone whether a visitor may see NSFW pieces, and the filter never reveals any.

Out of scope: an "SFW only" filter (turning the switch off already does that), a "Videos only" filter, and making previous and next on the artwork page follow the active filters.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `gallery-catalog`: "Filters combine" also covers NSFW only, and a new requirement keeps that filter from returning NSFW pieces while the switch is off.
- `public-gallery`: a new requirement for the "NSFW only" chip in the filter row.
- `public-pages`: "Filters from the address" makes an exception to the "nothing matches" message, and a new requirement covers what the gallery shows when the filter is active and the switch is off.

## Impact

- `libs/gallery`: the gallery query gains the filter, with its address parameter, matching, and the count that decides whether the chip is offered.
- `apps/public/src/api/types.ts` and `apps/public/src/server/api.ts`: the first page of `GET /api/gallery` also returns that count. The endpoint reads `rating=nsfw`; `nsfw=1` stays the only way to receive NSFW rows.
- `apps/public/src/app/home/`: the chip in the filter row, and the message shown while the switch is off.
- `apps/public/DESIGN.md`, `PRODUCT.md`, and the e2e tests in `apps/public-e2e/src/`.
- No new dependencies, no data model change and no migration. Existing gallery addresses keep working.
