import { actionDefinition } from '@/domain/nodes/action';
import type { Workflow } from '@/domain/types';
import { formatJson } from '@/lib/json';

const defaultAction = actionDefinition.createDefaultConfig();

// Based on Camunda's order handling examples: check stock, then either ship the order (alerting
// the shipping team if that fails) or tell the customer about the delay and flag the order for
// follow-up.
export const orderFulfilment: Workflow = {
  id: 'sample_order_fulfilment',
  name: 'Order fulfilment',
  description: 'Ships orders that are in stock and follows up on the ones that are not.',
  nodes: [
    {
      id: 'n_order_placed',
      kind: 'trigger',
      name: 'Order placed',
      config: {
        triggerType: 'webhook',
        eventName: 'orders/created',
        cron: '',
        samplePayload: formatJson({
          order: { id: 'ORD-2001', total: 240, sku: 'DESK-LAMP', quantity: 2 },
          customer: { name: 'Jane Doe', email: 'jane.doe@example.com' },
        }),
      },
      position: { x: 0, y: 160 },
    },
    {
      id: 'n_check_stock',
      kind: 'action',
      name: 'Check stock',
      config: {
        ...defaultAction,
        http: {
          method: 'GET',
          url: 'https://inventory.example.com/api/stock/{{trigger.order.sku}}',
          headers: [],
          query: [{ key: 'warehouse', value: 'AMS-1' }],
          body: '',
        },
        mockResponse: { status: 200, body: formatJson({ available: true, quantity: 14 }) },
      },
      position: { x: 320, y: 160 },
    },
    {
      id: 'n_in_stock',
      kind: 'condition',
      name: 'Enough in stock?',
      config: {
        match: 'all',
        rules: [
          {
            id: 'r_available',
            field: 'steps.n_check_stock.body.available',
            operator: 'equals',
            value: 'true',
          },
          {
            id: 'r_quantity',
            field: 'steps.n_check_stock.body.quantity',
            operator: 'greater_than',
            value: '0',
          },
        ],
      },
      position: { x: 640, y: 160 },
    },
    {
      id: 'n_create_shipment',
      kind: 'action',
      name: 'Create shipment',
      config: {
        ...defaultAction,
        http: {
          method: 'POST',
          url: 'https://shipping.example.com/api/shipments',
          headers: [{ key: 'Content-Type', value: 'application/json' }],
          query: [],
          body: formatJson({
            orderId: '{{trigger.order.id}}',
            sku: '{{trigger.order.sku}}',
            quantity: '{{trigger.order.quantity}}',
          }),
        },
        mockResponse: { status: 201, body: formatJson({ trackingNumber: 'TRK-48213' }) },
      },
      position: { x: 960, y: 0 },
    },
    {
      id: 'n_send_confirmation',
      kind: 'action',
      name: 'Send confirmation',
      config: {
        ...defaultAction,
        actionType: 'send_email',
        email: {
          to: '{{trigger.customer.email}}',
          subject: 'Your order {{trigger.order.id}} is on its way',
          body: 'Hi {{trigger.customer.name}}, your tracking number is {{steps.n_create_shipment.body.trackingNumber}}.',
        },
        mockResponse: { status: 202, body: formatJson({ messageId: 'msg_9031' }) },
      },
      position: { x: 1280, y: 0 },
    },
    {
      id: 'n_alert_shipping_team',
      kind: 'action',
      name: 'Alert shipping team',
      config: {
        ...defaultAction,
        actionType: 'send_email',
        email: {
          to: 'shipping@example.com',
          subject: "Couldn't create a shipment for {{trigger.order.id}}",
          body: 'The shipping service answered {{steps.n_create_shipment.status}}. Please ship the order by hand.',
        },
        mockResponse: { status: 202, body: formatJson({ messageId: 'msg_9033' }) },
      },
      position: { x: 1280, y: 160 },
    },
    {
      id: 'n_notify_delay',
      kind: 'action',
      name: 'Tell customer about delay',
      config: {
        ...defaultAction,
        actionType: 'send_email',
        email: {
          to: '{{trigger.customer.email}}',
          subject: 'Your order {{trigger.order.id}} is delayed',
          body: "Hi {{trigger.customer.name}}, one of your items is out of stock. We'll ship as soon as it's back.",
        },
        mockResponse: { status: 202, body: formatJson({ messageId: 'msg_9032' }) },
      },
      position: { x: 960, y: 320 },
    },
    {
      id: 'n_wait_for_restock',
      kind: 'delay',
      name: 'Wait for restock',
      config: { mode: 'duration', amount: 3, unit: 'days', until: '' },
      position: { x: 1280, y: 320 },
    },
    {
      id: 'n_flag_backorder',
      kind: 'action',
      name: 'Flag order for follow-up',
      config: {
        ...defaultAction,
        actionType: 'update_record',
        record: {
          entity: 'order',
          recordId: '{{trigger.order.id}}',
          fields: [{ key: 'status', value: 'backordered' }],
        },
        mockResponse: { status: 200, body: formatJson({ updated: true }) },
      },
      position: { x: 1600, y: 320 },
    },
  ],
  edges: [
    {
      id: 'e_placed_stock',
      source: 'n_order_placed',
      sourceHandle: 'out',
      target: 'n_check_stock',
    },
    { id: 'e_stock_check', source: 'n_check_stock', sourceHandle: 'out', target: 'n_in_stock' },
    {
      id: 'e_in_stock_yes',
      source: 'n_in_stock',
      sourceHandle: 'true',
      target: 'n_create_shipment',
    },
    { id: 'e_in_stock_no', source: 'n_in_stock', sourceHandle: 'false', target: 'n_notify_delay' },
    {
      id: 'e_shipment_confirm',
      source: 'n_create_shipment',
      sourceHandle: 'out',
      target: 'n_send_confirmation',
    },
    {
      id: 'e_shipment_failed',
      source: 'n_create_shipment',
      sourceHandle: 'failure',
      target: 'n_alert_shipping_team',
    },
    {
      id: 'e_delay_wait',
      source: 'n_notify_delay',
      sourceHandle: 'out',
      target: 'n_wait_for_restock',
    },
    {
      id: 'e_wait_flag',
      source: 'n_wait_for_restock',
      sourceHandle: 'out',
      target: 'n_flag_backorder',
    },
  ],
};
