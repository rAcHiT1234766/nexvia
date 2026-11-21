import { Ajv2020 } from 'ajv/dist/2020';

import { sampleWorkflows } from '@/samples';
import { invoiceApproval } from '@/samples/invoiceApproval';

import publishedSchema from '../../../schema/workflow-spec.v1.json';

import { buildSpecJsonSchema } from './specJsonSchema';
import { toSpec } from './toSpec';

// The pattern Zod adds next to "format" checks the date, so Ajv only needs to know the name.
// Rule values may be text, numbers or booleans, so union types are allowed.
const validateSpec = new Ajv2020({
  strict: true,
  allowUnionTypes: true,
  allErrors: true,
  formats: { 'date-time': true },
}).compile(publishedSchema);

describe('the published JSON Schema', () => {
  it('is up to date with the spec schema (run npm run schema after changing it)', () => {
    expect(publishedSchema).toEqual(buildSpecJsonSchema());
  });

  it.each(sampleWorkflows.map((sample) => [sample.name, sample] as const))(
    'accepts the exported %s sample, checked independently by Ajv (AC-6a)',
    (_name, sample) => {
      const result = toSpec(sample, '2026-11-21T10:15:00.000Z');
      if (!result.ok) {
        throw new Error(result.errors.join('\n'));
      }

      expect(validateSpec(JSON.parse(JSON.stringify(result.spec)))).toBe(true);
      expect(validateSpec.errors).toBeNull();
    },
  );

  it('rejects a spec with a missing field or an unknown one', () => {
    const result = toSpec(invoiceApproval, '2026-11-21T10:15:00.000Z');
    if (!result.ok) {
      throw new Error(result.errors.join('\n'));
    }
    // Stringifying drops the field that is set to undefined.
    const withoutEntry: unknown = JSON.parse(
      JSON.stringify({ ...result.spec, entryNodeId: undefined }),
    );

    expect(validateSpec(withoutEntry)).toBe(false);
    expect(validateSpec({ ...result.spec, owner: 'finance' })).toBe(false);
  });
});
