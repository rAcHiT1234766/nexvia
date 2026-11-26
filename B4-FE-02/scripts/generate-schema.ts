import { writeFileSync } from 'node:fs';

import { buildSpecJsonSchema } from '@/domain/spec/specJsonSchema';

const outputUrl = new URL('../schema/workflow-spec.v1.json', import.meta.url);
writeFileSync(outputUrl, `${JSON.stringify(buildSpecJsonSchema(), null, 2)}\n`);
