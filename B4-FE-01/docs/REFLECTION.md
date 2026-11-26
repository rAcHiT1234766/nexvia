# Reflection

## Which part did you design yourself, and what would you change now?

The part I shaped most was the security model, the question of who decides what a user may see.
Early on it was tempting to treat it as a UI problem: hide the widgets a viewer shouldn't see and
move on. I went the other way and made one rule I didn't bend: the browser never decides. The host's
backend signs a short-lived token with the tenant, the role and the regions, the API checks it on
every request, and it removes out-of-scope rows before any filter runs. That ordering mattered more
than I expected. Because scope comes first, a filter asking for a forbidden region simply finds
nothing, a 200 with zero rows, rather than an error that gives away that the rows exist. Another
tenant's dashboard is a 404 rather than a 403 for the same reason.

I also designed how cross-filters combine, though I only got it right the second time. My first
version treated every filter the same way, so choosing a year from the new filter list was added on
top of what was already selected, and every widget went empty. The screenshots made it obvious:
clicking a region should narrow the data, but a year is a parameter and should replace the old one.
It looked like a code bug and turned out to be a product decision.

What I'd change: I'd settle column-level scope at the start. I left it out in Phase 1 and added it
after Phase 7, and it was much harder to retrofit than row scope, because a column can leak through
anything that touches it, not only through what is displayed. A filter on a forbidden measure has to
be refused too. I'd also put a small database behind the API from day one. Keeping dashboards in
memory was fine for a demo, but it means every deploy quietly resets everyone's saved dashboards.

## What was harder than expected, and what did you learn from it?

Two things: Shadow DOM, and the cross-filter timing.

I assumed a shadow root would isolate the dashboard from the host page completely. It doesn't.
Selectors stop at the boundary, but inherited properties such as fonts and `text-transform` flow
straight in, `@font-face` declared inside a shadow root is ignored, and pages usually set `getToken`
in a script that runs after the element has been defined. That last one gave me a "Session invalid"
message on first load that took a while to understand, because there was nothing wrong with the
token. The first request had simply gone out before there was one. Each fix was small
(`all: initial` on the root, fonts loaded at page level, an element that waits for a token), but I
only trusted them once an end-to-end test filled the page with hostile CSS (Comic Sans, red buttons,
uppercase text) and compared the dashboard's pixels before and after.

The performance target was a click to every chart updated within 300 ms, and my first measurement
was a median of 549 ms. My instinct was that the API or the query client was slow. Neither was. With
animation off the same click took 42 ms, and the data was back and the table drawn within 60 ms. The
rest was ECharts' default animations, and a series' own defaults override the chart's, so changing
the setting on the chart did nothing. A 200 ms transition on every series brought the median down to
257 ms. The lesson I keep coming back to is to measure before guessing, and to measure what the user
actually sees, here ECharts' `finished` event, rather than the network.

A smaller lesson of the same kind came from a resize benchmark that suddenly got slower. I blamed
the grid library first. In fact the new filter lists had pushed the grid 96 pixels down, so the
scripted drag passed near the edge of the window, and Chrome started scrolling the page as if it
were extending a text selection. Bisecting the commits and then changing one thing at a time found
it. Reading the code would not have.

## Which decision are you most confident defending?

That a dashboard is one JSON document, `DashboardConfig`, and that one query client is the only
thing that talks to the API.

The viewer renders the config, the builder edits it and the API stores it, and `migrate()` runs on
every config that is loaded, so there is one format and one place to upgrade old ones. Builder edits
are pure functions from one config to the next, which made undo and redo nearly free when I added
them later: keep the snapshots and move between them. Drill-down needed no state of its own either,
because a widget's cross-filter selection already says what was clicked.

The single query client paid off in the same way. It adds the token to every request, renews it once
after a 401, sends identical queries only once, and empties its cache whenever the token changes, so
one user's numbers can never appear for the next. Ten widgets with five distinct queries send five
requests. When I added CSV export it needed no new request at all, and it can't export more than the
user may see, because it only uses what the widget already holds.

## What would you do with two more weeks?

First, a real back end: a database for dashboards, and an example host backend that signs tokens, in
place of the demo's sign-in route. That is the gap between a demo and something a company could
actually adopt.

Second, the two performance targets I missed. On a CPU slowed four times, a cross-filter takes 534
ms, and resizing still drops a few frames, even after I stopped redrawing charts at every step of a
resize. I'd try redrawing only the widgets whose data changed, and split the demo app's single 1 MB
script, which is also why Lighthouse gives the demo 82 for performance on mobile.

Third, I'd ask someone else to put DashKit into a page I didn't write. The packed tarball installs
and type-checks in four fresh projects, and the hostile-CSS test passes, but a real host app would
find things my own test pages can't.
