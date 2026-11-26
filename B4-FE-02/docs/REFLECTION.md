# Reflection

## What was hardest, and how did you solve it?

Making validation useful, not just correct. Two checks took far more thought than I expected.

The first was loops. Knowing that a workflow has a cycle is easy. Telling a business user where it is, is the real requirement. I used a depth-first search that keeps track of the current path. When it reaches a step that is still on that path, the part of the path from that step onwards is exactly the loop, so the canvas can highlight every step and connection in it, and the problems panel can name them in one message instead of saying "there is a loop somewhere".

The second was variables. A step may only use data from steps that run before it, so on every edit validation walks the connections backwards from each step. My first version collected every ancestor of every step. That was fine on the samples and slow on large workflows. Now the search stops as soon as it has found the steps a variable refers to, usually one or two steps back, and a 500-step workflow validates in 2.7 ms against a 50 ms budget. Even the unit test guarding that budget was flaky at first on a busy machine, until it timed the fastest of several runs instead of a single one.

The simulator had a trap of its own. Pause, step back and replay all have to show the same run, and running steps on timers would have tangled the engine up with React state. Computing the whole trace first and then moving a cursor through it kept the engine a pure function and made those controls almost free. The price is that editing has to be locked while a run is on screen, or the trace goes stale. That lock had no automated test until the final audit, and writing the test showed that my own audit notes were wrong about which actions it covered.

## Which design decision would you change?

Failure paths. I designed actions with a single "next" output and added the "On failure" output later, which meant moving the export format to spec 1.1.0 and changing the simulator, validation and exporter after the fact. Real processes fail all the time, so it should have been part of the step model from the first day.

Linked to that, a test case checks where a run ends rather than the whole trace. I still think that's right for business users: "completes at Archive invoice" is easy to read and survives edits elsewhere in the workflow. But mock responses can't be set per test case yet, so a test can't make an action fail, and the failure paths can't be covered by tests. That's the first thing I'd add.

I'd also save each workflow under its own key, or move to IndexedDB, instead of keeping every workflow in one `localStorage` entry. With long version histories that single entry can reach the browser's 5 MB quota. The app copes (it keeps working and warns once), but it's a limit I built in myself.

## What did you learn about graph algorithms, state management and testing?

Graphs: most of the useful work is in what you keep track of while you traverse, not in the traversal itself. Keeping the current path is what turns cycle detection into cycle highlighting, and stopping a backwards search early is what made validation fast. I also learnt the cost of the simple version. The recursive search reads like the textbook algorithm, but its depth equals the longest path, which is fine for the 1,000 steps I benchmarked and would need an explicit stack well beyond that. Comparing versions taught me to match connections by the steps they join rather than by their ids, because an id changes when someone deletes a connection and draws it again.

State: keep one source of truth and derive everything else. React Flow's shape lives in the store because the canvas edits nodes and edges directly, and everything else goes through `toWorkflow`, the one function that converts it to the domain shape. Validation is derived from the workflow rather than stored. Derived state still has timing, though. Validation runs 150 ms after an edit, and the audit found that for those 150 ms after opening another workflow, the status badge showed the previous workflow's problems. A small bug, but exactly the kind that makes people stop trusting a badge.

Testing: test the domain hard, and test the UI the way a user sees it. The domain has 99.6% statement coverage from 426 unit and component tests, and the end-to-end tests find elements by role and label, so I never needed a `data-testid`. Running the suite in Firefox as well as Chromium found problems Chromium never showed. The keyboard test relied on Tab wrapping round the end of the page, and headless Firefox, which has no address bar to land on, carried on from the last text selection instead. And axe crashed Playwright's Firefox on three screens. I narrowed that down to a static page with no app code at all before calling it a browser bug, because that was the only way I'd be comfortable skipping a test.

## Which parts did you personally design or debug?

The shape of the project beyond the guide. After the core phases I added a UI polish phase before testing, then phases for editor power features (undo and redo, tidy up, share links), for failure paths, a test suite and BPMN import, for several saved workflows, and finally a full audit before deploying.

The audit is the part I'm proudest of. I traced every functional and non-functional requirement and every acceptance criterion to a test or a check, ran the end-to-end suite in Chromium, Firefox and Edge, and went through the sessions where features meet: switching workflows in the middle of a simulation, undo around a restore, damaged saved data. It turned up sixteen problems, and I fixed each one, most with a test in a commit of its own. The worst was data loss. Saved data that didn't match the schema made the app start afresh, and the next save overwrote everything, every workflow, version and test case. Now unreadable data is first copied to a key of its own. Another was focus: deleting a step, a rule or a test case removed the button that had focus, and keyboard and screen reader users were dropped back to the page itself, with no idea where they were.

I also own the decisions in the architecture notes: Zustand rather than Redux, a rule builder instead of expressions so nothing is ever passed to `eval`, `localStorage` instead of a backend, and test cases that check where a run ends. I can defend each of them, and I've written down what each one costs.
