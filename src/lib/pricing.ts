// ========================================
// PRICING FORMULA — REPLACE WITH CLIENT'S ACTUAL FORMULA
// ========================================

import { FormData, EstimateResult } from './types';

export function calculateEstimate(inputs: FormData): EstimateResult {
  const {
    windowCount,
    doorCount,
    windowSize,
    doorType,
    trimPreference
  } = inputs;

  let windowBasePrice = 350;
  if (windowSize === 'Large (up to 48×72)') {
    windowBasePrice = 450;
  } else if (windowSize === 'Oversized / Custom') {
    windowBasePrice = 550;
  }

  let doorBasePrice = 0;
  if (doorType === 'Entry Door') {
    doorBasePrice = 800;
  } else if (doorType === 'Sliding Door') {
    doorBasePrice = 1100;
  } else if (doorType === 'French Door') {
    doorBasePrice = 1400;
  }

  const windowTotal = windowCount * windowBasePrice;
  const doorTotal = doorCount * doorBasePrice;
  
  const totalUnits = windowCount + doorCount;
  let trimPrice = 0;
  if (trimPreference === 'Standard Trim') {
    trimPrice = 50;
  } else if (trimPreference === 'Custom Trim') {
    trimPrice = 150;
  }

  const trimTotal = totalUnits * trimPrice;
  const subtotal = windowTotal + doorTotal + trimTotal;

  const estimateLow = Math.round(subtotal * 0.85);
  const estimateHigh = Math.round(subtotal * 1.15);

  const breakdown = [];
  
  if (windowCount > 0) {
    breakdown.push({
      item: `${windowCount} × ${windowSize} Windows`,
      amount: windowTotal
    });
  }
  
  if (doorCount > 0) {
    breakdown.push({
      item: `${doorCount} × ${doorType}`,
      amount: doorTotal
    });
  }

  if (trimTotal > 0) {
    breakdown.push({
      item: `${trimPreference} (${totalUnits} units)`,
      amount: trimTotal
    });
  }

  return {
    estimateLow,
    estimateHigh,
    subtotal,
    breakdown
  };
}
