# Mixed Padel League · 2027

Faithful transfer of the original Wix homepage and tested interactive portal to GitHub Pages.

- `index.html`: Original page, styling and rules, with portal links and corrected winner/loser matrix instructions.
- `league.html`: Original portal, same CSS and forms, pointed at the provided live Apps Script.
- `.nojekyll`: Keep static files unchanged.

Original sheet: https://docs.google.com/spreadsheets/d/1yx2jNjIeJwLMU8yyHf9r9wzoPKAV-ID8k8qmIL3pvAk/edit

Live API: https://script.google.com/macros/s/AKfycbx3qUv8pNWqqgdTeC-LdfrV6QJq0V7gFesPQVjUQk47U8ap3PngPTCuFEc_1-KICO093A/exec

Original portal contract is preserved: GET returns `status`, `teams`, `standings`; POST sends JSON as text/plain with `action` values `register`, `amend`, `result`. Existing team selector uses `female` for match teams and `id` for amendments.

**Important:** The spreadsheet and Apps Script were not edited. Server-side duplicate detection must be confirmed in the existing backend before promoting public score entry. Client-side checks alone cannot guarantee uniqueness.

## Publish
GitHub repository Settings → Pages → Deploy from a branch → `main` / `(root)`.

## QA
Check the portal loads 53 teams and live standings, verify cross-origin fetch from the GitHub Pages domain, and test authorised submissions using the established workflow. Do not create test entries in the live league unintentionally.
