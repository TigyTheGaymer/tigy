# Design

## Context

- Every `GalleryRow` already carries `nsfw`. `queryGallery`, `galleryOverview` and `filterChoices` first drop the rows a visitor may not see (`visibleRows`), then keep what `matchesQuery` accepts. So a filter added to `matchesQuery` reaches the pages, the timeline's years and the pickers' counts without further work.
- `GalleryQuery` is written to and read from the address by `galleryQueryToParams` and `galleryQueryFromParams`. `HomePage` builds its gallery key, the sort and "Clear all" addresses and the remembered address from the same pair.
- The switch is not in the address. `CatalogService.gallery` adds `nsfw=1` to the data request while it is on, and that parameter is the only way to receive NSFW rows.
- The server always renders the switch-off view. A stored switch turns on after the first render, and the gallery then loads its first page again.
- `injectGalleryPages` keeps the last first page while a new one loads, so a swap never empties the gallery.

## Goals / Non-Goals

**Goals:**

- Keep permission (the switch) and choice (the filter) apart, so no path through the filter can reveal an NSFW piece.
- One rule for the filter with the switch off, however the visitor got there.

**Non-Goals:**

- A general content-type filter. `rating` leaves room for another value, but only `nsfw` is read.
- A filter by `isVideo`.
- Changing what previous and next on the artwork page walk through.

## Decisions

### A filter in the query, not a third switch position

`GalleryQuery` gains `isNsfwOnly: boolean`, false in `UNFILTERED_QUERY`. `matchesQuery` adds `(!query.isNsfwOnly || row.nsfw)`.

The filter then behaves like every other one: shareable, combined, cleared by "Clear all", kept by Back.

_Alternative:_ a three-way Hide / Show / Only control in place of the switch. It would be stored in the browser and apply to every page, so "Only" would need a meaning on the artwork page, "Clear all" would not remove it, and the top bar would need room for a wider control on phones.

### `rating=nsfw` in the address

`galleryQueryToParams` writes `rating: 'nsfw'` when the filter is on. `galleryQueryFromParams` turns it on only for that exact value, so a malformed one opens the unfiltered gallery like other broken parameters. `HomePage` gains a `rating` input.

_Alternative:_ `nsfw=only`. `CatalogService.gallery` spreads the gallery parameters and then `nsfw=1` into one request, so the switch would overwrite the filter. It would also put a permission and a filter under one name.

### The switch is applied before the filter

`visibleRows` already runs first, so `rating=nsfw` without `nsfw=1` matches nothing on the server. No new check is needed, but a test in `api.spec.ts` holds it, since this is what keeps NSFW pieces out of the first HTML.

### A count decides whether the chip is offered

`FilterChoices` and `GalleryChoices` gain `nsfwCount`: how many visible NSFW pieces match the whole query. It is the same number whether or not the filter is active, so it needs no second query, and it is 0 with the switch off.

The chip shows when the filter is active, or when the switch is on and `nsfwCount` is above 0. The switch is checked as well because the previous first page, with its old count, stays in place for a moment after the switch turns off.

The count is not shown on the chip: on the pickers, a number means how many filters are active.

### The chip is a link in the filter row

`FilterRow` renders the chip after the pickers and before the sort chip, as a `RouterLink` like the sort chip, with the address of the query with the filter toggled. Active, it takes the pickers' ink outline and its accessible name ends in ", selected", as a picked choice's does. `hasFilters` also counts it, so "Clear all" appears when it is the only filter.

It stays outside the `.pickers` group, so the pickers keep their place when the chip comes and goes.

### The message replaces the gallery while the filter waits for the switch

`HomePage` computes `isWaitingForSwitch`: the filter is active and the switch is off. While it is true:

- The tiles and the timeline's years are empty whatever page is loaded, so turning the switch off removes the NSFW pieces at once instead of when the new page arrives.
- The gallery shows the message with a "Show NSFW" button, which calls `NsfwSwitchService.set(true)` and so goes through the age check, and the "Clear the filters" link.

The message says what the filter does, for example "This filter shows NSFW art.", and not that pieces are there, because the server does not say whether any match.

_Alternatives:_ dropping the filter when the switch is off (a shared link would silently open another gallery); opening the age check by itself (a dialog nobody asked for, and it can't be in the first HTML).

### "Nothing matches" waits for the page

With the switch just turned on, the last first page is the empty switch-off one, so the gallery would briefly say "Nothing matches these filters". The same happens after "Clear the filters". The gallery therefore shows the empty messages only when no first page is loading, and shows the loading paws, as for further pages, until then.

## Risks / Trade-offs

- [A visitor with the switch on who opens or reloads a filtered link sees the message before the pieces] → the first HTML is always the switch-off view, as for the rest of the gallery. The message goes as soon as the stored switch applies.
- [Hiding the empty messages while loading could make an empty gallery flicker while it hydrates] → the first page comes from the server's transferred response. A test opens a filtered link that matches nothing and checks that the message is there from the first HTML on.
- [The chip appears and disappears as other filters change, which moves the sort chip] → the pickers come first, so an open picker and its dropdown never move.
- [One more chip in a row that scrolls sideways when it is too narrow] → the e2e test that checks that nothing is cut off at 1280 px also runs with the chip active.
- [The next piece after an NSFW one may be SFW] → previous and next walk the whole gallery for every filter today.
- [Filtered addresses add CDN cache entries] → at most one more per combination of filters, as with any filter.
