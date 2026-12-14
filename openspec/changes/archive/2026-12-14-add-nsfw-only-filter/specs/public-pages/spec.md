# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
