# Demo script

A walkthrough of about four and a half minutes that shows all six features in the order the brief asks for: build a flow, hit an error, fix it, configure it, simulate both branches and a failure, save versions, compare them, roll back and export.

The demo builds a small order approval flow: large orders need a manager's approval, and small ones are confirmed straight away.

## Before recording

- Open the app in a fresh browser profile or a private window, so the canvas is blank and the history is empty.
- Use a 1920×1080 or 1280×720 window at 100% zoom.
- Keep this sample payload ready to paste:

  ```json
  { "order": { "id": "A-100", "total": 2500, "email": "sam@example.com" } }
  ```

## Script

### 1. Introduction (0:00–0:20)

| Do                                                   | Say                                                                                                                                                                                                                                                         |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Show the blank canvas with the getting-started card. | "Operations teams know their processes, but turning them into something a system can run usually means writing code. FlowCanvas lets them design a workflow visually, check it, test it with mock data, keep versions and export a spec a backend can run." |

### 2. Build a flow and hit an error (0:20–1:05)

| Do                                                                                                                                                                | Say                                                                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click **Add a trigger** on the card.                                                                                                                              | "Every workflow starts with a trigger."                                                                                                                    |
| Drag **Condition** from the Blocks panel to the right of the trigger. Drag **Action** to the right of the condition.                                              | "I can drag steps in, or click them to add them in the middle."                                                                                            |
| Draw an edge from the trigger's output to the condition, and from the condition's **Yes** output to the action. Point out how the inputs light up while you draw. | "While I connect, the inputs I'm allowed to connect to light up. It won't let me connect a step to itself or lead anything into a trigger."                |
| Point at the red badge in the top bar and the problems panel. Hover **Simulate** to show why it's blocked.                                                        | "FlowCanvas checks the workflow as I build. The No path goes nowhere and the action has no URL, so simulating and exporting are blocked until I fix them." |
| Click the problem about the No path.                                                                                                                              | "Clicking a problem takes me straight to the step."                                                                                                        |

### 3. Fix it and configure (1:05–2:05)

| Do                                                                                                                                                                                            | Say                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Drag another **Action** below the first and connect the condition's **No** output to it.                                                                                                      | "The No path now has somewhere to go."                                                                        |
| Select the trigger. Name it **New order**, set **Starts when** to **An event happens**, set **Event name** to `orders/created` and paste the sample payload.                                  | "The sample payload describes the data the event brings. Later steps can use its fields."                     |
| Select the condition. Name it **Large order?**. In **Data to check**, click the `{ }` button and pick `trigger.order.total`. Set **Operator** to **is greater than** and **Value** to `1000`. | "Conditions use a rule builder, not code. The variable picker only offers data that exists before this step." |
| Select the Yes action. Name it **Ask for approval**, set **Action** to **Send an email**, **To** `manager@example.com`, **Subject** `Approve order {{trigger.order.id}}`.                     | "Fields can include variables, which are filled in when the workflow runs."                                   |
| Select the No action. Name it **Confirm order**, keep **Call an API**, set **Method** to POST and **URL** to `https://api.example.com/orders/{{trigger.order.id}}/confirm`.                   |                                                                                                               |
| Point at the badge, which now says **Valid**.                                                                                                                                                 | "Every problem is fixed, so the workflow is valid."                                                           |

### 4. Simulate both branches and a failure (2:05–3:15)

| Do                                                                                                                               | Say                                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click **Simulate**. Let the run play.                                                                                            | "The simulation starts from the trigger's sample payload. Nothing is called for real: actions return mock responses."                                                            |
| Click the **Large order?** step in the timeline and open its details in the inspector.                                           | "For each step I can see the input, the resolved parameters, the output and the logs. The condition explains its choice: the total, 2500, is greater than 1000, so it took Yes." |
| In the Simulation tab, change `2500` to `300` in **Mock event** and click **Run simulation**. Use step forward and step back.    | "With a small order it takes the No path. I can play, pause, step through and change the speed."                                                                                 |
| Click **Exit simulation**. Select **Confirm order** and set **Test response → Status code** to `500`. Run the small order again. | "If the API fails, the run stops at that step and shows why."                                                                                                                    |
| Exit the simulation and set the status code back to `200`.                                                                       |                                                                                                                                                                                  |

### 5. Save versions, compare and roll back (3:15–4:05)

| Do                                                                                                                          | Say                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click **Save version**, type `First draft` and save.                                                                        | "Saving a version takes a snapshot with a message. The button is disabled when nothing has changed."                                                 |
| Change the condition's **Value** to `2000` and save another version, `Raise the approval limit`.                            |                                                                                                                                                      |
| Open **History** and click **Compare v1**. Show the plain-language change and the JSON diff, then click **Show on canvas**. | "Comparing versions lists the changes in plain words, shows the difference in the exported JSON, and can highlight the changed steps on the canvas." |
| Close the dialog and click **Restore v1**. Point at **v3** in the history.                                                  | "Restoring never deletes anything: the old version comes back as v3, so I can always undo the rollback."                                             |

### 6. Export (4:05–4:30)

| Do                                                             | Say                                                                                                                                                                                                 |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click **Export**, scroll the preview, then click **Download**. | "The export is a documented, versioned JSON format with a published JSON Schema. Steps are in a stable order, so exports diff cleanly in Git, and importing a file recreates the workflow exactly." |
| End on the canvas.                                             | "That's FlowCanvas: build, check, simulate, version and export, all in the browser."                                                                                                                |

## If something goes wrong

- **Simulate stays blocked.** Open the Problems tab and click each problem to jump to the step that needs fixing.
- **A step lands on top of another.** Drag it aside, or use **Fit view** in the canvas controls.
- **The canvas has old work on it.** Use a new private window, or clear the site's data in the browser and reload.
