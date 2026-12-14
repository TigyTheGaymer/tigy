# Tasks

## 1. The filter in the gallery query

- [x] 1.1 Add `isNsfwOnly` to `GalleryQuery`, `UNFILTERED_QUERY` and `matchesQuery` in `libs/gallery/src/lib/gallery-query/gallery-query.ts`. Verify with `gallery-query.spec.ts`: with NSFW included only NSFW rows are listed, it combines with a tag, and with NSFW left out nothing is listed
- [x] 1.2 Write and read `rating=nsfw` in `gallery-params.ts`. Verify with `gallery-params.spec.ts`: the round trips cover the filter in every combination, the unfiltered gallery still writes nothing, and any other `rating` value is ignored
- [x] 1.3 Add `nsfwCount` to `FilterChoices` and `filterChoices` in `overview.ts`. Verify with `overview.spec.ts`: it counts the NSFW rows matching the other filters, is the same with the filter active, and is 0 with the switch off

## 2. The data endpoint

- [x] 2.1 Add `nsfwCount` to `GalleryChoices` in `apps/public/src/api/types.ts` and return it from `GET /api/gallery` in `server/api.ts`. Verify with `api.spec.ts`: `rating=nsfw&nsfw=1` returns only NSFW rows with matching years, choices and count, while `rating=nsfw` alone returns no rows, years or choices, a count of 0, and the SFW overview

## 3. The chip

- [x] 3.1 Read the `rating` query parameter in `HomePage` and pass `FilterRow` whether the filter is active, whether the chip is offered, and the toggled address. Render the chip after the pickers, and count it in `hasFilters`. Verify with `home.spec.ts`: the chip is there with the switch on and a count above 0, absent with the switch off or a count of 0, always there while active, named ", selected" while active, and "Clear all" shows when it is the only filter
- [x] 3.2 Style the active chip with the pickers' ink outline. Verify in the running app in light and dark mode, at phone and desktop widths
- [x] 3.3 Add the chip to the filter row section of `apps/public/DESIGN.md` and the filter to the NSFW line in `PRODUCT.md`. Verify that both match the built row

## 4. Waiting for the switch

- [x] 4.1 Add `isWaitingForSwitch` to `HomePage`: while it is true, show the message with the "Show NSFW" button and the "Clear the filters" link, and leave out the tiles and the timeline. Verify with `home.spec.ts`: the message shows with the filter active and the switch off, "Show NSFW" asks for the age check, and turning the switch off removes the tiles before the new page arrives
- [x] 4.2 Show "Nothing matches these filters." and "No art yet." only when no first page is loading, and the loading paws until then. Verify with `home.spec.ts`: after the switch turns on with the filter active, "Nothing matches" never shows before the pieces arrive, and an empty result still shows it once loaded
- [x] 4.3 Style the message to fit the gallery's other empty states. Verify in the running app in light and dark mode, at phone and desktop widths

## 5. End-to-end

- [x] 5.1 Add e2e tests to `apps/public-e2e/src/nsfw.spec.ts` for picking and removing the filter, "Clear all", a shared link with the switch off (no NSFW piece in the HTML, then "Show NSFW" through the age check), a shared link with the switch already on, and turning the switch off while filtering. Verify they pass
- [x] 5.2 Extend the "Many filters" test in `home.spec.ts` to check that the row is not cut off at 1280 px with the chip active too, and check that a link matching nothing shows its message from the first HTML on. Verify both pass
- [x] 5.3 Run `npx nx run-many -t lint test build -p public gallery` and `npx nx e2e public-e2e`, after checking that the emulator ports are free, and verify everything passes
