# Presentation script

A 6-minute talk that goes with [`FlowCanvas-presentation.pptx`](FlowCanvas-presentation.pptx). It follows the structure in the implementation guide, without the live demo: the problem, the solution, the design, the challenges, the results and the next steps. The same words are in each slide's speaker notes, so PowerPoint's Presenter View shows them as you go.

## Timing

| Slide | Section                    | Time                        | Length |
| ----- | -------------------------- | --------------------------- | ------ |
| 1     | Title                      | 0:00–0:20                   | 20 s   |
| 2     | The problem                | 0:20–1:10                   | 50 s   |
| 3     | The idea                   | 1:10–1:30                   | 20 s   |
| 4     | Architecture               | 1:30–2:30                   | 1:00   |
| 5     | Three design decisions     | 2:30–3:30                   | 1:00   |
| 6     | Challenges                 | 3:30–5:00                   | 1:30   |
| 7     | Results                    | 5:00–5:50                   | 50 s   |
| 8     | Limitations and next steps | 5:50–6:10                   | 20 s   |
| 9     | Thank you                  | 6:10–6:15                   | 5 s    |
| 10–13 | Backup screenshots         | For questions about the app |        |

## Before presenting

- Start the slides in Presenter View, so the notes show on your screen and not on the projector.
- Run through it once with a timer.

## Script

### 1. Title (0:00–0:20)

"Hi, I'm Rachit. This is FlowCanvas, a visual workflow designer I built for this project.

It's for people who know their business processes but don't write code. They can design a workflow, check it, test it with mock data, and hand engineers a precise spec."

### 2. The problem (0:20–1:10)

"Let's start with the problem. Processes like invoice approval or employee onboarding usually live in documents, slides or emails.

Take a sentence like this one: 'If the order is big, send it to a manager.' It sounds clear, but it has four problems.

It's ambiguous: how big is big? It can't be checked: nobody notices that it never says what happens to small orders, or that a step loops back forever. It can't be tested, so mistakes only show up once the process is live. And it drifts: after a few edits, no one knows which version is current or what changed."

### 3. The idea (1:10–1:30)

"FlowCanvas turns that sentence into a model. You build it visually, and it's checked as you go. You can simulate it with mock data, keep test cases, save versions, and export a JSON spec that a backend can run.

Business analysts get forms instead of code. Engineers get a documented spec. And it all runs in the browser, with no account and no server."

### 4. Architecture (1:30–2:30)

"Under the hood there are three layers, and each depends only on the one below.

The UI is React, with React Flow for the canvas. It turns what the user does into store updates.

The store is Zustand. It holds the open workflow, the other workflows, versions, test cases and undo history, and saves to localStorage, so there's no backend at all.

The domain is pure TypeScript with no React in it: the validation rules, the simulator, the diff, the export format and the BPMN mapping.

One function, `toWorkflow`, is the only place that turns React Flow's nodes and edges into the domain's workflow, so domain code never sees UI details. And because the domain is pure, it's easy to test: 99.6% of it is covered."

### 5. Three design decisions (2:30–3:30)

"Three decisions kept this manageable.

First, a node registry. Each step type is described once: its outputs, how its settings are checked, what data it adds, and what it does in a simulation. Validation, the simulator, the variable picker and the exporter all go through it, so adding a step type means writing one definition.

Second, validation is derived, never stored. It's a pure function that reruns 150 milliseconds after an edit, so the problems list can never disagree with the canvas.

Third, trace, then play. The simulator computes the whole run in one go, and the animation just moves a cursor through it.

And conditions use a rule builder rather than code, so nothing is ever evaluated with `eval`."

### 6. Challenges (3:30–5:00)

"Three things were harder than they looked.

Loops. Telling a user 'there's a loop somewhere' doesn't help; they need to see it. I used a depth-first search that keeps track of the current path. When it reaches a step that's still on that path, the path from that step onwards is exactly the loop. So I can highlight every step and connection in it, and name them in one message.

Variables. A step can only use data from steps that run before it, so on every edit I walk the connections backwards from every step. My first version collected all the ancestors of every step, which got slow on big workflows. Now the search stops as soon as it has found the steps a variable refers to, usually within a step or two. 500 steps validate in under 3 milliseconds.

Animation. Pause, step back and replay must always show the same run. Running steps live on timers would tangle the engine with React state. Computing the full trace first keeps the engine a pure function, and playback is just a cursor. Editing is locked while a run is shown, so the trace can't go stale."

### 7. Results (5:00–5:50)

"Here's how it measured up.

Validating a 500-step workflow takes 2.7 milliseconds, against a target of 50. Simulating a 100-step run takes under a millisecond, against 20. The canvas stays at 59 to 60 frames per second with 200 steps.

There are 426 unit and component tests, covering 99.6% of the domain logic, where the target was 80%. And 22 Playwright tests cover the main journeys in Chromium and Firefox, including a keyboard-only run and accessibility checks with axe.

The full numbers, and how to reproduce them, are in `TEST_RESULTS.md`."

### 8. Limitations and next steps (5:50–6:10)

"It has limits. Work stays in one browser, there are no parallel branches yet, and panning slows down at 500 steps.

Next, I'd add mock responses per test case so tests can reach failure paths, then parallel branches, rendering only the visible steps, and a backend that actually runs the exported spec."

### 9. Thank you (6:10–6:15)

"Thank you. The app is live at flowcanvas-woad.vercel.app, and I'm happy to take questions."

## If the timing slips

- **Running long overall:** shorten slide 5 to one sentence per card. The architecture slide already introduced the ideas.

## Likely questions

| Question                                   | Short answer                                                                                                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Why Zustand rather than Redux?             | The state is one document plus a few lists. Zustand gives typed slices, selectors and saving with very little code, and React Flow's own examples use it.                                   |
| Why no backend?                            | No accounts, servers or network errors, and it works offline. The trade-off is that work stays in one browser; export files and share links are how it moves.                               |
| Why a rule builder instead of expressions? | Every condition can be validated, explained in plain words and exported as data, and nothing is evaluated with `eval`, so there's nothing to inject. Rules can't be nested, though.         |
| How would a backend run the export?        | Each step lists its type, settings and next steps, and the format has a published JSON Schema. An orchestrator reads it from the entry step, the way the simulator does.                    |
| What happens with a very long chain?       | The loop search is recursive, so its depth equals the longest path. That's fine for thousands of steps (1,000 is benchmarked); tens of thousands in one chain would need an explicit stack. |
