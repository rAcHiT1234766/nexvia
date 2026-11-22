# FlowCanvas Workflow Spec (v1)

FlowCanvas exports a workflow as a JSON file that a backend orchestrator can run without knowing anything about the editor. This document explains the format. The machine-readable version is the JSON Schema in [`schema/workflow-spec.v1.json`](../schema/workflow-spec.v1.json).

## Example

A workflow that emails a manager about large orders and sends small ones straight to the warehouse, alerting the operations team if the warehouse call fails:

```json
{
  "specVersion": "1.1.0",
  "id": "wf_k3n9x2",
  "name": "Large order check",
  "description": "Orders over 500 need a manager's sign-off.",
  "version": 2,
  "exportedAt": "2026-11-21T10:15:00.000Z",
  "entryNodeId": "n_order_placed",
  "nodes": [
    {
      "id": "n_order_placed",
      "type": "trigger",
      "name": "Order placed",
      "config": { "triggerType": "event", "eventName": "order.placed" },
      "next": "n_check_total"
    },
    {
      "id": "n_check_total",
      "type": "condition",
      "name": "Total over 500?",
      "config": {
        "match": "all",
        "rules": [{ "field": "trigger.order.total", "operator": "greater_than", "value": 500 }]
      },
      "next": { "true": "n_email_manager", "false": "n_ship" }
    },
    {
      "id": "n_email_manager",
      "type": "action",
      "name": "Email the manager",
      "config": {
        "actionType": "send_email",
        "email": {
          "to": "manager@example.com",
          "subject": "Order {{trigger.order.id}} needs approval",
          "body": "The total is {{trigger.order.total}}."
        }
      },
      "next": null
    },
    {
      "id": "n_ship",
      "type": "action",
      "name": "Send to the warehouse",
      "config": {
        "actionType": "http_request",
        "http": {
          "method": "POST",
          "url": "https://warehouse.example.com/shipments",
          "headers": [{ "key": "Content-Type", "value": "application/json" }],
          "query": [],
          "body": "{ \"orderId\": \"{{trigger.order.id}}\" }"
        }
      },
      "next": null,
      "onFailure": "n_alert_ops"
    },
    {
      "id": "n_alert_ops",
      "type": "action",
      "name": "Alert operations",
      "config": {
        "actionType": "send_email",
        "email": {
          "to": "ops@example.com",
          "subject": "Order {{trigger.order.id}} didn't reach the warehouse",
          "body": "The warehouse answered {{steps.n_ship.status}}."
        }
      },
      "next": null
    }
  ],
  "layout": {
    "n_order_placed": { "x": 0, "y": 0 },
    "n_check_total": { "x": 320, "y": 0 },
    "n_email_manager": { "x": 640, "y": 0 },
    "n_ship": { "x": 640, "y": 160 },
    "n_alert_ops": { "x": 960, "y": 160 }
  }
}
```

## Top-level fields

| Field         | Required | Description                                                                                                                             |
| ------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `specVersion` | Yes      | `"1.1.0"` in files FlowCanvas writes now. Files at `"1.0.0"` are still valid. See [Versioning](#versioning).                            |
| `id`          | Yes      | The workflow's id. Stays the same across exports of the same workflow.                                                                  |
| `name`        | Yes      | The workflow's name. May be empty.                                                                                                      |
| `description` | No       | What the workflow is for. Left out when blank.                                                                                          |
| `version`     | No       | The number of the saved version this file matches, such as `2`. Left out when the workflow had changes that weren't saved in a version. |
| `exportedAt`  | Yes      | When the file was exported, as an ISO 8601 UTC timestamp such as `2026-11-21T10:15:00Z`.                                                |
| `entryNodeId` | Yes      | The id of the trigger that starts the workflow. It must be one of the nodes and a trigger.                                              |
| `nodes`       | Yes      | Every step in the workflow. See [Nodes](#nodes).                                                                                        |
| `layout`      | No       | Canvas positions by node id. See [Layout](#layout).                                                                                     |

## Nodes

Every node has the same fields:

| Field         | Required | Description                                                                                        |
| ------------- | -------- | -------------------------------------------------------------------------------------------------- |
| `id`          | Yes      | Unique within the file. Other nodes use it in `next`, `onFailure` and in `{{steps.<id>…}}`.        |
| `type`        | Yes      | `trigger`, `condition`, `action` or `delay`. It decides the shape of `config`.                     |
| `name`        | Yes      | The name shown in the editor. May be empty.                                                        |
| `description` | No       | A note about the step. Left out when blank.                                                        |
| `config`      | Yes      | The step's settings. See [Config by type](#config-by-type).                                        |
| `next`        | Yes      | Where the run goes after this step. See [Transitions](#transitions-next).                          |
| `onFailure`   | No       | Actions only: where the run goes if the step fails. See [Failure paths](#failure-paths-onfailure). |

### Transitions (`next`)

`next` tells an orchestrator where to go after a step, so it never needs to look at the editor's edges.

- **A string** is the id of the next node. Triggers, actions and delays have one output, so their `next` is a string or `null`.
- **An object** has one entry per branch. A condition's `next` always has both `true` (its rules matched, shown as "Yes" in the editor) and `false` (shown as "No"). Each is a node id or `null`.
- **`null`** means the run ends there.

Export is blocked while the workflow has validation errors, so an exported workflow has exactly one trigger, no loops, and every step can be reached from the trigger. Two steps may lead into the same node, as when both branches of a condition meet again. A condition branch may be `null`, which the editor shows as a warning rather than an error.

### Failure paths (`onFailure`)

An action can fail, for example when an API answers with a status of 400 or more. `onFailure` is the id of the node to run next when that happens; `next` still says where to go when the step succeeds. Without `onFailure`, a failure ends the run.

`onFailure` is optional and only appears on actions that have a failure path. The run's data still holds the failed step's response under `steps.<id>`, so the failure path can report what went wrong, as `{{steps.n_ship.status}}` does in the example.

### Templates

Text settings may contain references in double curly braces, which the orchestrator fills in at run time:

- `{{trigger.<path>}}` reads from the event that started the run, such as `{{trigger.order.id}}`.
- `{{steps.<node id>.<path>}}` reads from the output of an earlier step, such as `{{steps.n_ship.body.trackingId}}`. The step must come before the current one on every path from the trigger.

A condition rule's `field` uses the same paths without the braces, such as `trigger.order.total`.

## Config by type

### Trigger

| `triggerType` | Other fields | Meaning                                                              |
| ------------- | ------------ | -------------------------------------------------------------------- |
| `manual`      | none         | Started by hand.                                                     |
| `webhook`     | `eventName`  | Started by an HTTP call. `eventName` is the webhook's path.          |
| `event`       | `eventName`  | Started by an event from another system, such as `invoice.received`. |
| `schedule`    | `cron`       | Started on a schedule, written as a cron expression.                 |

### Condition

| Field   | Description                                                                               |
| ------- | ----------------------------------------------------------------------------------------- |
| `match` | `all` (every rule must match) or `any` (at least one must).                               |
| `rules` | At least one rule, each with a `field`, an `operator` and, for most operators, a `value`. |

Operators: `equals`, `not_equals`, `greater_than`, `greater_or_equal`, `less_than`, `less_or_equal`, `contains`, `is_empty` and `is_not_empty`. The last two compare with nothing, so their rules have no `value`.

A `value` is a number or a boolean when it was entered as one (`10000`, `true`), and a string otherwise.

### Action

| `actionType`    | Settings object | Fields                                                                                  |
| --------------- | --------------- | --------------------------------------------------------------------------------------- |
| `http_request`  | `http`          | `method` (`GET`, `POST`, `PUT`, `PATCH` or `DELETE`), `url`, `headers`, `query`, `body` |
| `send_email`    | `email`         | `to`, `subject`, `body`                                                                 |
| `update_record` | `record`        | `entity`, `recordId`, `fields`                                                          |

`headers`, `query` and `fields` are lists of `{ "key": "…", "value": "…" }` pairs, in the order they were entered. Only the settings object for the chosen `actionType` is exported.

### Delay

| `mode`     | Other fields     | Meaning                                                               |
| ---------- | ---------------- | --------------------------------------------------------------------- |
| `duration` | `amount`, `unit` | Wait a whole number (1 or more) of `minutes`, `hours` or `days`.      |
| `until`    | `until`          | Wait until an ISO 8601 UTC timestamp, such as `2026-12-01T09:00:00Z`. |

## Layout

`layout` maps node ids to `{ "x": …, "y": … }` canvas positions, rounded to whole pixels. Only the editor uses it, so an orchestrator can ignore it. When a file without a layout, or without a position for some steps, is imported, FlowCanvas lays those steps out as the editor's Tidy up does.

## What isn't exported

The editor's test data is left out, because it only matters while designing: a trigger's sample payload and an HTTP action's mock response. Importing a file fills them with empty defaults, so the editor warns about trigger fields it can no longer check until a sample payload is added again.

## Ordering

Exports are stable, so they diff cleanly in version control. Nodes are listed breadth-first from the entry node, following a condition's `true` branch before its `false` branch, and a step's `next` before its `onFailure`. The order never depends on when steps or connections were added. Between two exports of the same workflow, only `exportedAt` changes, plus `version` if a version was saved in between.

## Import

FlowCanvas imports any file that matches this spec. It checks the same rules as the JSON Schema, plus a few the schema can't express: node ids are unique, `entryNodeId` names a trigger, and every `next` and `onFailure` target is one of the nodes. A file that fails gets a readable message for each problem, such as `nodes[2].config.email: Invalid input: expected object, received undefined`.

The JSON Schema rejects fields it doesn't know about. Import is more forgiving and ignores them, so a file written by a newer tool can still be opened.

Importing a file that FlowCanvas exported and exporting it again gives the same file, apart from `exportedAt` and `version`. Version history stays in the browser it was saved in, so an imported workflow gets a `version` again once a version of it is saved.

## Versioning

`specVersion` follows semantic versioning:

- **Patch** (`1.0.x`): clearer wording in this document or the schema's descriptions. Files don't change.
- **Minor** (`1.x.0`): new optional fields, or new values that older readers can safely ignore. Every valid 1.0 file stays valid.
- **Major** (`x.0.0`): anything that could break an existing reader or file, such as a renamed field, a new required field or a changed meaning. A major version gets a new schema file, such as `workflow-spec.v2.json`.

| Version | Changes                                                                                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `1.1.0` | Adds the optional `onFailure` field on actions. An older reader that ignores it ends the run when a step fails, which is what every 1.0.0 workflow does, so files stay safe to read. |
| `1.0.0` | The first version.                                                                                                                                                                   |

This version of FlowCanvas writes `1.1.0` and reads both `1.0.0` and `1.1.0`.
