
import { CalculatorState, CalculationResult, FulfillmentType } from '../types';

export const calculateOzonEconomics = (state: CalculatorState): CalculationResult => {
  const {
    sellingPrice, costPrice, fulfillment, svdTime, returnsRate,
    advertisingRate, otherExpenses, taxRate, length, width, height, weight,
    hasOzonBank, selectedCategory
  } = state;

  // 1. Комиссия маркетплейса
  const commRate = selectedCategory 
    ? (fulfillment === FulfillmentType.FBO ? selectedCategory.commissionFBO : selectedCategory.commissionFBS)
    : 15;
  const commission = (sellingPrice * commRate) / 100;

  // 2. Эквайринг (зависит от банка)
  const acquiring = sellingPrice * (hasOzonBank ? 0.012 : 0.015);

  // 3. Логистика (учет объемного веса и СВД)
  const volWeight = (length * width * height) / 5000;
  const chargingWeight = Math.max(weight, volWeight);
  
  // Коэффициент СВД: за каждые 5ч отклонения от 45ч +/- 1%
  const svdFactor = 1 + (svdTime - 45) * 0.002; 
  
  let baseLogistics = fulfillment === FulfillmentType.FBO 
    ? 58 + (chargingWeight * 5)
    : 70 + (chargingWeight * 8);
    
  const logistics = baseLogistics * svdFactor;

  // 4. Последняя миля (5.5% от цены, но в пределах 60-500 руб)
  const lastMile = Math.min(Math.max(sellingPrice * 0.055, 60), 500);

  // 5. Обработка возвратов и невыкупов (упрощенная модель)
  const returnsFactor = (100 - returnsRate) / 100;
  const returnsCost = (logistics * 0.8 + 50) * returnsFactor;

  // 6. Налоги (УСН)
  const tax = sellingPrice * (taxRate / 100);

  // 7. Реклама
  const promo = (sellingPrice * advertisingRate) / 100;

  // Итоговые показатели
  const totalOzonFee = commission + acquiring + logistics + lastMile + returnsCost + promo;
  const totalExpenses = costPrice + totalOzonFee + otherExpenses + tax;
  const netProfit = sellingPrice - totalExpenses;
  
  return {
    margin: sellingPrice > 0 ? (netProfit / sellingPrice) * 100 : 0,
    netProfit,
    roi: costPrice > 0 ? (netProfit / costPrice) * 100 : 0,
    commission,
    acquiring,
    logistics,
    lastMile,
    returnsCost,
    tax,
    totalExpenses,
    ozonReward: commission + acquiring + logistics + lastMile
  };
};
