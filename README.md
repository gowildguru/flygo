# Go! website

A static, mobile-friendly landing page for Go!, a fictional airline in Airline Game. Uses Amaranth from Google Fonts and the supplied blue-and-aqua branding. No build step or dependencies.

## Hosting

In GitHub Settings → Pages, select **Deploy from a branch**, **main**, **/ (root)**. The project URL will be https://gowildguru.github.io/flygo/ once GitHub Pages is enabled and deployment completes. All asset links are relative, so the site also works with a future custom domain. No custom domain is configured.

## Local preview

Run `python3 -m http.server 8000` from this directory, then open http://localhost:8000.

## Content updates

- **Menu:** replace `assets/inflight-menu-winter-spring-2027.pdf`, update `assets/menu-cover.png`, and update the season, file size, and links in `index.html`. The supplied PDF is published as received; spelling and layout are unchanged.
- **Destinations:** edit the destination cards in `index.html`. The initial eight destinations were verified against the signed-in Go! profile on December 23, 2026. They are destinations, not a claim of nonstop service between every city. The PDF depicts a larger planned network, which is not listed as current service here.
- **Timetable:** the expandable section intentionally has no invented flight times. Replace it with verified active schedules when ready; do not import unpublished drafts as active flights. Keep a last-updated date when adding the timetable.
- **Announcements:** edit or add articles in the news section. The initial Iceland announcement comes from the supplied menu and is labeled planned winter 2028 service.
- **Images:** supplied assets are stored locally in `assets/`. The intro offer and wide wordmark are retained for later use but are not displayed because the fare terms and displayed domain have not been established for the site.

The only external runtime dependency is Google Fonts. If unavailable, the site falls back to Trebuchet MS or sans-serif. Navigation, menu download, and timetable disclosure work without JavaScript. `app.js` only updates the footer year.
