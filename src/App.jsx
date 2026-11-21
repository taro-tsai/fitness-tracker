import React, { useState } from 'react';
import Header from './components/Header';
import MealSection from './components/MealSection';
import AddFoodModal from './components/AddFoodModal';
import ImageVisionModal from './components/ImageVisionModal';
import SettingsModal from './components/SettingsModal';
import { useFitnessData } from './hooks/useFitnessData';
import { Plus, Camera, Sparkles, Dumbbell } from 'lucide-react';

export default function App() {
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
  } = useFitnessData();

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
      {/* 頂部固定儀表板 */}
      <Header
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
      />

      {/* 主要內容區：早、中、晚三餐 */}
      <main className="max-w-3xl w-full mx-auto px-4 py-4 flex-1">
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
    </div>
  );
}
