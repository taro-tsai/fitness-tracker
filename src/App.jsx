import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MealSection from './components/MealSection';
import AddFoodModal from './components/AddFoodModal';
import ImageVisionModal from './components/ImageVisionModal';
import SettingsModal from './components/SettingsModal';
import AuthModal from './components/AuthModal';
import { useFitnessData } from './hooks/useFitnessData';
import { supabase } from './services/supabase';
import { Plus, Camera, Sparkles, Dumbbell, Wallet } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // 監聽 Supabase 登入狀態
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const {
    currentDate,
    isToday,
    goToDate,
    goToToday,
    changeDateByOffset,
    targets,
    targetCalories,
    currentDayMeals,
    mealTotals,
    dailyTotals,
    remaining,
    favorites,
    apiKey,
    setApiKey,
    addFoodItem,
    removeFoodItem,
    addFavorite,
    removeFavorite,
    updateTargets,
    clearDayLogs,
    syncStatus,
    lastSyncedAt,
    importLocalToCloud,
  } = useFitnessData(user);

  // 分頁狀態：calories (熱量計算) | workout (健身菜單) | expense (每天記帳)
  const [activeTab, setActiveTab] = useState('calories');

  // 彈窗狀態
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isVisionModalOpen, setIsVisionModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [activeMealType, setActiveMealType] = useState('breakfast');

  // 開啟手動新增
  const handleOpenAddModal = (mealType) => {
    setActiveMealType(mealType);
    setIsAddModalOpen(true);
  };

  // 開啟 AI 拍照辨識
  const handleOpenVisionModal = (mealType) => {
    setActiveMealType(mealType);
    setIsVisionModalOpen(true);
  };

  // 常用食物一鍵加入
  const handleQuickAddFavorite = (mealType, fav) => {
    addFoodItem(mealType, fav, false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col selection:bg-emerald-500 selection:text-white pb-16">
      {/* 頂部導覽與儀表板（隨頁面捲動，不固定釘選） */}
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        currentDate={currentDate}
        isToday={isToday}
        goToToday={goToToday}
        changeDateByOffset={changeDateByOffset}
        goToDate={goToDate}
        targets={targets}
        targetCalories={targetCalories}
        dailyTotals={dailyTotals}
        remaining={remaining}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        user={user}
        syncStatus={syncStatus}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* 主要內容區 */}
      <main className="max-w-3xl w-full mx-auto px-4 py-4 flex-1">
        {activeTab === 'calories' && (
          <>
            {/* 早餐 */}
            <MealSection
              mealType="breakfast"
              items={currentDayMeals.breakfast}
              totals={mealTotals.breakfast}
              favorites={favorites}
              onOpenAddModal={handleOpenAddModal}
              onOpenVisionModal={handleOpenVisionModal}
              onRemoveItem={removeFoodItem}
              onQuickAddFavorite={handleQuickAddFavorite}
            />

            {/* 午餐 */}
            <MealSection
              mealType="lunch"
              items={currentDayMeals.lunch}
              totals={mealTotals.lunch}
              favorites={favorites}
              onOpenAddModal={handleOpenAddModal}
              onOpenVisionModal={handleOpenVisionModal}
              onRemoveItem={removeFoodItem}
              onQuickAddFavorite={handleQuickAddFavorite}
            />

            {/* 晚餐 */}
            <MealSection
              mealType="dinner"
              items={currentDayMeals.dinner}
              totals={mealTotals.dinner}
              favorites={favorites}
              onOpenAddModal={handleOpenAddModal}
              onOpenVisionModal={handleOpenVisionModal}
              onRemoveItem={removeFoodItem}
              onQuickAddFavorite={handleQuickAddFavorite}
            />

            {/* 點心 / 加餐 */}
            <MealSection
              mealType="snack"
              items={currentDayMeals.snack}
              totals={mealTotals.snack}
              favorites={favorites}
              onOpenAddModal={handleOpenAddModal}
              onOpenVisionModal={handleOpenVisionModal}
              onRemoveItem={removeFoodItem}
              onQuickAddFavorite={handleQuickAddFavorite}
            />

            {/* 底部健身新手小提示卡片 */}
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 text-xs text-emerald-900 flex items-start gap-3 mt-6">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Dumbbell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-emerald-950 mb-0.5">新手健身飲食小訣竅</h4>
                <p className="text-emerald-800 leading-relaxed">
                  蛋白質建議每天攝取體重（公斤）× 1.6～2.2 公克；減脂看總熱量赤字，增肌確保足夠熱量與蛋白質，並維持規律訓練！
                </p>
              </div>
            </div>
          </>
        )}

        {activeTab === 'workout' && (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <Dumbbell className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-slate-800 mb-1">健身菜單</h2>
            <p className="text-xs text-slate-500">
              此分頁已預留完成！之後可以一起討論要放哪些功能（例如：一週課表、動作組數／重量紀錄、練完打勾等）。
            </p>
          </div>
        )}

        {activeTab === 'expense' && (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3">
              <Wallet className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-slate-800 mb-1">每天記帳</h2>
            <p className="text-xs text-slate-500">
              此分頁已預留完成！之後可以一起討論要放哪些功能（例如：每日支出／收入、分類標籤、每月總計等）。
            </p>
          </div>
        )}
      </main>

      {/* 彈窗元件們 */}
      <AddFoodModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        mealType={activeMealType}
        onAddFood={addFoodItem}
      />

      <ImageVisionModal
        isOpen={isVisionModalOpen}
        onClose={() => setIsVisionModalOpen(false)}
        mealType={activeMealType}
        apiKey={apiKey}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onAddFood={addFoodItem}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        targets={targets}
        onUpdateTargets={updateTargets}
        apiKey={apiKey}
        onSaveApiKey={setApiKey}
        favorites={favorites}
        onRemoveFavorite={removeFavorite}
        onClearDayLogs={clearDayLogs}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        user={user}
        syncStatus={syncStatus}
        lastSyncedAt={lastSyncedAt}
        onImportLocalData={importLocalToCloud}
      />
    </div>
  );
}
