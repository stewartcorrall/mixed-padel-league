# Partner directory activation
1. Open https://script.google.com/home and create a new standalone project (do not edit the existing league project).
2. Paste partner-directory.gs into Code.gs and save.
3. Deploy > New deployment > Web app. Execute as Me (spreadsheet owner), access Anyone. Authorize.
4. Copy the /exec URL and open it in an incognito browser. Expect JSON with success:true and players array.
5. Set endpoint in partners.js to that URL and commit to main.
6. Verify a consenting test entry appears and an unchecked entry does not. Withdraw consent and verify disappearance on refresh. Remove test entries.
The endpoint only returns the preferred contact detail for consenting entries. The original spreadsheet itself remains subject to its existing sharing permissions; this does not make nonconsenting sheet entries private.