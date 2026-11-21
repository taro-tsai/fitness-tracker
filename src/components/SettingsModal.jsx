import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  Key, 
  Target, 
  ExternalLink, 
  Eye, 
  EyeOff, 
  Check, 
  Trash2, 
  Download, 
  AlertTriangle,
  Flame,
  Beef,
  Wheat,
  Droplet
} from 'lucide-react';

export default function SettingsModal({
  isOpen,
  onClose,
  targets,
  onUpdateTargets,
  apiKey,
  onSaveApiKey,
  favorites,
  onRemoveFavorite,
  onClearDayLogs,
}) {
  const [proteinTarget, setProteinTarget] = useState(targets.protein);
  const [carbsTarget, setCarbsTarget] = useState(targets.carbs);
  const [fatTarget, setFatTarget] = useState(targets.fat);
  const [inputKey, setInputKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [activeTab, setActiveTab] = useState('targets'); // 'targets' | 'api' | 'favorites'
  const [showKeyTutorial, setShowKeyTutorial] = useState(false);

  if (!isOpen) return null;

  // 計算即時目標熱量
  const p = parseFloat(proteinTarget) || 0;
  const c = parseFloat(carbsTarget) || 0;
  const f = parseFloat(fatTarget) || 0;
  const calcTargetKcal = Math.round(p * 4 + c * 4 + f * 9);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateTargets({
      protein: p,
      carbs: c,
      fat: f,
    });
    onSaveApiKey(inputKey.trim());
    onClose();
  };

  // 匯出資料備份
  const handleExportData = () => {
    try {
      const data = {
        logs: JSON.parse(localStorage.getItem('fitness_diet_logs_v1') || '{}'),
        targets: JSON.parse(localStorage.getItem('fitness_diet_targets_v1') || '{}'),
        favorites: JSON.parse(localStorage.getItem('fitness_diet_favorites_v1') || '[]'),
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fitness-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('匯出失敗：' + err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div 
        className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 標題 */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-700" />
            <h3 className="text-base font-bold text-slate-800">設定與個人化</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 頁籤切換 */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 pt-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('targets')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === 'targets'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>每日目標</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('api')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === 'api'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Key className="w-4 h-4" />
            <span>Gemini API 金鑰</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('favorites')}
            className={`flex items-center gap-1.5 pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === 'favorites'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>常用庫 ({favorites.length})</span>
          </button>
        </div>

        {/* 內容區 */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1">
          {/* TAB 1: 每日目標設定 */}
          {activeTab === 'targets' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-1">每日三大營養素目標</h4>
                <p className="text-xs text-slate-500">
                  設定您每天期望攝取的公克數，系統將自動以此為基準計算完成度與剩餘額度。
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {/* 蛋白質 */}
                <div className="bg-rose-50/70 p-3 rounded-xl border border-rose-100">
                  <label className="flex items-center gap-1 text-xs font-semibold text-rose-700 mb-1">
                    <Beef className="w-3.5 h-3.5" />
                    <span>蛋白質 (g)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={proteinTarget}
                    onChange={(e) => setProteinTarget(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm font-bold bg-white border border-rose-200 rounded-lg text-slate-900 focus:outline-hidden"
                  />
                </div>

                {/* 碳水化合物 */}
                <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-100">
                  <label className="flex items-center gap-1 text-xs font-semibold text-amber-700 mb-1">
                    <Wheat className="w-3.5 h-3.5" />
                    <span>碳水 (g)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={carbsTarget}
                    onChange={(e) => setCarbsTarget(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm font-bold bg-white border border-amber-200 rounded-lg text-slate-900 focus:outline-hidden"
                  />
                </div>

                {/* 脂肪 */}
                <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-100">
                  <label className="flex items-center gap-1 text-xs font-semibold text-emerald-700 mb-1">
                    <Droplet className="w-3.5 h-3.5" />
                    <span>脂肪 (g)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={fatTarget}
                    onChange={(e) => setFatTarget(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm font-bold bg-white border border-emerald-200 rounded-lg text-slate-900 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* 目標總熱量預覽 */}
              <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-400" />
                  <div>
                    <span className="text-xs text-slate-300 block">換算每日目標熱量</span>
                    <span className="text-[11px] text-slate-400">碳水×4 + 蛋白×4 + 脂×9</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xl font-extrabold text-white">{calcTargetKcal}</span>
                  <span className="text-xs text-slate-300 ml-1">kcal</span>
                </div>
              </div>

              {/* 資料備份與清空 */}
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">資料備份與管理</span>
                  <button
                    type="button"
                    onClick={handleExportData}
                    className="flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>匯出備份 JSON</span>
                  </button>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('確定要清空「今日」的所有已記錄餐點嗎？此動作無法復原。')) {
                        onClearDayLogs();
                      }
                    }}
                    className="text-xs text-rose-600 hover:text-rose-800 flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>清空當前日期的所有飲食記錄</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Gemini API Key 設定 */}
          {activeTab === 'api' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-1">Google Gemini API Key</h4>
                <p className="text-xs text-slate-500">
                  用於驅動「AI 圖片拍照辨識」功能。金鑰只會保存在您自己的瀏覽器中，安全絕不外流。
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">API Key 內容</label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    placeholder="AIzaSy..."
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    className="w-full px-3 py-2 pr-10 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-2 top-2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* 取得教學引導 */}
              <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    💡 如何取得免費 API Key？（只要 1 分鐘）
                  </span>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 hover:underline"
                  >
                    <span>開啟 Google AI Studio</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <ol className="text-xs text-emerald-800 space-y-1 pl-4 list-decimal">
                  <li>點擊上方連結前往 Google AI Studio 頁面（需登入 Google 帳號）。</li>
                  <li>點擊藍色按鈕「<strong>Create API key</strong>」。</li>
                  <li>複製產生的金鑰（以 <code>AIzaSy...</code> 開頭），貼回上方輸入框。</li>
                  <li>免費方案每分鐘可請求 15 次，個人拍照記錄非常足夠且不需綁信用卡！</li>
                </ol>
              </div>
            </div>
          )}

          {/* TAB 3: 常用清單管理 */}
          {activeTab === 'favorites' && (
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-0.5">常用食物庫管理</h4>
                <p className="text-xs text-slate-500">
                  這些食物會出現在每餐卡片上方，點一下即可秒速加入。
                </p>
              </div>

              {favorites.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">目前沒有常用食物，在手動記錄或拍照時勾選即可儲存！</p>
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                  {favorites.map((fav) => (
                    <div
                      key={fav.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-800">{fav.name}</span>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {fav.calories} kcal · 蛋 {fav.protein}g · 碳 {fav.carbs}g · 脂 {fav.fat}g
                        </div>
                      </div>
                      <button
                        onClick={() => onRemoveFavorite(fav.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                        title="自常用清單移除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 底部按鈕 */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
          >
            關閉
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-700 rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>儲存設定</span>
          </button>
        </div>
      </div>
    </div>
  );
}
