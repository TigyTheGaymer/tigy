# Spec Delta

## MODIFIED Requirements

### Requirement: Filters combine

The gallery SHALL accept filters by character, artist, tag, year and NSFW only, any of them at the same time. A piece SHALL be listed only when it matches every active filter. Several characters, artists or tags SHALL all match, while several years SHALL match a piece from any of them. NSFW only SHALL match every NSFW piece and no other.

#### Scenario: Character, artist and year together

- **WHEN** a visitor filters by one character, one artist and the year 2025
- **THEN** the gallery lists only pieces from 2025 that credit that artist and show that character

#### Scenario: Several years

- **WHEN** a visitor filters by the years 2024 and 2025
- **THEN** the gallery lists every piece from 2024 or 2025

#### Scenario: NSFW only

- **WHEN** a visitor with the switch on filters by NSFW only
- **THEN** the gallery lists every published NSFW piece, in the chosen sort order, and no SFW piece

#### Scenario: NSFW only with a tag

- **WHEN** a visitor with the switch on filters by NSFW only and the tag "comic"
- **THEN** the gallery lists only NSFW pieces tagged "comic", and the timeline and the pickers' counts cover only those pieces

#### Scenario: No matches

- **WHEN** no piece matches the active filters, and they do not ask for NSFW only while the switch is off
- **THEN** the gallery shows that nothing matches and offers to clear the filters

## ADDED Requirements

### Requirement: The NSFW only filter never reveals pieces

The NSFW only filter SHALL NOT change whether a visitor may see NSFW pieces: only the NSFW switch decides that. While the switch is off, a gallery filtered by NSFW only SHALL list no pieces, and neither its page nor its data SHALL contain or count any NSFW piece, or say whether any matches.

#### Scenario: Filter without the switch

- **WHEN** a visitor with the switch off opens a gallery address filtered by NSFW only
- **THEN** no piece is listed, no NSFW title, link or count appears in the page or its source, and the header count leaves NSFW pieces out

#### Scenario: Crawler follows a filtered link

- **WHEN** a search engine fetches a gallery address filtered by NSFW only
- **THEN** the HTML it receives names and links to no NSFW piece
