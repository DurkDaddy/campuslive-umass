# CampusLIVE @ UMass Amherst reconstruction

This version targets the original August–September 2008 portal, not the October 2009 widget redesign or the 2010 social-feed redesign.

## Primary historical evidence

- UMass homepage, August 31, 2008, 23:45:33 UTC: https://web.archive.org/web/20080831234533id_/http://www.campuslive.com/umass
- UMass restaurant directory, August 31, 2008, 23:46:05 UTC: https://web.archive.org/web/20080831234605id_/http://www.campuslive.com/umass/restaurants
- Wings Over Amherst: https://web.archive.org/web/20080831202411id_/http://www.campuslive.com/umass/restaurants/wings-over-amherst
- Pioneer Valley Pizza: https://web.archive.org/web/20080831202406id_/http://www.campuslive.com/umass/restaurants/pioneervalleypizza-amherst
- Antonio's Pizza: https://web.archive.org/web/20080916195754id_/http://www.campuslive.com/umass/restaurants/antonios-pizza-amherst
- September 12, 2008 screenshot in Dan Reich's contemporary post: https://danreich.com/something-called-validation/
- Direct 1025×735 screenshot: https://danreich.com/wp-content/uploads/2008/09/cl.jpg
- Later UMass homepage, October 1, 2009: https://web.archive.org/web/20091001164522id_/http://www.campuslive.com/umass
- Later UMass screenshot, September 2010: https://images.fastcompany.com/image/upload/imgs-fc-com/campuslive-fp.png
- Contemporary 2008 description: https://archives.thereminder.com/localnews/Wilbrahamhampton/wilbrahaminternshe/
- 2010 redesign article: https://www.fastcompany.com/1688469/campuslive-college-101

## Fidelity and limits

Recovered complete 2008 UMass HTML and directory HTML. The 960px layout had 225/470/225px columns with 20px gaps, weather and Quick Links at left, search/news/Local Guide in the middle, Facebook and Food Finder at right. Original UMass shortcut labels, 29 restaurant records, five sets of eight headlines, and archived weather were extracted. The 2009 HTML confirms UMass school color #881C1C.

The surviving screenshot is UConn, not UMass. It corroborates the same 2008 portal layout, pinned logo, tabs, announcement, Facebook panel, and Food Finder. The screenshot is included as a reference and reused via CSS for the original logo and four generic shortcut graphics. Remaining CSS and unavailable badges were reconstructed. No new raster imagery was generated.

Archive CDX and availability APIs were unreliable. Direct replay URLs worked. The original CSS and 26 discovered image paths returned unavailable responses; menu image files could not be recovered. Restaurant detail dialogs link to the original archived pages and menus rather than inventing menu items or prices.

Modern functioning equivalents: search engines, selected university links, restaurant filtering, local favorites, preference saving, keyboard-accessible controls, and responsive layout. News, weather, phone numbers, and listings are historical. Accounts, original Facebook integration, TV feeds, and business submissions are deliberately unavailable, with clear explanatory dialogs. No credentials are collected. Browser storage contains only favorites and preferences.

## Running and hosting

Hosted independently at https://campuslive-umass.vercel.app/ through Vercel, deployed from this repository’s main branch. Framework: Other. No build step or dependencies. GitHub Pages is disabled.

The historical homepage’s Customize Now button opens `today.html`: a modern UMass homepage with five AI launchers, Amherst weather, 12 curated dishes with ordering links, 94 current restaurant/campus menu listings, PVTA live tracking, dated downtown events, Collegian news, video, podcasts, and WMUA radio. Both versions support mobile browsers.

`api/feed.js` is a Vercel Node function that refreshes six stories from the Collegian’s public RSS feed. A dated snapshot is available if the feed fails. Weather comes directly from Open-Meteo. Restaurant ordering, delivery eligibility, payment, and availability are handled by the linked ordering services. Featured events expire automatically; ongoing town, campus, and cinema calendars stay accessible.

Sources and limitations are listed in the modern page’s About & sources dialog. Preferences and bookmarks stay in the visitor’s browser. No API keys, accounts, or credentials are stored in this repository.
