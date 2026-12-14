# Spec Delta

## ADDED Requirements

### Requirement: NSFW only chip

The filter row SHALL offer an "NSFW only" chip after the pickers while the NSFW switch is on and at least one NSFW piece matches the other active filters. While its filter is active the chip SHALL always show, marked as selected. Pressing it SHALL add or remove the filter, changing the gallery and its address and keeping the other filters and the sort.

#### Scenario: Picking NSFW only

- **WHEN** a visitor with the switch on, on a gallery filtered by the tag "comic", presses "NSFW only"
- **THEN** the gallery shows only NSFW pieces tagged "comic" from the first piece, the address carries both filters, and the chip shows as selected

#### Scenario: Removing the filter

- **WHEN** the visitor presses the selected "NSFW only" chip
- **THEN** the gallery shows SFW and NSFW pieces tagged "comic", and the chip is no longer selected

#### Scenario: Switch off

- **WHEN** a visitor with the switch off opens a gallery that is not filtered by NSFW only
- **THEN** the filter row has no "NSFW only" chip

#### Scenario: No NSFW piece matches

- **WHEN** a visitor with the switch on filters by a character who appears on no NSFW piece
- **THEN** the filter row has no "NSFW only" chip

#### Scenario: Clearing every filter

- **WHEN** a visitor whose only active filter is NSFW only presses "Clear all"
- **THEN** the gallery shows every piece the visitor may see, in the same sort, and the chip is no longer selected
