import React from 'react';
import { 
  Plus, 
  Camera, 
  Trash2, 
  Sun, 
  Sunrise, 
  Moon, 
  Cookie,
  Sparkles,
  Zap
} from 'lucide-react';

const MEAL_CONFIG = {
  breakfast: {
    title: '早餐',
    icon: Sunrise,
    gradient: 'from-amber-500/10 to-orange-500/10',
    iconColor: 'text-amber-500',
    borderColor: 'border-amber-200/80',
    badgeBg: 'bg-amber-100 text-amber-800',
  },
  lunch: {
    title: '午餐',
    icon: Sun,
    gradient: 'from-emerald-500/10 to-teal-500/10',
    iconColor: 'text-emerald-500',
    borderColor: 'border-emerald-200/80',
    badgeBg: 'bg-emerald-100 text-emerald-800',
  },
  dinner: {
    title: '晚餐',
    icon: Moon,
    gradient: 'from-indigo-500/10 to-purple-500/10',
    iconColor: 'text-indigo-500',
    borderColor: 'border-indigo-200/80',
    badgeBg: 'bg-indigo-100 text-indigo-800',
  },
  snack: {
    title: '點心 / 加餐',
    icon: Cookie,
    gradient: 'from-fuchsia-500/10 to-pink-500/10',
    iconColor: 'text-fuchsia-500',
    borderColor: 'border-fuchsia-200/80',
    badgeBg: 'bg-fuchsia-100 text-fuchsia-800',
  },
};

export default function MealSection({
  mealType,
  items = [],
  totals = { calories: 0, protein: 0, carbs: 0, fat: 0 },
  favorites = [],
  onOpenAddModal,
  onOpenVisionModal,
  onRemoveItem,
  onQuickAddFavorite,
}) {
  const config = MEAL_CONFIG[mealType] || MEAL_CONFIG.breakfast;
  const IconComponent = config.icon;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden mb-4 transition-all">
      {/* 餐點頂部列 */}
      <div className={`p-4 bg-gradient-to-r ${config.gradient} border-b border-slate-100 flex items-center justify-between`}>
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center ${config.iconColor}`}>
            <IconComponent className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-800">{config.title}</h2>
              <span className="text-xs text-slate-400 font-normal">({items.length} 項)</span>
            </div>
            <p className="text-[11px] text-slate-500">
              {totals.calories} kcal · 蛋 {totals.protein}g · 碳 {totals.carbs}g · 脂 {totals.fat}g
            </p>
          </div>
        </div>

        {/* 右側按鈕：拍照辨識 & 手動新增 */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onOpenVisionModal(mealType)}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-white hover:bg-emerald-50 active:bg-emerald-100 border border-emerald-300/80 rounded-lg shadow-xs transition-colors cursor-pointer"
            title="拍照或上傳圖片 AI 辨識"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI 辨識</span>
          </button>

          <button
            onClick={() => onOpenAddModal(mealType)}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-700 rounded-lg shadow-xs transition-colors cursor-pointer"
            title="手動新增食物"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新增</span>
          </button>
        </div>
      </div>

      {/* 常用食物快捷標籤（一鍵加入） */}
      {favorites.length > 0 && (
        <div className="px-4 py-2 bg-slate-50/70 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 shrink-0 mr-1">
            <Zap className="w-3 h-3 text-amber-500" />
            <span>常用一鍵加入:</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {favorites.map((fav) => (
              <button
                key={fav.id}
                onClick={() => onQuickAddFavorite(mealType, fav)}
                className="shrink-0 text-[11px] font-medium bg-white hover:bg-emerald-50 active:bg-emerald-100 text-slate-700 hover:text-emerald-700 border border-slate-200/90 hover:border-emerald-300 rounded-lg px-2 py-1 shadow-2xs transition-all cursor-pointer flex items-center gap-1"
                title={`點擊加入 ${fav.name} (蛋 ${fav.protein}g / 碳 ${fav.carbs}g / 脂 ${fav.fat}g)`}
              >
                <span>{fav.name}</span>
                <span className="text-[10px] text-slate-400 font-normal">({fav.calories}k)</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 該餐食物清單 */}
      <div className="p-4">
        {items.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <p className="text-xs text-slate-400 mb-1">尚未記錄{config.title}</p>
            <p className="text-[11px] text-slate-400">點擊上方「常用一鍵加入」或「新增」記錄餐點</p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="group flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 hover:bg-slate-100/80 border border-slate-200/60 transition-colors"
              >
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800 truncate">{item.name}</span>
                    <span className="text-xs font-bold text-slate-700 bg-white px-2 py-0.5 rounded-md border border-slate-200/80 shrink-0">
                      {item.calories} <span className="text-[10px] font-normal text-slate-500">kcal</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1">
                    <span className="text-rose-600 font-medium">蛋 {item.protein}g</span>
                    <span>·</span>
                    <span className="text-amber-600 font-medium">碳 {item.carbs}g</span>
                    <span>·</span>
                    <span className="text-emerald-600 font-medium">脂 {item.fat}g</span>
                    {item.notes && (
                      <>
                        <span>·</span>
                        <span className="text-slate-400 truncate max-w-[120px] sm:max-w-[200px]" title={item.notes}>
                          {item.notes}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* 刪除按鈕 */}
                <button
                  onClick={() => onRemoveItem(mealType, item.id)}
                  className="opacity-60 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                  title="刪除此項"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
