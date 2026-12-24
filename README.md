# Go! website

A static, mobile-friendly landing page for Go!, a fictional airline in Airline Game. Uses Amaranth from Google Fonts and the supplied blue-and-aqua branding. No build step or dependencies.

## Hosting

In GitHub Settings → Pages, select **Deploy from a branch**, **main**, **/ (root)**. The project URL will be https://gowildguru.github.io/flygo/ once GitHub Pages is enabled and deployment completes. All asset links are relative, so the site also works with a future custom domain. No custom domain is configured.

## Local preview

Run `python3 -m http.server 8000` from this directory, then open http://localhost:8000.

## Content updates

- **Menu:** replace `assets/inflight-menu-winter-spring-2027.pdf`, update `assets/menu-cover.png`, and update the season, file size, and links in `index.html`. The supplied PDF is published as received; spelling and layout are unchanged.
- **Destinations and nonstops:** edit `data/network.json`, then run `python3 scripts/render-network.py`. This renders static, accessible cards into `index.html`. The configured network was checked December 23, 2026 and includes prepared routes as operated at the owner’s request. Only scheduled connections are included: the unused MCO–SJU market is omitted after checking schedule 12. Open stations without a configured route (such as DCA) are omitted. All nine active route pairs are included. City photos are credited and licensed in the expandable Photo credits section.
- **Timetable:** the expandable section intentionally has no invented flight times. Replace it with verified active schedules when ready; do not import unpublished drafts as active flights. Keep a last-updated date when adding the timetable.
- **Announcements:** edit or add articles in the news section. Iceland is presented as part of the network at the owner’s request. The original menu PDF remains unchanged.
- **Images:** supplied assets are stored locally in `assets/`. The intro offer and wide wordmark are retained for later use but are not displayed because the fare terms and displayed domain have not been established for the site.

The only external runtime dependency is Google Fonts. If unavailable, the site falls back to Trebuchet MS or sans-serif. Navigation, menu download, and timetable disclosure work without JavaScript. `app.js` updates the footer year and rotates the header photos every seven seconds. The slideshow starts with the waving team, offers manual selection and pause/play controls, pauses when offscreen or unfocused, and respects reduced-motion preferences. Without JavaScript, the team photo remains visible.

## Flipbook menu

`menu.html` displays the six supplied PDF pages as a page-turn booklet, with next/previous buttons, a page selector, swipe and keyboard controls, reduced-motion support, and original PDF links. No third-party viewer library is used. After a PDF update, regenerate the six page images in `assets/menu-pages/` and update page labels and counts in `menu.js` and `menu.html`.

## How we Go!

The onboard section includes the menu, service photo, and A touch of local flavor cards for TennPop, Diskin Cider, Nashville Barrel Co., and Dolly Parton’s Cup of Ambition. TennPop and Diskin pictures are clipped from the supplied menu page image. The original transparent Just Peachy picture is extracted from that PDF without changing it, and the Cup of Ambition card uses the official Community Coffee / Cup of Ambition logo image. Company links accompany each description. Product images are capped at 150px (140px on mobile); the main onboard photo is capped at 360px (280px on mobile). The Imagination Library feature states the owner’s offer: free bottomless Cup of Ambition coffee for every customer with a donation of $2 or more. The original PDF is unchanged.

On narrow screens the hero copy sits above a separate, clipped slideshow frame, preventing the old offset image layer from leaving a sky-colored band. On wider screens each slide fills the whole hero.

## Flight search and schedule snapshot

`booking.html` / `booking.js` use `data/schedules.json`: all 15 weekly planner patterns reviewed December 23, 2026 (6 live and 9 draft), 76 daily legs / 532 weekly legs, 22 airports and 25 reciprocal nonstop route pairs. Drafts and latest draft changes are presented as operated at the owner’s request. No game schedules or aircraft assignments were changed.

On desktop (1,000px and wider), the homepage search is a compact card over the hero photo beside the welcome copy. Below that breakpoint it sits below the hero and above the numbered quick links. Results stop at flight listings: no checkout, reservation, personal details, or payments. Fares are illustrative, deterministic demo amounts, not scraped game fares. Search supports nonstop and one-stop trips; each connection must be at least 45 minutes and at most 1,440 minutes, inclusive. Overnight connections are allowed. Local dates are calculated in each airport’s IANA time zone, and red +1 (or +2 when applicable) badges mark calendar-day changes relative to the searched departure date. Details give actual dates and individual legs. HQ wall-clock departures are interpreted in America/Chicago, matching the planner; elapsed block times are copied exactly. A nonexistent spring-forward HQ wall-clock time is skipped rather than silently shifted.

To refresh, review every weekly planner (including drafts), update the flight patterns and date in `data/schedules.json`, synchronize `data/network.json`, regenerate the destination cards, and refresh the search dropdowns when airports change. The current snapshot contains BNA–SFO, BNA–MCI, BNA–CUN, and BNA–LAS, which were absent from the earlier site. MCO–SJU remains absent: schedule 12 flies both through BNA. The KEF seasonal label remains in place; no season dates were provided, so the search does not invent a season window.

The traveler selector uses minus/plus controls for adults (15+), children (under 15), and lap infants. At least one adult is required and each lap infant needs one adult. Sample totals charge the displayed fare for each seated traveler; lap infants have no sample fare. No actual booking is created.

## Departure and return selection

The teal Let’s Go pill opens the homepage search. Results start directly with departure flights; Change search expands the search form when needed. Selecting an outbound enables Continue to return, which navigates to a separate return-results URL while preserving airports, dates, passenger counts, and the chosen departure. Return options must depart at least 45 minutes after the selected outbound arrives. Selecting a return shows the chosen sample trip total on the results page; there is no checkout or reservation. One-way selection ends on its flight-results page. Refreshing or using Change departure restores the selected itinerary from a validated URL key. Changing the search resets selections. Sort changes preserve the current selection, and local date-change badges remain red.
