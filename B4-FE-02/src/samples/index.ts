import type { Workflow } from '@/domain/types';

import { invoiceApproval } from './invoiceApproval';
import { orderFulfilment } from './orderFulfilment';

export const sampleWorkflows: readonly Workflow[] = [invoiceApproval, orderFulfilment];
