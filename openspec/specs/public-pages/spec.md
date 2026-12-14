# public-pages Specification

## Purpose

Defines the public site's pages before styling: which addresses exist, what the home and artwork pages show and link to, how the NSFW switch and confirm screen behave, and how pages, previews, crawlers, images and avatars are served.

## Requirements

### Requirement: Public addresses
The public site SHALL serve the home page at `/`, an artwork's page at `/i/{id}`, the privacy page at `/privacy`, `/sitemap.xml`, `/robots.txt`, image files under `/img/` and avatars under `/avatars/`. People and tags SHALL NOT have pages of their own. Every other address, and an artwork that does not exist or is not published, SHALL render the not-found page with HTTP status 404 and a link to the home page.

#### Scenario: Unknown address
- **WHEN** a visitor opens `/no-such-page` or `/p/tigy`
- **THEN** the not-found page is shown with status 404 and a link home

#### Scenario: Unpublished artwork link
- **WHEN** a visitor opens the address of an unpublished artwork
- **THEN** the not-found page is shown with status 404

#### Scenario: Privacy page
- **WHEN** a visitor opens `/privacy`
- **THEN** the privacy page is shown with status 200

### Requirement: Home page lists the gallery
The home page SHALL show the home header (Tigy's name, avatar and social links, and the count and date range of the pieces the visitor may see) and the first page of the gallery, each piece linking to its artwork page and shown at its own shape. Without Tigy's person the header SHALL show just the name "Tigy"; without any piece it SHALL leave out the count and date range and say "No art yet."

#### Scenario: Visitor opens the home page
- **WHEN** a visitor with the NSFW switch off opens `/`
- **THEN** the first HTML contains the header and the 24 newest SFW pieces, each linking to `/i/{id}`

#### Scenario: No art yet
- **WHEN** a visitor opens `/` before any piece is published
- **THEN** the page shows the header without a count or date range, and the gallery says "No art yet."

### Requirement: Loading more pieces
When more pieces follow, the home page SHALL load the next page as the visitor scrolls near the end of the loaded pieces, without the visitor pressing a button and without changing the page's address, appending it after the last piece shown in the same filtered and sorted order. When no more pieces follow, the page SHALL say that the end is reached.

#### Scenario: Loading more
- **WHEN** a gallery of 30 pieces is open and the visitor scrolls near the end of the first 24
- **THEN** the remaining 6 pieces appear below the first 24, and the page says the end is reached

#### Scenario: The address stays shareable
- **WHEN** a visitor has loaded more pieces and copies the page's address
- **THEN** the address carries only the filters and sort, and opens the gallery from its first piece

### Requirement: Filters from the address
The home page SHALL apply the filters and sort the address carries. Each filter picker SHALL show how many of its filters are active and SHALL list every active filter as selected so it can be removed: people by name, and a person who does not exist as "Unknown person". It SHALL offer newest first and oldest first. When nothing matches, it SHALL say so and offer to clear the filters, unless the NSFW only filter waits for the switch.

#### Scenario: Shared filtered link
- **WHEN** a visitor opens a link filtered by a character and a tag, sorted oldest first
- **THEN** the first HTML lists the oldest 24 matching pieces, shows one active filter on the Characters and the Tags pickers, and shows the sort as oldest first

#### Scenario: Removing a filter
- **WHEN** the visitor opens the Tags picker and presses the selected tag
- **THEN** the gallery shows the pieces matching the remaining filters, from the first piece

#### Scenario: Unknown person
- **WHEN** a visitor opens a gallery link filtered by a person ID that matches nobody
- **THEN** the picker for that person shows one active filter and lists it as "Unknown person", selected, so it can be removed; the page says nothing matches and offers to clear the filters

#### Scenario: NSFW only link with the switch on
- **WHEN** a visitor whose switch is on opens a link filtered by NSFW only
- **THEN** the matching NSFW pieces show once they arrive, and the page does not say that nothing matches while they load

### Requirement: Credits and tags lead to the gallery
On an artwork page, every credited person except Tigy and every tag SHALL link to the home gallery filtered by that person or tag. Tigy's credit SHALL link to the home page.

#### Scenario: Following an artist's credit
- **WHEN** a visitor follows an artist's name on an artwork page
- **THEN** the home gallery opens filtered by that artist

### Requirement: Artwork page shows the piece and its details
The artwork page SHALL show the piece, as its image or, for a video, as a player, its title (or "Untitled"), description, date at the precision given or, for a piece without a date, the day it was added marked as such, credits in order with their links, tags, the original file's format, size and dimensions, and a link to download the original, each only when set. It SHALL link to the previous and next pieces and back to the gallery.

#### Scenario: Piece with every field
- **WHEN** a visitor opens a published SFW piece with title, description, date, credits and tags
- **THEN** the page shows all of them, the image, the download link, previous, next and the link back

#### Scenario: Piece without a date
- **WHEN** a visitor opens a piece without a date that was added on 20 Nov 2025
- **THEN** the page shows "Added 20 Nov 2025"

#### Scenario: Video piece
- **WHEN** a visitor opens a published video piece
- **THEN** the page shows a player in place of the image, with the same details, download link and links to previous, next and the gallery

### Requirement: Downloading the original
The download link SHALL save the original under the piece's title in lowercase, with words joined by hyphens, or `tigy-{id}` when it has no title, followed by the original's extension.

#### Scenario: Download name
- **WHEN** a visitor downloads the original of "Hey Pookie!", a PNG
- **THEN** the browser saves it as `hey-pookie.png`

#### Scenario: Video download
- **WHEN** a visitor downloads the original of "Hey Pookie!", a MOV
- **THEN** the browser saves it as `hey-pookie.mov`, with its metadata removed

### Requirement: Back to the gallery
The link back SHALL return to the gallery address, with its filters and sort, from which the visitor opened artwork pages in this browser tab, also after moving through previous and next. Without such a gallery it SHALL lead to the home page.

#### Scenario: Back to a filtered gallery
- **WHEN** a visitor opens a piece from the gallery filtered by a character, moves to the next piece and follows the link back
- **THEN** the gallery opens filtered by that character

#### Scenario: Arriving from a shared link
- **WHEN** a visitor opens an artwork link in a new tab and follows the link back
- **THEN** the home page opens

### Requirement: NSFW switch
The pages SHALL offer a "Show NSFW" switch, off by default and remembered only in the visitor's browser. Turning it on SHALL wait for the age check to pass, and a switch stored on without a passed check SHALL load off. The first HTML of every page SHALL be the switch-off view. With the switch on, the page SHALL show that view at once and then replace the gallery, or the previous and next links, with the NSFW-inclusive ones once they arrive.

#### Scenario: Turning the switch on
- **WHEN** a visitor who has passed the age check turns the switch on on the home page
- **THEN** the gallery reloads from its first piece with NSFW pieces in date order, and the choice holds on the next visit in that browser

#### Scenario: Turning the switch on for the first time
- **WHEN** a visitor who has never passed the age check turns the switch on
- **THEN** the switch stays off and the age check dialog opens, and the switch turns on only once the check passes

#### Scenario: Switch already on
- **WHEN** a visitor whose switch is on opens the home page
- **THEN** the SFW gallery shows at once and is replaced by the NSFW-inclusive gallery when it arrives

#### Scenario: Switch stored on before the age check existed
- **WHEN** a visitor whose browser holds the switch on but has never passed the age check opens a page
- **THEN** the switch shows off and the gallery shows no NSFW pieces

### Requirement: NSFW only waits for the switch
While the NSFW only filter is active and the NSFW switch is off, the gallery SHALL show no pieces. It SHALL say that this filter shows NSFW art and offer to turn the switch on or to clear the filters. Turning the switch on there SHALL go through the age check and take effect only when it passes.

#### Scenario: Shared link with the switch off
- **WHEN** a visitor with the switch off opens a link filtered by NSFW only
- **THEN** the first HTML says the filter shows NSFW art and offers "Show NSFW" and "Clear the filters", and the "NSFW only" chip shows as selected

#### Scenario: Showing NSFW from the message
- **WHEN** a visitor who has never passed the age check presses "Show NSFW" in the message
- **THEN** the age check dialog opens, and once it passes the switch turns on and the gallery shows the matching NSFW pieces

#### Scenario: Closing the age check
- **WHEN** the visitor closes the age check dialog without confirming
- **THEN** the switch stays off and the message stays

#### Scenario: Turning the switch off while filtering
- **WHEN** a visitor viewing a gallery filtered by NSFW only turns the switch off
- **THEN** the NSFW pieces are gone at once and the message shows, with the address unchanged

#### Scenario: Clearing the filters
- **WHEN** the visitor presses "Clear the filters" in the message
- **THEN** the gallery shows every SFW piece in the same sort, and the switch stays off

### Requirement: NSFW confirm screen
An NSFW artwork page opened with the switch off SHALL show its details behind a confirm screen, without the image or video, offering to show this piece or to turn the switch on. Both choices SHALL go through the age check first and take effect only when it passes. Showing this piece SHALL reveal the image or video without another request for the piece's data and SHALL be remembered for that piece until the browser session ends.

#### Scenario: Confirming one piece
- **WHEN** a visitor with the switch off who has passed the age check opens an NSFW piece and chooses to show it
- **THEN** the image appears and the switch stays off

#### Scenario: Confirming one piece for the first time
- **WHEN** a visitor who has never passed the age check chooses to show an NSFW piece
- **THEN** the age check dialog opens, and the image appears only once the check passes, with the switch still off

#### Scenario: Showing NSFW everywhere for the first time
- **WHEN** a visitor who has never passed the age check chooses to show NSFW everywhere
- **THEN** the age check dialog opens, and the switch turns on and the image appears only once the check passes

#### Scenario: Coming back to a confirmed piece
- **WHEN** the visitor returns to that piece later in the same browser session
- **THEN** the image shows without asking again

#### Scenario: NSFW video behind the confirm screen
- **WHEN** a visitor with the switch off opens an NSFW video piece
- **THEN** the confirm screen shows, and neither its video, its preview nor its still images are loaded until the visitor confirms

### Requirement: Age check before NSFW art
Before the site first shows NSFW art in a browser, it SHALL open a dialog asking for the visitor's birthday. A birthday of 18 or more years ago SHALL pass, carry out what the visitor asked, and be remembered in that browser so the site never asks again. The site SHALL remember only that the check passed, never the birthday, and SHALL send it nowhere.

#### Scenario: Passing the check
- **WHEN** a visitor who has never passed the check enters a birthday at least 18 years ago and confirms
- **THEN** the dialog closes, the requested NSFW art shows, and the browser keeps that the check passed but not the birthday

#### Scenario: Turning 18 today
- **WHEN** the visitor's 18th birthday is today
- **THEN** the check passes

#### Scenario: Already passed
- **WHEN** a visitor who passed the check in this browser asks to see NSFW art again, on a later visit
- **THEN** no dialog opens and the art shows at once

#### Scenario: No storage
- **WHEN** the browser refuses site storage and the visitor passes the check
- **THEN** the requested NSFW art shows, and the dialog opens again after the page is reloaded

### Requirement: Age check turns down visitors under 18
A birthday less than 18 years ago SHALL turn the request down: the dialog SHALL say that NSFW art isn't available, show no NSFW art, and remember nothing, so the next request asks again. A missing or future birthday SHALL NOT be accepted. Closing the dialog without confirming SHALL leave everything as it was.

#### Scenario: Under 18
- **WHEN** a visitor enters a birthday less than 18 years ago and confirms
- **THEN** the dialog says NSFW art isn't available, the switch stays off, and the next request to see NSFW art opens the dialog again

#### Scenario: Invalid birthday
- **WHEN** the visitor confirms with no birthday or a birthday in the future
- **THEN** the dialog stays open and asks for a valid birthday

#### Scenario: Closing the dialog
- **WHEN** the visitor closes the dialog with Escape or its close button
- **THEN** the switch stays off, the piece stays covered, and focus returns to the control that opened the dialog

### Requirement: Page titles
Every page, including artwork and not-found pages, SHALL have the title "Tigy", so tabs, history and bookmarks never show a piece's title.

#### Scenario: Title of an NSFW piece
- **WHEN** a visitor opens an NSFW artwork page
- **THEN** the browser tab says "Tigy"

### Requirement: Link previews and the safe link
An artwork page SHALL carry its real title, description and full image in link-preview metadata. For a GIF, the preview image SHALL be the original GIF, so chat apps animate it. For a video, the full image SHALL be the poster, and the metadata SHALL also carry the playable MP4 with its type, width and height. With `?safe` in the address, and on the home, privacy and not-found pages, it SHALL carry only the site card: the name "Tigy", the description "Tigy" and Tigy's avatar as a small card. An NSFW artwork page SHALL offer both its link and its safe link.

#### Scenario: Link to a GIF
- **WHEN** a chat app fetches `/i/{id}` for a GIF piece
- **THEN** the preview image is the original GIF

#### Scenario: Link to a video
- **WHEN** a chat app fetches `/i/{id}` for a video piece
- **THEN** the preview metadata carries the poster as its image and the piece's MP4 as its video

#### Scenario: Safe link to an NSFW piece
- **WHEN** a chat app fetches `/i/{id}?safe` for an NSFW piece
- **THEN** the preview metadata carries only the site card, with no title, description or image of the piece

#### Scenario: Link to the privacy page
- **WHEN** a chat app fetches `/privacy`
- **THEN** the preview metadata carries only the site card

### Requirement: Crawlers stay out of NSFW pages, files and data
NSFW artwork pages SHALL tell search engines not to index them, with or without `?safe`, and so SHALL every image and video file of an NSFW piece. `robots.txt` SHALL disallow `/api/` and name the sitemap.

#### Scenario: Search engines
- **WHEN** a crawler fetches an NSFW artwork page, one of its image files or `robots.txt`
- **THEN** the page and the file carry a `noindex` instruction, and `robots.txt` disallows `/api/` and names `/sitemap.xml`

#### Scenario: NSFW video files
- **WHEN** a crawler fetches the web copy, the preview or the original of an NSFW video piece
- **THEN** each response carries a `noindex` instruction

### Requirement: Sitemap
`/sitemap.xml` SHALL list the home page and every published SFW artwork page, and SHALL NOT list NSFW or unpublished pieces.

#### Scenario: Sitemap contents
- **WHEN** a crawler fetches `/sitemap.xml` while the gallery holds published SFW, published NSFW and unpublished pieces
- **THEN** it lists the home page and only the published SFW pieces

### Requirement: Pages are cached briefly
Every page, the sitemap and every not-found page SHALL allow shared caches to keep it for at most 5 minutes, and browsers to keep none, so a change reaches visitors within 10 minutes.

#### Scenario: Cache header on a page
- **WHEN** the CDN fetches the home page
- **THEN** the response allows a shared cache to keep it for 5 minutes

### Requirement: Images are served from the site's address
Thumbnails, full images, a video's web copy and preview, and originals SHALL be served from the public site's own address for an artwork's ID. Shared caches SHALL keep them for at most 10 minutes and browsers for a day, so a deleted piece's files stop loading for everyone else within 10 minutes. A file that does not exist SHALL return 404. Every file SHALL answer a request for a byte range with that range alone.

#### Scenario: Thumbnail of a piece
- **WHEN** the gallery shows a piece
- **THEN** its thumbnail is loaded from the public site's address for that piece

#### Scenario: Files of a deleted piece
- **WHEN** the owner deletes a published piece
- **THEN** within 10 minutes its files return 404 from the site's address

#### Scenario: Range request
- **WHEN** a browser asks for bytes 1,000,000 to 1,999,999 of a video's web copy
- **THEN** the site answers with status 206 and exactly those bytes, saying the file's full size

#### Scenario: Range beyond the end
- **WHEN** a browser asks for a byte range that starts after the end of a file
- **THEN** the site answers with status 416 and the file's full size

### Requirement: Avatars are served from the site's address
A person's avatar SHALL be one square image served at `/avatars/{id}.webp`, cached like the images, and SHALL return 404 when the person has none. Avatars SHALL be fetchable but not listable.

#### Scenario: Tigy's avatar
- **WHEN** the home page shows Tigy's avatar
- **THEN** it loads from `/avatars/tigy.webp`

### Requirement: The browser reuses the server's data
When a page hydrates in the browser, it SHALL reuse the data the server fetched to render it and SHALL NOT request the same data again.

#### Scenario: Hydration
- **WHEN** a visitor with the switch off opens an artwork page
- **THEN** the browser makes no request to the data endpoints while the page becomes interactive

### Requirement: Moving between pieces keeps the page in place
Moving to the previous or next piece SHALL keep the artwork page in place. The current piece, its details, the arrows and the stage bar SHALL stay on screen until the new piece's data arrives, unless the delay in "Skeletons only when needed" passes first. The details and links SHALL then update where they are, and the image SHALL change once the new one has loaded.

#### Scenario: Moving to the next piece
- **WHEN** a visitor presses next while the new piece's data is on its way
- **THEN** the current image, details and arrows stay on screen and the page does not go blank

#### Scenario: Details arrive before the image
- **WHEN** the new piece's data arrives while its image is still loading
- **THEN** the details and links update, and the current image stays until the new one has loaded

#### Scenario: Keyboard focus stays on the arrow
- **WHEN** a visitor presses next from the keyboard and the new piece has a next piece too
- **THEN** focus stays on the next arrow

### Requirement: Stage bar controls keep their place
The stage bar's controls SHALL keep their positions on every artwork page, whichever kind of piece it shows and while its data loads. A control that can't be used SHALL be unavailable rather than removed, and SHALL offer nothing of a piece that isn't shown.

#### Scenario: Moving from an image to a video
- **WHEN** a visitor moves from an image to a video, which has no full view
- **THEN** the Show NSFW switch and the other controls stay where they were

#### Scenario: NSFW piece behind the confirm screen
- **WHEN** an NSFW piece waits behind the confirm screen
- **THEN** the controls keep their positions, and sharing and downloading are unavailable

#### Scenario: On a phone
- **WHEN** a visitor opens an image, a video or an NSFW piece on a 375 px wide screen
- **THEN** every control fits within the screen

#### Scenario: On a small phone
- **WHEN** a visitor opens a piece on a 320 px wide screen
- **THEN** every control fits within the screen

### Requirement: Skeletons only when needed
The artwork page SHALL show a skeleton for a part only while that part has nothing to show, or when a move has waited 300 ms and that part is still waiting. A part that is ready within 300 ms of a move SHALL show no skeleton. Skeletons SHALL stop once the part is ready or the load fails, and SHALL NOT animate when the visitor asks for reduced motion.

#### Scenario: Opening a piece from the gallery
- **WHEN** a visitor opens a piece from the gallery and its data is on its way
- **THEN** the stage and the credits show skeletons in place, with the stage bar around them

#### Scenario: Move at normal speed
- **WHEN** the new piece's data and image are ready within 300 ms of pressing next
- **THEN** the page shows no skeleton and goes directly from one piece to the other

#### Scenario: Slow move
- **WHEN** the new piece's data is still on its way 300 ms after pressing next
- **THEN** the stage and the credits show skeletons, and the arrows and stage bar stay in place

#### Scenario: Slow image
- **WHEN** the new piece's data has arrived and its image is still loading 300 ms after pressing next
- **THEN** the details show the new piece and only the stage shows a skeleton

#### Scenario: Direct link
- **WHEN** a visitor opens an artwork page by its address
- **THEN** the first HTML holds the finished page, without skeletons

#### Scenario: Reduced motion
- **WHEN** a visitor who asks for reduced motion sees a skeleton
- **THEN** the skeleton does not animate

### Requirement: Visited pieces show at once
A piece visited since the artwork page was opened SHALL show its details at once when the visitor moves back to it, while its data refreshes in the background, and the page SHALL update if the data has changed. What is remembered SHALL last only until the visitor leaves the artwork page and SHALL be kept apart for the switch on and off.

#### Scenario: Going back and forth
- **WHEN** a visitor moves from a piece to the next one and back
- **THEN** the first piece's details show at once, without a skeleton, one request refreshes its data, and its image follows when that answer arrives

#### Scenario: The piece changed meanwhile
- **WHEN** the refresh returns different details from those remembered
- **THEN** the page shows the new details

#### Scenario: The piece is gone
- **WHEN** the refresh finds that the piece no longer exists
- **THEN** the page renders the not-found page

### Requirement: Moves wait for the new links
While a piece's data is on its way, the arrows, arrow keys and swipes SHALL NOT move to another piece, so a move can't skip a piece or go the wrong way.

#### Scenario: Pressing next twice
- **WHEN** a visitor presses next twice before the new piece's data arrives
- **THEN** the page moves one piece on

#### Scenario: Pressing previous while on the way
- **WHEN** a visitor presses next and then previous before the new piece's data arrives
- **THEN** the page still moves to the next piece, and previous takes effect only when pressed after the data arrives

### Requirement: A move stops the playing video
A playing video SHALL pause at the moment the visitor moves to another piece, so its sound does not carry on during the wait. A video reached by moving SHALL start as a video opened directly does, muted and playing unless reduced motion is asked for.

#### Scenario: Moving away with the sound on
- **WHEN** a visitor moves on from a video playing with sound while the new piece's data is on its way
- **THEN** the sound stops at once

#### Scenario: Moving from a video to a video
- **WHEN** a visitor who turned a video's sound on moves to another video
- **THEN** the new video plays muted

### Requirement: Credits start at the top for each piece
Each new piece's details SHALL start at the top of the credits panel, wherever the previous piece's details were scrolled to.

#### Scenario: Moving after scrolling the credits
- **WHEN** a visitor scrolls down the credits panel and moves to the next piece
- **THEN** the new piece's credits show from the top

### Requirement: Files wait for the piece's data
The artwork page SHALL NOT request a piece's image or video file until that piece's data has arrived and shows the piece may be shown.

#### Scenario: Moving to an NSFW piece with the switch off
- **WHEN** a move leads to a piece whose data says it is NSFW, with the switch off and the piece not confirmed
- **THEN** the confirm screen replaces the previous piece and the browser makes no request for the new piece's image or video

#### Scenario: A visited piece was flagged NSFW meanwhile
- **WHEN** a visitor with the switch off moves back to a visited piece that has since been flagged NSFW
- **THEN** the confirm screen appears when the refresh answers, and the browser makes no request for the piece's image or video

### Requirement: Failed moves don't keep the old piece
When moving to a piece fails, the page SHALL NOT keep showing the previous piece under the new address. A piece that does not exist SHALL render the not-found page, and any other failure SHALL show the error in the stage.

#### Scenario: Moving to a deleted piece
- **WHEN** a visitor moves to a piece that has since been deleted
- **THEN** the not-found page renders

#### Scenario: Moving when the server fails
- **WHEN** the new piece's data fails to load with a server error
- **THEN** the stage shows that the piece could not be loaded, and no skeleton keeps animating

### Requirement: The piece fills the stage's free space
The artwork page SHALL show every image and video at the largest size that keeps its shape and fits the stage's free space, whatever its shape or file size, enlarging it when its file is smaller. No part of the piece SHALL be cut off.

#### Scenario: Small picture
- **WHEN** a visitor opens a 440×242 image on a 1440×900 screen
- **THEN** the image is shown enlarged, reaching the full width of the free space, and is not cut off

#### Scenario: Vertical picture
- **WHEN** a visitor opens a 1000×1600 image on a 1440×900 screen
- **THEN** the image reaches the full height of the free space, keeps its shape and is not cut off

#### Scenario: Wide picture
- **WHEN** a visitor opens a 2048×1000 image on a 1440×900 screen
- **THEN** the image reaches the full width of the free space, keeps its shape and is not cut off

#### Scenario: Square picture
- **WHEN** a visitor opens an 800×800 image on a 1440×900 screen
- **THEN** the image reaches the full height of the free space and stays square

#### Scenario: Small video
- **WHEN** a visitor opens a video smaller than the free space
- **THEN** the player grows to fill the free space at the video's shape, as an image would

#### Scenario: First HTML
- **WHEN** a visitor opens an artwork page without running its scripts
- **THEN** the piece is already shown at its final size

### Requirement: The stage's free space follows the page
The free space SHALL be what the stage bar and arrows leave on the stage, and the piece SHALL follow it as the window changes size or the credits panel opens or closes, without reloading the image.

#### Scenario: Closing the credits panel
- **WHEN** a visitor viewing a wide piece on a wide screen closes the credits panel
- **THEN** the piece grows to the wider free space

#### Scenario: Resizing the window
- **WHEN** a visitor makes the window smaller
- **THEN** the piece shrinks with it and is never cut off

### Requirement: Controls don't cover the piece
While the piece is at rest, neither the stage bar nor the arrows SHALL overlap it, at any screen size. On screens up to 720 px wide, the arrows SHALL sit in a row below the piece.

#### Scenario: Vertical piece under the bar
- **WHEN** a visitor opens a vertical piece that reaches the full height of the free space
- **THEN** the top of the piece starts below the stage bar

#### Scenario: Wide piece between the arrows
- **WHEN** a visitor opens a wide piece that reaches the full width of the free space
- **THEN** the piece sits between the arrows without touching them

#### Scenario: On a phone
- **WHEN** a visitor opens a piece on a 375×812 screen
- **THEN** the arrows sit below the piece and the stage bar above it, without overlapping it

### Requirement: The piece stays centred between moves
The piece SHALL be centred in the free space, and the place of a piece SHALL NOT depend on whether it has a previous or next piece.

#### Scenario: The newest piece
- **WHEN** a visitor moves between two pieces of the same shape, the first of them having no previous piece
- **THEN** the piece stays in the same place and at the same size

### Requirement: The credits stay in reach on smaller screens
On screens up to 1100 px wide, the stage SHALL stay shorter than the screen, so the start of the credits shows below it without scrolling.

#### Scenario: On a tablet
- **WHEN** a visitor opens a piece on a 768×1024 screen
- **THEN** the start of the credits shows below the stage

### Requirement: The old image keeps its shape during a move
While the new piece's image is loading, the old image SHALL keep its own shape and size, and the new shape SHALL apply when the new image has loaded or failed to load.

#### Scenario: From a wide piece to a vertical one
- **WHEN** a visitor moves from a wide piece to a vertical one whose image is still loading
- **THEN** the wide image stays at its shape, and the vertical piece takes its own shape once loaded

#### Scenario: The new image fails
- **WHEN** the new piece's image fails to load
- **THEN** the stage stops waiting and uses the new piece's shape

### Requirement: Panels sit in the free space
The NSFW confirm screen and the error message SHALL be centred in the free space, and the stage bar SHALL NOT overlap them on a screen tall enough to hold them.

#### Scenario: Confirm screen on a laptop
- **WHEN** a visitor with the switch off opens an NSFW piece on a 1440×900 screen
- **THEN** the confirm screen is centred in the free space, clear of the stage bar

### Requirement: Full view fits the piece to the screen
Before any zoom, full view SHALL show the piece at the largest size that keeps its shape and fits the screen, enlarging it when its file is smaller. Zooming and dragging SHALL keep working from that size, and dragging SHALL NOT move a zoomed piece away from an edge of the screen that it covers.

#### Scenario: Opening a small piece
- **WHEN** a visitor opens full view on a 440×242 image
- **THEN** the image fills the screen's width and is larger than it is on the page

#### Scenario: Dragging a zoomed vertical piece
- **WHEN** a visitor zooms a vertical piece until it is wider than the screen and drags it far to one side
- **THEN** the piece stops with its edge at the edge of the screen
