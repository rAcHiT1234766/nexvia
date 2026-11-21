import { tryParseJson } from '@/lib/json';

import { fillFromContext } from '../simulation/fillFromContext';
import type { SimulateInput, SimulateResult } from '../simulation/types';

import type { ActionConfig, KeyValuePair } from './action';
import { isBlank } from './configChecks';

type Fill = (text: string) => string;

interface ResolvedAction {
  params: unknown;
  // What the step did in a few words, such as "POST https://api.example.com/orders".
  summary: string;
}

const fillPairs = (pairs: KeyValuePair[], fill: Fill) =>
  Object.fromEntries(pairs.map(({ key, value }) => [key, fill(value)]));

function withQuery(url: string, query: KeyValuePair[], fill: Fill): string {
  const search = new URLSearchParams(query.map(({ key, value }) => [key, fill(value)])).toString();
  if (search === '') {
    return url;
  }
  return `${url}${url.includes('?') ? '&' : '?'}${search}`;
}

// A body that is still valid JSON once the variables are filled in is shown as data.
function resolveBody(body: string, fill: Fill): unknown {
  if (isBlank(body)) {
    return undefined;
  }
  const filled = fill(body);
  return tryParseJson(filled) ?? filled;
}

function resolveAction(
  { actionType, http, email, record }: ActionConfig,
  fill: Fill,
): ResolvedAction {
  switch (actionType) {
    case 'http_request': {
      const url = withQuery(fill(http.url), http.query, fill);
      const headers = fillPairs(http.headers, fill);
      return {
        params: { method: http.method, url, headers, body: resolveBody(http.body, fill) },
        summary: `${http.method} ${url}`,
      };
    }
    case 'send_email': {
      const to = fill(email.to);
      return {
        params: { to, subject: fill(email.subject), body: fill(email.body) },
        summary: `Email to ${to}`,
      };
    }
    case 'update_record': {
      const recordId = fill(record.recordId);
      const fields = fillPairs(record.fields, fill);
      return {
        params: { entity: record.entity, recordId, fields },
        summary: `Update ${record.entity} ${recordId}`,
      };
    }
  }
}

/** The data an action adds to a run: its mock response, with the body parsed as JSON. */
export function mockResponseOutput({ status, body }: ActionConfig['mockResponse']) {
  return { status, body: tryParseJson(body) };
}

/** Fills in the action's templates and answers with its mock response. 4xx and 5xx fail. */
export function simulateAction({ config, context }: SimulateInput<ActionConfig>): SimulateResult {
  const { params, summary } = resolveAction(config, (text) => fillFromContext(text, context));
  const { status } = config.mockResponse;
  const hasFailed = status !== null && status >= 400;
  return {
    resolvedParams: params,
    output: mockResponseOutput(config.mockResponse),
    error: hasFailed ? `The mock response has status ${status}, so the step failed.` : undefined,
    logs: [`${summary}: mock response ${status ?? 'without a status'}`],
  };
}
