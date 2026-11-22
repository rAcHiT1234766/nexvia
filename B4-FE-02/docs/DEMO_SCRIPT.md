# Demo script

A walkthrough of just under five minutes. It follows the order the brief asks for: build a flow, hit an error, fix it, configure it, simulate both branches and a failure, save versions, compare them, roll back and export. Undo, tidy up, test cases and share links fit into those steps, and a last minute shows failure paths, BPMN import and the list of workflows.

The demo builds a small order approval flow: large orders need a manager's approval, and small ones are confirmed straight away.

## Before recording

- Open the live app, <https://flowcanvas-woad.vercel.app>, in a private window, so the canvas is blank and nothing is saved yet.
- Use a 1920×1080 window at 100% zoom. Smaller windows work, but leave little room on the canvas for this flow.
- Keep this sample payload ready to paste:

  ```json
  { "order": { "id": "A-100", "total": 2500, "email": "sam@example.com" } }
  ```

- Have `tests/fixtures/bpmn/order-handling.bpmn` from the repository at hand for the import.
- On a Mac, use ⌘ wherever the script says Ctrl.

## Script

### 1. Introduction (0:00–0:15)

| Do                                                   | Say                                                                                                                                                                                                                                                         |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Show the blank canvas with the getting-started card. | "Operations teams know their processes, but turning them into something a system can run usually means writing code. FlowCanvas lets them design a workflow visually, check it, test it with mock data, keep versions and export a spec a backend can run." |

### 2. Build a flow and hit an error (0:15–1:00)

| Do                                                                                                                                                                | Say                                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click **Add a trigger** on the card.                                                                                                                              | "Every workflow starts with a trigger."                                                                                                                                                         |
| Drag **Condition** from the Blocks panel to the right of the trigger. Drag **Action** to the right of the condition.                                              | "I can drag steps in, or click them to add them in the middle."                                                                                                                                 |
| Draw an edge from the trigger's output to the condition, and from the condition's **Yes** output to the action. Point out how the inputs light up while you draw. | "While I connect, the inputs I'm allowed to connect to light up. It won't let me connect a step to itself or lead anything into a trigger."                                                     |
| Select the action and press Delete, then press Ctrl+Z.                                                                                                            | "Every change can be undone, connections included, and redone with Ctrl+Shift+Z."                                                                                                               |
| Point at the red badge in the top bar and the problems panel. Hover **Simulate** to show why it's blocked.                                                        | "FlowCanvas checks the workflow as I build. The condition has no rule yet and the action has no URL, so simulating and exporting are blocked until I fix them. The empty No path is a warning." |
| Click the problem about the No path.                                                                                                                              | "Clicking a problem takes me straight to the step."                                                                                                                                             |

### 3. Fix it and configure (1:00–1:55)

| Do                                                                                                                                                                                            | Say                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Drag another **Action** below the first and connect the condition's **No** output to it.                                                                                                      | "The No path now has somewhere to go."                                                                        |
| Click the workflow's name in the top bar and call it **Order approval**.                                                                                                                      |                                                                                                               |
| Select the trigger. Name it **New order**, set **Starts when** to **An event happens**, set **Event name** to `orders/created` and paste the sample payload.                                  | "The sample payload describes the data the event brings. Later steps can use its fields."                     |
| Select the condition. Name it **Large order?**. In **Data to check**, click the `{ }` button and pick `trigger.order.total`. Set **Operator** to **is greater than** and **Value** to `1000`. | "Conditions use a rule builder, not code. The variable picker only offers data that exists before this step." |
| Select the Yes action. Name it **Ask for approval**, set **Action** to **Send an email**, **To** `manager@example.com`, **Subject** `Approve order {{trigger.order.id}}`.                     | "Fields can include variables, which are filled in when the workflow runs."                                   |
| Select the No action. Name it **Confirm order**, keep **Call an API**, set **Method** to POST and **URL** to `https://api.example.com/orders/{{trigger.order.id}}/confirm`.                   |                                                                                                               |
| Point at the badge, which now says **Valid**. Click **Tidy up** in the canvas controls.                                                                                                       | "Every problem is fixed, so the workflow is valid. Tidy up lays it out from left to right, Yes above No."     |

### 4. Simulate both branches and a failure (1:55–3:10)

| Do                                                                                                                                                       | Say                                                                                                                                                                              |
| -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click **Simulate**. Let the run play.                                                                                                                    | "The simulation starts from the trigger's sample payload. Nothing is called for real: actions return mock responses."                                                            |
| Click the **Large order?** step in the timeline and open its details in the inspector.                                                                   | "For each step I can see the input, the resolved parameters, the output and the logs. The condition explains its choice: the total, 2500, is greater than 1000, so it took Yes." |
| Click **Exit simulation**. In the Simulation tab, click **Save current event**, name it `Large order` and save. Click **Expect this result** next to it. | "I can keep a mock event as a test case and say how its run should end."                                                                                                         |
| Change `2500` to `300` in **Mock event** and click **Run simulation**. Use step forward and step back.                                                   | "With a small order it takes the No path. I can play, pause, step through and change the speed."                                                                                 |
| Click **Exit simulation**, save this event as `Small order` too, and click **Expect this result**. Point at the coverage line under the test cases.      | "The two test cases cover both paths, and they run again after every edit."                                                                                                      |
| Select **Confirm order** and set **Test response → Status code** to `500`. Point at **Small order**, now failed.                                         | "If the API fails, the small order's test fails at once and says where."                                                                                                         |
| Click **Run Small order**, then **Exit simulation**. Set the status code back to `200`.                                                                  | "The run stops at that step and shows why."                                                                                                                                      |

### 5. Save versions, compare and roll back (3:10–3:50)

| Do                                                                                                                          | Say                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click **Save version**, type `First draft` and save.                                                                        | "Saving a version takes a snapshot with a message. The button is disabled when nothing has changed."                                                 |
| Change the condition's **Value** to `2000` and save another version, `Raise the approval limit`.                            |                                                                                                                                                      |
| Open **History** and click **Compare v1**. Show the plain-language change and the JSON diff, then click **Show on canvas**. | "Comparing versions lists the changes in plain words, shows the difference in the exported JSON, and can highlight the changed steps on the canvas." |
| Close the dialog and click **Restore v1**. Point at **v3** in the history.                                                  | "Restoring never deletes anything: the old version comes back as v3, so I can always undo the rollback."                                             |

### 6. Export and share (3:50–4:15)

| Do                                                             | Say                                                                                                                                                                                                 |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click **Export**, scroll the preview, then click **Download**. | "The export is a documented, versioned JSON format with a published JSON Schema. Steps are in a stable order, so exports diff cleanly in Git, and importing a file recreates the workflow exactly." |
| Click **Copy link**.                                           | "A link can carry the whole workflow too. It opens the same workflow in any browser, and nothing goes through a server."                                                                            |

### 7. Failure paths, BPMN import and several workflows (4:15–4:55)

| Do                                                                                   | Say                                                                                                                                                                |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Close the dialog. Under **Samples** in the Blocks panel, click **Order fulfilment**. | "Samples open as workflows of their own. This one is based on the Camunda examples."                                                                               |
| Select **Create shipment**, set its **Status code** to `503` and click **Simulate**. | "An action can have an On failure path. When the shipping service fails, the run carries on to alert the shipping team instead of stopping."                       |
| Click **Exit simulation**. Click **Import** and choose `order-handling.bpmn`.        | "FlowCanvas can also import a subset of BPMN. What it can't represent yet, such as parallel gateways, is named in the message rather than dropped without a word." |
| Click **Workflows**.                                                                 | "Each workflow keeps its own draft, versions and test cases, all saved in the browser."                                                                            |
| End on the list.                                                                     | "That's FlowCanvas: build, check, simulate, test, version and export, all in the browser."                                                                         |

## If something goes wrong

- **Simulate stays blocked.** Open the Problems tab and click each problem to jump to the step that needs fixing.
- **A step lands on top of another.** Click **Tidy up**, or drag it aside.
- **The canvas has old work on it.** Use a new private window, or clear the site's data in the browser and reload.
