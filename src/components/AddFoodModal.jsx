import React, { useState, useEffect } from 'react';
import { X, Flame, Beef, Wheat, Droplet, BookmarkCheck } from 'lucide-react';

const MEAL_NAMES = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '點心 / 加餐',
};

export default function AddFoodModal({ isOpen, onClose, mealType, onAddFood }) {
  const [name, setName] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [calories, setCalories] = useState('');
  const [autoCalcCal, setAutoCalcCal] = useState(true);
  const [saveToFavorites, setSaveToFavorites] = useState(true);
  const [notes, setNotes] = useState('');

  // 數值變動時自動計算大卡
  useEffect(() => {
    if (autoCalcCal) {
      const p = parseFloat(protein) || 0;
      const c = parseFloat(carbs) || 0;
      const f = parseFloat(fat) || 0;
      const calc = Math.round(p * 4 + c * 4 + f * 9);
      setCalories(calc > 0 ? String(calc) : '');
    }
  }, [protein, carbs, fat, autoCalcCal]);

  // 重置表單
  useEffect(() => {
    if (isOpen) {
      setName('');
      setProtein('');
      setCarbs('');
      setFat('');
      setCalories('');
      setAutoCalcCal(true);
      setSaveToFavorites(true);
      setNotes('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddFood(
      mealType,
      {
        name: name.trim(),
        protein: parseFloat(protein) || 0,
        carbs: parseFloat(carbs) || 0,
        fat: parseFloat(fat) || 0,
        calories: parseInt(calories, 10) || 0,
        notes: notes.trim(),
      },
      saveToFavorites
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div 
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 彈窗標題列 */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-2">
            <span className="text-xl">✍️</span>
            <div>
              <h3 className="text-base font-bold text-slate-800">手動新增餐點</h3>
              <p className="text-xs text-slate-500">記錄到：{MEAL_NAMES[mealType] || '餐點'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 表單內容 */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* 食物名稱 */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              食物名稱 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="例如：超商黑胡椒雞胸肉、茶葉蛋 2 顆"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white transition-all"
            />
          </div>

          {/* 三大營養素輸入 (3 欄) */}
          <div className="grid grid-cols-3 gap-2.5">
            {/* 蛋白質 */}
            <div className="bg-rose-50/50 p-2.5 rounded-xl border border-rose-100">
              <label className="flex items-center gap-1 text-xs font-semibold text-rose-700 mb-1">
                <Beef className="w-3.5 h-3.5" />
                <span>蛋白質 (g)</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="0"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="w-full px-2 py-1.5 text-sm font-semibold bg-white border border-rose-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-rose-400 text-slate-800"
              />
            </div>

            {/* 碳水化合物 */}
            <div className="bg-amber-50/50 p-2.5 rounded-xl border border-amber-100">
              <label className="flex items-center gap-1 text-xs font-semibold text-amber-700 mb-1">
                <Wheat className="w-3.5 h-3.5" />
                <span>碳水 (g)</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="0"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="w-full px-2 py-1.5 text-sm font-semibold bg-white border border-amber-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-400 text-slate-800"
              />
            </div>

            {/* 脂肪 */}
            <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100">
              <label className="flex items-center gap-1 text-xs font-semibold text-emerald-700 mb-1">
                <Droplet className="w-3.5 h-3.5" />
                <span>脂肪 (g)</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="0"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className="w-full px-2 py-1.5 text-sm font-semibold bg-white border border-emerald-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-400 text-slate-800"
              />
            </div>
          </div>

          {/* 總熱量大卡 (自動換算或自訂) */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-700 block">換算總熱量 (kcal)</span>
                <span className="text-[10px] text-slate-400">公式：碳水×4 + 蛋白×4 + 脂×9</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                placeholder="0"
                value={calories}
                onChange={(e) => {
                  setAutoCalcCal(false);
                  setCalories(e.target.value);
                }}
                className="w-20 px-2 py-1 text-right text-sm font-bold bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-orange-400 text-slate-900"
              />
              <span className="text-xs font-bold text-slate-500">大卡</span>
            </div>
          </div>

          {/* 備註 */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">備註說明（選填）</label>
            <input
              type="text"
              placeholder="例如：約 150g、半糖、去皮"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-400 text-slate-700"
            />
          </div>

          {/* 存入常用清單勾選 */}
          <label className="flex items-center gap-2 p-2.5 bg-emerald-50/70 border border-emerald-200/70 rounded-xl cursor-pointer hover:bg-emerald-50 transition-colors">
            <input
              type="checkbox"
              checked={saveToFavorites}
              onChange={(e) => setSaveToFavorites(e.target.checked)}
              className="w-4 h-4 rounded-sm text-emerald-600 focus:ring-emerald-500 border-slate-300"
            />
            <div className="text-xs">
              <span className="font-semibold text-emerald-900 flex items-center gap-1">
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" />
                同時存入常用食物庫
              </span>
              <span className="text-[11px] text-emerald-700 block">之後在首頁可「一鍵快速加入」這道食物</span>
            </div>
          </label>

          {/* 按鈕列 */}
          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-700 rounded-xl shadow-md transition-colors cursor-pointer"
            >
              確認加入
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
