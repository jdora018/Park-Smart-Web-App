# US-08: Filter parking spaces

As a commuter, I want to filter spaces by type so I can find standard, EV, or accessible parking.

Asana story: https://app.asana.com/1/1217971966038608/project/1221081546671324/task/1221081830161994

## Change

- Filter by All, Standard, EV, or Accessible.
- Turn on **Available only** to hide reserved, occupied, and maintenance spaces.
- See how many spaces match the filters.
- When nothing matches, use **Clear filters** to show all spaces in the same lot.
- Accessible spaces display a short permit reminder. The saved type value stays unchanged so existing browser data still works.
- Filter buttons expose their selected state, and each space has a readable name containing its type and status.

## Acceptance checks

1. Each type filter shows only that type; All shows all types.
2. Available only can be combined with any type and excludes every unavailable state.
3. Changing a filter preserves the selected lot. Switching lots applies the filters to the new lot.
4. Empty results display the lot name and a Clear filters button. Clearing returns to All and turns off Available only, without changing the lot.
5. Accessible filtering uses saved data correctly and does not claim to verify permits.

## Manual demonstration

Use sample data only. Start with a fresh local preview or record any existing demo changes.

1. In North Campus Garage, choose EV and Available only. Seed data shows A1, B2, and B8.
2. Switch to Downtown Plaza Lot. The same filters show D1 and D6; reserved C2 is hidden.
3. Choose Accessible. C5 appears with the permit reminder.
4. To test an empty result in your local demo, use Admin to mark available C5 as Maintenance. Return to Driver, choose Downtown, Accessible, and Available only. The result should be empty.
5. Click Clear filters. Downtown stays selected and all 12 spaces appear, including disabled C5.
6. Restore C5 to Available in the local admin view after testing.

## Evidence recorded during implementation

- Eight automated filter tests passed.
- Type checking and lint passed.
- The production build with the GitHub Pages repository path passed.
- A browser loaded that build at `/Park-Smart-Web-App/` and passed the combined-filter, lot-switch, accessible reminder, empty-result, and reset checks above.
- Temporary C5 maintenance data was restored after the test.

These are implementation checks. Product Owner acceptance, actual sprint completion, GitHub Actions results, and the public Pages URL must be recorded separately when they occur.

## Submission evidence to capture

Keep the story link, implementation commit, successful Actions run, deployed Pages URL, and a screenshot of the deployed filter. Johnathan records acceptance only after reviewing the working feature. Do not count planned points as completed velocity.
