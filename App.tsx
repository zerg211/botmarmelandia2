
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { FulfillmentType, TaxSystem, PaymentSchedule, CalculatorState, OzonCategory } from './types';
import { calculateOzonEconomics } from './services/calculatorLogic';
import { fetchOzonCategoryTree } from './services/ozonApiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calculator'>('calculator');
  const [state, setState] = useState<CalculatorState>({
    fulfillment: FulfillmentType.FBO,
    svdTime: 45,
    returnsRate: 95,
    selectedCategory: null,
    priceInputMode: 'price',
    sellingPrice: 2500,
    costPrice: 850,
    paymentSchedule: PaymentSchedule.STANDARD,
    hasOzonBank: true,
    advertisingRate: 10,
    otherExpenses: 30,
    taxSystem: TaxSystem.USN_INCOME,
    taxRate: 6,
    vat: 'Без НДС',
    length: 25,
    width: 15,
    height: 10,
    weight: 0.5
  });

  const [allCategories, setAllCategories] = useState<OzonCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchOzonCategoryTree().then(cats => {
      setAllCategories(cats);
      setIsLoading(false);
    });
  }, []);

  const suggestions = useMemo(() => {
    if (!search || search.length < 2) return [];
    const lowSearch = search.toLowerCase();
    return allCategories
      .filter(c => c.name.toLowerCase().includes(lowSearch))
      .slice(0, 50);
  }, [search, allCategories]);

  const result = useMemo(() => calculateOzonEconomics(state), [state]);

  const update = (key: keyof CalculatorState, val: any) => setState(p => ({ ...p, [key]: val }));

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-[#F0F2F5] font-sans text-[#1A1D23]">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-[#005BFF] rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <i className="fas fa-calculator text-white text-sm"></i>
            </div>
            <span className="font-black text-xl tracking-tighter">
              MARMELANDIA <span className="text-[#005BFF]">OZON</span>
            </span>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-2xl">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`px-8 py-2.5 text-xs font-black rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-white shadow-md scale-105 text-[#005BFF]' : 'text-slate-500 hover:text-slate-800'}`}
            >
              ДАШБОРД
            </button>
            <button 
              onClick={() => setActiveTab('calculator')}
              className={`px-8 py-2.5 text-xs font-black rounded-xl transition-all ${activeTab === 'calculator' ? 'bg-white shadow-md scale-105 text-[#005BFF]' : 'text-slate-500 hover:text-slate-800'}`}
            >
              КАЛЬКУЛЯТОР
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {activeTab === 'dashboard' ? (
          <div className="bg-white p-24 rounded-[40px] text-center shadow-sm border border-slate-200">
             {/* ВСТАВЬТЕ СЮДА ВАШ КОД ДАШБОРДА */}
             <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-rocket text-3xl text-slate-300"></i>
             </div>
             <h2 className="text-2xl font-black mb-2">Ваш Дашборд</h2>
             <p className="text-slate-400 max-w-md mx-auto">Интегрируйте ваш существующий код здесь.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-8 animate-fadeIn">
            <div className="space-y-6">
              <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-200">
                <h3 className="text-lg font-black mb-6">Схема работы</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { id: FulfillmentType.FBO, label: 'FBO', desc: 'Склад Ozon' },
                    { id: FulfillmentType.FBS, label: 'FBS', desc: 'Ваш склад' },
                    { id: FulfillmentType.FRESH, label: 'Fresh', desc: 'Даркстор' },
                    { id: FulfillmentType.R_FBS, label: 'rFBS', desc: 'Своя дост.' }
                  ].map(item => (
                    <button
                      key={item.id}
                      onClick={() => update('fulfillment', item.id)}
                      className={`p-5 rounded-2xl border text-left transition-all relative overflow-hidden ${state.fulfillment === item.id ? 'border-[#005BFF] bg-blue-50/50 ring-2 ring-[#005BFF]' : 'border-slate-100 hover:bg-slate-50'}`}
                    >
                      <div className="font-black text-base">{item.label}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase mt-1">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#FFF3F5] rounded-[32px] p-8 border border-[#FFE1E6] relative overflow-visible" ref={dropdownRef}>
                <h3 className="text-[11px] font-black uppercase text-[#F91155] tracking-widest mb-4">Категория товара</h3>
                <div className="relative">
                  <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-[#F91155]/30"></i>
                  <input 
                    placeholder={isLoading ? "Загрузка категорий..." : "Поиск категории..."}
                    value={search || (state.selectedCategory?.name || '')}
                    onChange={e => { setSearch(e.target.value); setShowDropdown(true); }}
                    onFocus={() => setShowDropdown(true)}
                    className="w-full pl-14 pr-6 py-5 bg-white border border-[#FFE1E6] rounded-2xl outline-none font-bold text-sm shadow-sm"
                  />
                  {showDropdown && suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-3 bg-white border border-slate-100 rounded-[24px] shadow-2xl z-[100] max-h-80 overflow-y-auto p-2">
                      {suggestions.map((cat, i) => (
                        <div 
                          key={i} 
                          onClick={() => { update('selectedCategory', cat); setSearch(''); setShowDropdown(false); }}
                          className="p-4 hover:bg-[#FFF3F5] hover:text-[#F91155] cursor-pointer text-xs font-bold rounded-xl"
                        >
                          {cat.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-[32px] p-7 border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-end mb-5">
                    <span className="text-[10px] font-black text-slate-400 uppercase">СВД</span>
                    <span className="text-xl font-black text-[#005BFF]">{state.svdTime} ч</span>
                  </div>
                  <input type="range" min="10" max="120" value={state.svdTime} onChange={e => update('svdTime', +e.target.value)} className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#005BFF]" />
                </div>
                <div className="bg-white rounded-[32px] p-7 border border-slate-100 shadow-sm">
                  <div className="flex justify-between items-end mb-5">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Выкуп</span>
                    <span className="text-xl font-black text-[#005BFF]">{state.returnsRate}%</span>
                  </div>
                  <input type="range" min="0" max="100" value={state.returnsRate} onChange={e => update('returnsRate', +e.target.value)} className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#005BFF]" />
                </div>
              </div>

              <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-10">
                  <div className="relative">
                    <label className="absolute -top-2.5 left-5 bg-white px-2 text-[10px] font-black text-red-500 uppercase">Цена продажи</label>
                    <input type="number" value={state.sellingPrice} onChange={e => update('sellingPrice', +e.target.value)} className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-black text-2xl outline-none focus:border-[#005BFF]" />
                  </div>
                  <div className="relative">
                    <label className="absolute -top-2.5 left-5 bg-white px-2 text-[10px] font-black text-slate-400 uppercase">Себестоимость</label>
                    <input type="number" value={state.costPrice} onChange={e => update('costPrice', +e.target.value)} className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-black text-2xl outline-none focus:border-[#005BFF]" />
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  {['length', 'width', 'height', 'weight'].map(key => (
                    <div key={key}>
                      <input 
                        type="number" 
                        value={state[key as keyof CalculatorState] as number} 
                        onChange={e => update(key as any, +e.target.value)} 
                        className="w-full p-4 bg-white border border-slate-200 rounded-xl text-center font-bold text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="lg:sticky lg:top-24">
                <div className="bg-[#1A1D23] rounded-[40px] p-10 text-white shadow-2xl relative overflow-hidden">
                  <div className="flex justify-between items-center mb-10">
                    <span className="text-[11px] font-black text-slate-400 uppercase">Маржа</span>
                    <div className={`px-5 py-2 rounded-full font-black text-xs ${result.margin > 20 ? 'bg-[#00B341]' : 'bg-[#F91155]'}`}>
                      {Math.round(result.margin)}%
                    </div>
                  </div>
                  <div className="mb-10">
                    <p className="text-[#8B949E] text-[11px] font-black uppercase mb-3">Чистая прибыль</p>
                    <h2 className="text-6xl font-black tracking-tighter">
                      {Math.round(result.netProfit).toLocaleString()} <span className="text-2xl text-slate-500">₽</span>
                    </h2>
                  </div>
                  <div className="space-y-5 pt-8 border-t border-white/5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold">ROI</span>
                      <span className="font-black text-green-400">{Math.round(result.roi)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold">Расходы Ozon</span>
                      <span className="font-black">-{Math.round(result.commission + result.logistics + result.lastMile).toLocaleString()} ₽</span>
                    </div>
                  </div>
                  <button className="w-full mt-12 py-6 bg-[#005BFF] rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl">
                    Сохранить расчет
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
