# Dugout local database schema (version 1)

Import a UTF-8 `.json` file from the main menu. Only local user-supplied data is used; Dugout makes no network requests. See `samples/tiny-database.json` for a small valid two-club example. The prototype currently supports one league, with an **even number of 2–20 clubs**; a double round-robin schedule is created. Every club needs at least 11 players including a GK, and at least one staff member. More than 11 players is strongly recommended because injuries can otherwise leave no available lineup. Imported player and staff IDs are assigned deterministically from club/list order.

```json
{
  "version": 1,
  "name": "My database",
  "ratingScale": 20,
  "league": {"name":"Example League", "country":"Example"},
  "clubs": [{
    "name":"Example FC", "stadium":"Example Park", "capacity":12000,
    "reputation":12, "budget":4000,
    "staff":[{"name":"A Coach", "rating":12}],
    "players":[{"name":"A Player", "age":24, "position":"GK", "rating":12,
                "attributes":{"gkReflexes":14}}]
  }]
}
```

The excerpt is illustrative, not a complete import: include at least two clubs with complete squads. Required fields are validated and all detected errors are shown together. Maximum file size is 25 MB (25,000,000 bytes). Ratings and reputation must be in `1..ratingScale`, with `ratingScale` either `20` or `100`. Supported positions: GK, LB, CB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, LW, RW, ST. Player age is 16–55. Capacity is an integer ≥100; budget is a non-negative number **in thousands**.

Conversion from a 1–20 scale is `1 + (rating - 1) * 99 / 19`; a 1–100 rating is unchanged. This preserves endpoints and is a simple linear mapping, not a claim of equivalence with any particular football game or data provider. Each missing player attribute is set to the player's converted overall rating; supplied attributes override it after conversion. Position-weighted current ability is computed normally. Potential defaults to current ability. The single staff rating is applied uniformly to staff ratings; staff roles are assigned from generated role templates in list order. Reputation uses the same conversion. Club finance, contracts, tactical defaults and other unspecified fields are populated from fictional templates; they are not imported facts. To avoid accidental misrepresentation, this is a **minimal prototype import**, not a complete real-world database converter.

Import is validated before the active database is saved in IndexedDB; starting a new career can select it or the fictional generator. Existing careers contain their own world and are not overwritten by database imports. Badge/photo ZIPs and imported image files are **not implemented**. No badges or photos are bundled; club badges displayed in the prototype are initials. Never import data or images you lack the right to use.


## Version 2 — imported multi-league careers

Version 2 validates and stores the local JSON, reporting issues, counts, estimated fields and unknown attributes. Choose the imported world, then a league and club in New Career. League, club, player and national-team IDs are retained. Supplied dates and metadata are retained in the source, but not every descriptive field is represented in the simulation. Existing careers are not modified by import.

Every imported league uses double round-robin fixtures spread between its start and end months. Connected tiers use direct movement based on league links, with the configured three places capped at half of the smaller division. Other rule descriptions, playoffs and cups are not simulated. External fixtures through the user match date use fast mode; the remainder are simulated at the last user-league round before rollover. This is a season-batch approximation: leagues with overlapping seasons are not fully synchronized across year boundaries.

The eight-team calendar tournament draws on imported national-team squads. Incomplete squads are supplemented by eligible players on ability at call-up, including national-only players. Fewer than eight teams able to field 11 players (including a goalkeeper) means that tournament is skipped. Players are assigned at most once, in rank order. The tournament uses snapshot squads and does not apply club fatigue or injuries from international games. No national-team management is added.

Unknown numeric attributes within the appropriate scale are ignored with a warning; missing attributes default to player rating. The 25 MB limit is decimal bytes. All processing and storage are local.
