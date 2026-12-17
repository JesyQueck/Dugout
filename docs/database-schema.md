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

The excerpt is illustrative, not a complete import: include at least two clubs with complete squads. Required fields are validated and all detected errors are shown together. Maximum file size is 5 MB. Ratings and reputation must be in `1..ratingScale`, with `ratingScale` either `20` or `100`. Supported positions: GK, LB, CB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, LW, RW, ST. Player age is 16–55. Capacity is an integer ≥100; budget is a non-negative number **in thousands**.

Conversion from a 1–20 scale is `1 + (rating - 1) * 99 / 19`; a 1–100 rating is unchanged. This preserves endpoints and is a simple linear mapping, not a claim of equivalence with any particular football game or data provider. Each missing player attribute is set to the player's converted overall rating; supplied attributes override it after conversion. Position-weighted current ability is computed normally. Potential defaults to current ability. The single staff rating is applied uniformly to staff ratings; staff roles are assigned from generated role templates in list order. Reputation uses the same conversion. Club finance, contracts, tactical defaults and other unspecified fields are populated from fictional templates; they are not imported facts. To avoid accidental misrepresentation, this is a **minimal prototype import**, not a complete real-world database converter.

Import is validated before the active database is saved in IndexedDB; starting a new career can select it or the fictional generator. Existing careers contain their own world and are not overwritten by database imports. Badge/photo ZIPs and imported image files are **not implemented**. No badges or photos are bundled; club badges displayed in the prototype are initials. Never import data or images you lack the right to use.
