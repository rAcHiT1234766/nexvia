# Speaker script: six and a half minutes

What to say for each slide of [DashKit-presentation.pptx](DashKit-presentation.pptx). It follows
the outline in [PRESENTATION.md](PRESENTATION.md). The same words are in the deck's speaker notes,
so PowerPoint's Presenter View shows them under each slide.

The words are timed at about 140 a minute, a calm speaking pace. The times are from the start of
the talk.

| Slide | Time      | Part                                 |
| ----- | --------- | ------------------------------------ |
| 1     | 0:00–0:15 | DashKit                              |
| 2     | 0:15–1:00 | The problem                          |
| 3     | 1:00–2:00 | Three layers, one config             |
| 4     | 2:00–3:00 | One query path, and who decides      |
| 5     | 3:00–3:45 | Hard problem 1: one app, two worlds  |
| 6     | 3:45–4:30 | Hard problem 2: 549 ms to 257 ms     |
| 7     | 4:30–5:30 | Results                              |
| 8     | 5:30–6:15 | What is missing, and what comes next |
| 9     | 6:15–6:30 | Thank you                            |

## Before you start

1. **PowerPoint:** open the deck. On the **Slide Show** tab, tick **Use Presenter View**, then
   start with F5. The notes appear under each slide on your screen only. If your PowerPoint will not
   start the slide show, upload the deck to Google Slides and use **Slideshow**, **Presenter view**,
   which shows the same notes, or print this page.
2. **Silence notifications.**

## The script

### 1. DashKit (0:00–0:15)

**Say:** "Hello everyone, I'm Rachit. This is DashKit: an SDK that puts analytics dashboards inside
another company's product. I'll show you the problem, how it works, and what I measured."

### 2. The problem (0:15–1:00)

**Say:** "Think of a CRM, or a logistics platform. Their customers keep asking for dashboards,
inside the product. Building them from scratch is slow. Embedding a BI tool looks foreign, and it
can leak data between customers.

So there are four needs. The dashboards sit inside the product. They wear each customer's brand.
Each user sees only their own data. And editors can change the dashboards themselves.

DashKit does all four. It installs from npm into a React app, or with one script tag into any web
page. Let me show you how it works."

### 3. Three layers, one config (1:00–2:00)

**Say:** "DashKit has three layers, and the dependencies point one way.

At the bottom is the core: the types, the query client, the filter store, the themes and the
layouts. There is no React in it, so all that logic is tested without a browser.

Above it is the React layer: the provider, the dashboard, six widget types and the builder.

On top is the element, the tag a plain HTML page uses. It is a thin wrapper that renders the same
React tree inside a shadow root. So both ways of installing run the same code. The script-tag build
just bundles React in.

And a dashboard is one JSON document. The viewer renders it, the builder edits it, and the API
stores it. There is no second format that could drift."

### 4. One query path, and who decides (2:00–3:00)

**Say:** "Now the most important part: who decides what a user may see.

Every widget declares the data it needs as a query. Only one place sends queries: the query client.
It adds the token to every request, sends identical queries only once, and caches the results.

The token comes from the host's backend, the server that knows who is signed in. It signs a token
that lasts fifteen minutes, with the customer, the role, and the regions and measures this user may
see. The SDK keeps it in memory only.

The API checks the signature on every request. Then it keeps only the rows inside the token's
scope, before any filter runs. So a filter from the browser can only narrow the data, never widen
it. That's why, in the demo, Ravi's network tab never holds another region, Kofi's GDP queries get
403, and Ravi's save is refused."

### 5. Hard problem 1: one app, two worlds (3:00–3:45)

**Say:** "The first hard problem: the same React tree must look identical in a React app and in a
shadow root on any page.

A shadow root blocks the page's CSS selectors, but four things still broke. Inherited styles like
text-transform still flow in, so the root resets them. Fonts inside a shadow root are ignored, so
they load at page level. Outside CSS can't reach in, so all styles travel inside the tree. And the
element started before the page gave it a token, so now it waits.

To prove it, a test fills the page with hostile CSS: Comic Sans, red buttons, uppercase. Zero
pixels of the dashboard change."

### 6. Hard problem 2: 549 ms to 257 ms (3:45–4:30)

**Say:** "The second hard problem was speed. The target: when you click a chart, every other chart
updates within 300 milliseconds.

I measured from the click until the last chart finished: 549 milliseconds. With animation off,
it took 42.

The data was back within 60 milliseconds. The rest was animation. By default, ECharts animates
a pie update for half a second and redraws a line for a full second, and each series has its own
default that overrides the chart's.

So I set short, 200-millisecond transitions on every series, and none at all for people who prefer
reduced motion. The median dropped to 257 milliseconds."

### 7. Results (4:30–5:30)

**Say:** "Here are the results.

528 unit, component and type tests, and 108 end-to-end tests in Chromium, Firefox and WebKit,
including accessibility checks. The permission tests run every demo user: zero rows outside their
scope. Line coverage of the SDK core is 99.6 percent, and CI fails if it drops below its gate.

For speed: the first chart appears in 155 milliseconds, a cross-filter takes 257, and the SDK adds
223 kilobytes compressed to a host's bundle, under the 300 target. Lighthouse scores 100 for
accessibility, best practices and SEO.

And what missed: on a CPU slowed down four times, a cross-filter takes over half a second, and
resizing drops a few frames. The performance report explains both. On a simulated phone, the demo
page scores 82 for performance, because the demo app ships as one large script."

### 8. What is missing, and what comes next (5:30–6:15)

**Say:** "All four stretch items are built: column-level scope, selecting several values with
Ctrl-click, undo and redo, and moving and resizing widgets from the keyboard. Beyond the brief, I added CSV
export, drill-down from a region to its countries, filter lists, several dashboards with a picker,
and a map.

What's missing is a production back end. The demo API keeps dashboards in memory and signs its own
tokens. Next, I would add a real database, and make cross-filtering fast on slow devices too."

### 9. Thank you (6:15–6:30)

**Say:** "Thank you. The code, the demo and Storybook are at these links, and the README runs
everything on your own machine in a few minutes. I'm happy to take questions."

## If something goes wrong

- **You are running late:** slide 8 can be two sentences.

## If they ask

- **"The token is in the browser. Can't a user change it?"** They can, but the change breaks the
  signature, and only the host's backend and the API know the secret, so the API refuses it.
  The token also expires after 15 minutes and lives in memory only, never in localStorage.
- **"How do you know no data leaks?"** A permission matrix runs each demo user through a fixed set
  of queries, including every query on the starter dashboard. Turning row-level security off makes
  eight tests fail.
- **"Why doesn't the npm build include React and ECharts?"** The host app already has them. A second
  copy of React breaks hooks, and a second copy of ECharts makes the host ship it twice. The
  script-tag build bundles everything, because a plain page has nothing to share.
- **"What would a real deployment need?"** A database for the dashboards, and the host's own
  backend signing the tokens instead of the demo's sign-in route. The README shows how a backend
  mints one.
- **"Why is the phone score lower?"** The demo app is one large script, about 1 MB, that must load
  before anything shows. The SDK itself is 223 kB compressed; splitting the demo's script would
  raise the score.
