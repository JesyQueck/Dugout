import { BALANCE } from '../config/balance.js';
import type { Attributes, AttributeId, PositionId } from '../data/types.js';

/** Decimal weighted mean; the presentation layer alone rounds it. */
export function calculateOverall(attributes: Attributes, position: PositionId): number {
  const entries = Object.entries(BALANCE.positionWeights[position]) as [AttributeId, number][];
  const sum = entries.reduce((n, [key, weight]) => n + attributes[key] * weight, 0);
  return sum / entries.reduce((n, [, weight]) => n + weight, 0);
}
