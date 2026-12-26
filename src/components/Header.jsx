import React from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Settings as SettingsIcon, 
  Flame, 
  Beef, 
  Wheat, 
  Droplet,
  Dumbbell,
  Wallet,
  Cloud,
  User
} from 'lucide-react';

const TABS = [
  { id: 'calories', label: '熱量計算', icon: Flame },
  { id: 'workout', label: '健身菜單', icon: Dumbbell },
  { id: 'expense', label: '每天記帳', icon: Wallet },
];

export default function Header({ 
  activeTab,
  onChangeTab,
  currentDate, 
  isToday, 
  goToToday, 
  changeDateByOffset, 
  goToDate, 
  targets, 
  targetCalories, 
  dailyTotals, 
  remaining, 
  onOpenSettings,
  user,
  syncStatus,
  onOpenAuth
}) {
  // 計算百分比（上限 100% 避免進度條爆掉，但在數值中如實呈現）
  const calPercent = targetCalories > 0 ? Math.min(100, Math.round((dailyTotals.calories / targetCalories) * 100)) : 0;
  const pPercent = targets.protein > 0 ? Math.min(100, Math.round((dailyTotals.protein / targets.protein) * 100)) : 0;
  const cPercent = targets.carbs > 0 ? Math.min(100, Math.round((dailyTotals.carbs / targets.carbs) * 100)) : 0;
  const fPercent = targets.fat > 0 ? Math.min(100, Math.round((dailyTotals.fat / targets.fat) * 100)) : 0;

  return (
    <header className="bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-3xl mx-auto px-4 py-3">
        {/* 最頂部：標題與設定按鈕 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💪</span>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-tight">健身飲食紀錄</h1>
              <p className="text-xs text-slate-500">熱量追蹤 · 健身菜單 · 每天記帳</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenAuth}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                user
                  ? 'text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80'
                  : 'text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300'
              }`}
              title={user ? `已登入：${user.email}` : '登入以同步雲端資料'}
            >
              {user ? (
                <Cloud className={`w-4 h-4 ${syncStatus === 'error' ? 'text-rose-500' : 'text-emerald-600'}`} />
              ) : (
                <User className="w-4 h-4 text-slate-600" />
              )}
              <span>{user ? (syncStatus === 'syncing' ? '同步中' : '已同步') : '登入'}</span>
            </button>

            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 rounded-lg transition-colors cursor-pointer"
              title="設定目標與 API Key"
            >
              <SettingsIcon className="w-4 h-4 text-slate-600" />
              <span>設定</span>
            </button>
          </div>
        </div>

        {/* 分頁切換列 */}
        <nav className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl mb-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 以下日期切換列與儀表板僅在「熱量計算」分頁顯示 */}
        {activeTab === 'calories' && (
          <>
            {/* 日期切換列 */}
            <div className="flex items-center justify-between bg-slate-50 border border-slate-200/80 rounded-xl px-2 py-1.5 mb-3">
          <button
            onClick={() => changeDateByOffset(-1)}
            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white active:bg-slate-200 rounded-lg transition-all cursor-pointer"
            title="前一天"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 cursor-pointer">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <input
                type="date"
                value={currentDate}
                onChange={(e) => e.target.value && goToDate(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 focus:outline-hidden text-sm"
              />
            </label>
            {!isToday && (
              <button
                onClick={goToToday}
                className="text-[11px] font-medium bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full hover:bg-emerald-200 active:bg-emerald-300 transition-colors cursor-pointer"
              >
                回到今天
              </button>
            )}
          </div>

          <button
            onClick={() => changeDateByOffset(1)}
            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white active:bg-slate-200 rounded-lg transition-all cursor-pointer"
            title="後一天"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* 今日核心儀表板：總熱量 + 三大營養素 */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-4 shadow-md">
          {/* 總熱量大卡卡片 */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-slate-300">今日熱量攝取</span>
            </div>

            <div className="text-right">
              <span className="text-xl font-bold text-white tracking-tight">{dailyTotals.calories}</span>
              <span className="text-xs text-slate-400 font-normal"> / {targetCalories} kcal</span>
            </div>
          </div>

          {/* 總熱量進度條 */}
          <div className="w-full bg-slate-700/60 rounded-full h-2.5 mb-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                dailyTotals.calories > targetCalories ? 'bg-rose-500' : 'bg-gradient-to-r from-orange-400 to-amber-400'
              }`}
              style={{ width: `${calPercent}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-xs text-slate-400 mb-4">
            <span>達成度 {calPercent}%</span>
            <span className={remaining.calories >= 0 ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
              {remaining.calories >= 0 ? `還可攝取 ${remaining.calories} kcal` : `超出額度 ${Math.abs(remaining.calories)} kcal`}
            </span>
          </div>

          {/* 三大營養素進度條 (3 欄) */}
          <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-slate-700/80">
            {/* 蛋白質 */}
            <div className="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700/50">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1 text-xs font-medium text-rose-300">
                  <Beef className="w-3.5 h-3.5 text-rose-400" />
                  <span>蛋白質</span>
                </div>
                <span className="text-[11px] text-slate-400">{pPercent}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-1.5 mb-1.5 overflow-hidden">
                <div 
                  className="bg-rose-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${pPercent}%` }}
                />
              </div>
              <div className="text-[11px] flex justify-between text-slate-300 font-medium">
                <span>{dailyTotals.protein}g</span>
                <span className="text-slate-400">/ {targets.protein}g</span>
              </div>
            </div>

            {/* 碳水化合物 */}
            <div className="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700/50">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1 text-xs font-medium text-amber-300">
                  <Wheat className="w-3.5 h-3.5 text-amber-400" />
                  <span>碳水</span>
                </div>
                <span className="text-[11px] text-slate-400">{cPercent}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-1.5 mb-1.5 overflow-hidden">
                <div 
                  className="bg-amber-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${cPercent}%` }}
                />
              </div>
              <div className="text-[11px] flex justify-between text-slate-300 font-medium">
                <span>{dailyTotals.carbs}g</span>
                <span className="text-slate-400">/ {targets.carbs}g</span>
              </div>
            </div>

            {/* 脂肪 */}
            <div className="bg-slate-800/80 rounded-xl p-2.5 border border-slate-700/50">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1 text-xs font-medium text-emerald-300">
                  <Droplet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>脂肪</span>
                </div>
                <span className="text-[11px] text-slate-400">{fPercent}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-1.5 mb-1.5 overflow-hidden">
                <div 
                  className="bg-emerald-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${fPercent}%` }}
                />
              </div>
              <div className="text-[11px] flex justify-between text-slate-300 font-medium">
                <span>{dailyTotals.fat}g</span>
                <span className="text-slate-400">/ {targets.fat}g</span>
              </div>
            </div>
          </div>
        </div>
          </>
        )}
      </div>
    </header>
  );
}
