import { STORE } from '../../../shared/config/store'

export const FACTS = [
  ['truck', 'Delivery time', STORE.deliveryTime],
  ['box', 'Shipping cost', STORE.shippingCost],
  ['returns', 'Returns', STORE.returnWindow],
]
export const SECTIONS = [
  ['Shipping', '[Where you ship, carriers, processing time and costs.]'],
  ['Returns & exchanges', '[How to return or exchange an item.]'],
  ['Cash on delivery', 'You pay in cash when your order is delivered.'],
]
export const POLICY_LINKS = [
  ['shipping', 'Shipping policy'], ['refund', 'Refund policy'], ['privacy', 'Privacy policy'], ['terms', 'Terms of service'],
]
