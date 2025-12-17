
import { FulfillmentType, TaxSystem, CalculatorState, PaymentSchedule } from './types';

// Fix: Corrected INITIAL_STATE to match CalculatorState interface exactly.
// Removed: commissionRate, storageDays, packagingCost, and volumeMode (not in interface).
// Added: missing required fields (svdTime, selectedCategory, priceInputMode, paymentSchedule, hasOzonBank, taxRate, vat).
// Fixed: TaxSystem.USN_6 -> TaxSystem.USN_INCOME.
export const INITIAL_STATE: CalculatorState = {
  sellingPrice: 1500,
  costPrice: 500,
  weight: 0.5,
  length: 20,
  width: 15,
  height: 5,
  fulfillment: FulfillmentType.FBO,
  advertisingRate: 10,
  otherExpenses: 0,
  returnsRate: 5,
  taxSystem: TaxSystem.USN_INCOME,
  svdTime: 45,
  // Fix: Renamed 'category' to 'selectedCategory' and set to null as per interface definition.
  selectedCategory: null,
  priceInputMode: 'price',
  paymentSchedule: PaymentSchedule.STANDARD,
  hasOzonBank: false,
  taxRate: 6,
  vat: 'Без НДС'
};

export const OZON_BLUE = '#005BFF';
export const OZON_PINK = '#F91155';
