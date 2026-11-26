import { actionDefinition } from '@/domain/nodes/action';
import type { Workflow } from '@/domain/types';
import { formatJson } from '@/lib/json';

const defaultAction = actionDefinition.createDefaultConfig();

// Based on Camunda's invoice approval example: large invoices need a manager's sign-off before
// the payment is prepared, and every paid invoice is archived.
export const invoiceApproval: Workflow = {
  id: 'sample_invoice_approval',
  name: 'Invoice approval',
  description: 'Invoices over 10,000 need a manager to approve them before payment.',
  nodes: [
    {
      id: 'n_invoice_received',
      kind: 'trigger',
      name: 'Invoice received',
      config: {
        triggerType: 'event',
        eventName: 'invoice.received',
        cron: '',
        samplePayload: formatJson({
          invoice: {
            id: 'INV-1042',
            amount: 15000,
            currency: 'EUR',
            supplier: 'Acme Office Supplies',
          },
          approver: { email: 'finance.manager@example.com' },
        }),
      },
      position: { x: 0, y: 160 },
    },
    {
      id: 'n_check_amount',
      kind: 'condition',
      name: 'Amount over 10,000?',
      config: {
        match: 'all',
        rules: [
          {
            id: 'r_amount',
            field: 'trigger.invoice.amount',
            operator: 'greater_than',
            value: '10000',
          },
        ],
      },
      position: { x: 320, y: 160 },
    },
    {
      id: 'n_request_approval',
      kind: 'action',
      name: 'Ask manager to approve',
      config: {
        ...defaultAction,
        actionType: 'send_email',
        email: {
          to: '{{trigger.approver.email}}',
          subject: 'Please approve invoice {{trigger.invoice.id}}',
          body: '{{trigger.invoice.supplier}} sent an invoice for {{trigger.invoice.amount}} {{trigger.invoice.currency}}.',
        },
        mockResponse: { status: 202, body: formatJson({ messageId: 'msg_5521' }) },
      },
      position: { x: 640, y: 20 },
    },
    {
      id: 'n_wait_for_approval',
      kind: 'delay',
      name: 'Wait for approval',
      config: { mode: 'duration', amount: 2, unit: 'days', until: '' },
      position: { x: 960, y: 20 },
    },
    {
      id: 'n_prepare_transfer',
      kind: 'action',
      name: 'Prepare bank transfer',
      config: {
        ...defaultAction,
        http: {
          method: 'POST',
          url: 'https://payments.example.com/api/transfers',
          headers: [{ key: 'Content-Type', value: 'application/json' }],
          query: [],
          body: formatJson({
            invoiceId: '{{trigger.invoice.id}}',
            amount: '{{trigger.invoice.amount}}',
            currency: '{{trigger.invoice.currency}}',
          }),
        },
        mockResponse: {
          status: 201,
          body: formatJson({ transferId: 'trf_778', status: 'scheduled' }),
        },
      },
      position: { x: 1280, y: 160 },
    },
    {
      id: 'n_archive_invoice',
      kind: 'action',
      name: 'Archive invoice',
      config: {
        ...defaultAction,
        actionType: 'update_record',
        record: {
          entity: 'invoice',
          recordId: '{{trigger.invoice.id}}',
          fields: [
            { key: 'status', value: 'paid' },
            { key: 'transferId', value: '{{steps.n_prepare_transfer.body.transferId}}' },
          ],
        },
        mockResponse: { status: 200, body: formatJson({ updated: true }) },
      },
      position: { x: 1600, y: 160 },
    },
  ],
  edges: [
    {
      id: 'e_received_check',
      source: 'n_invoice_received',
      sourceHandle: 'out',
      target: 'n_check_amount',
    },
    {
      id: 'e_check_yes',
      source: 'n_check_amount',
      sourceHandle: 'true',
      target: 'n_request_approval',
    },
    {
      id: 'e_check_no',
      source: 'n_check_amount',
      sourceHandle: 'false',
      target: 'n_prepare_transfer',
    },
    {
      id: 'e_request_wait',
      source: 'n_request_approval',
      sourceHandle: 'out',
      target: 'n_wait_for_approval',
    },
    {
      id: 'e_wait_transfer',
      source: 'n_wait_for_approval',
      sourceHandle: 'out',
      target: 'n_prepare_transfer',
    },
    {
      id: 'e_transfer_archive',
      source: 'n_prepare_transfer',
      sourceHandle: 'out',
      target: 'n_archive_invoice',
    },
  ],
};
