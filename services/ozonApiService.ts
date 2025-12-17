
import { OzonApiCategory, OzonCategory } from '../types';

const CLIENT_ID = (typeof process !== 'undefined' && process.env.OZON_CLIENT_ID) || '';
const API_KEY = (typeof process !== 'undefined' && process.env.OZON_API_KEY) || '';

// Запасной список популярных категорий, если API недоступно
const FALLBACK_CATEGORIES: OzonCategory[] = [
  { name: "Электроника > Смартфоны", category_id: 1, commissionFBO: 8, commissionFBS: 10 },
  { name: "Электроника > Ноутбуки", category_id: 2, commissionFBO: 6, commissionFBS: 8 },
  { name: "Дом и сад > Кухонная утварь", category_id: 3, commissionFBO: 15, commissionFBS: 17 },
  { name: "Одежда > Женская одежда", category_id: 5, commissionFBO: 18, commissionFBS: 20 },
  { name: "Красота и здоровье > Парфюмерия", category_id: 7, commissionFBO: 14, commissionFBS: 16 },
  { name: "Автотовары > Запчасти", category_id: 9, commissionFBO: 12, commissionFBS: 14 },
  { name: "Детские товары > Игрушки", category_id: 11, commissionFBO: 15, commissionFBS: 17 }
];

export const fetchOzonCategoryTree = async (): Promise<OzonCategory[]> => {
  if (!CLIENT_ID || !API_KEY) {
    console.warn('API ключи Ozon не настроены. Используются стандартные категории.');
    return FALLBACK_CATEGORIES;
  }

  try {
    const response = await fetch('https://api-seller.ozon.ru/v1/categories/tree', {
      method: 'POST',
      headers: {
        'Client-Id': CLIENT_ID,
        'Api-Key': API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ category_id: 0, language: 'DEFAULT' })
    });

    if (!response.ok) throw new Error('CORS or API Error');

    const data = await response.json();
    return flattenCategories(data.result);
  } catch (error) {
    console.error('Используется резервный список категорий из-за ошибки запроса:', error);
    return FALLBACK_CATEGORIES;
  }
};

function flattenCategories(nodes: OzonApiCategory[], path: string = ''): OzonCategory[] {
  let result: OzonCategory[] = [];
  for (const node of nodes) {
    const currentPath = path ? `${path} > ${node.title}` : node.title;
    if (node.children && node.children.length > 0) {
      result = [...result, ...flattenCategories(node.children, currentPath)];
    } else {
      result.push({
        name: currentPath,
        category_id: node.category_id,
        commissionFBO: 15, // Дефолтные значения, так как дерево не шлет комиссии
        commissionFBS: 17
      });
    }
  }
  return result;
}
