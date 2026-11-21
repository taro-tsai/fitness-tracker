import React, { useState, useRef } from 'react';
import { 
  X, 
  Camera, 
  Image as ImageIcon,
  Tag, 
  UtensilsCrossed, 
  PenTool,
  Sparkles, 
  Loader2, 
  AlertCircle, 
  Check, 
  Beef, 
  Wheat, 
  Droplet, 
  Flame,
  BookmarkCheck,
  RotateCcw,
  Send
} from 'lucide-react';
import { analyzeFoodImage, analyzeFoodText } from '../services/geminiVision';

const MEAL_NAMES = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '點心 / 加餐',
};

// 純文字模式的快速範例標籤
const QUICK_TEXT_EXAMPLES = [
  '7-11 奮起湖便當 + 無糖豆漿',
  '梁社漢炸排骨便當，白飯吃半碗',
  '麥當勞大麥克一個，搭配零卡可樂',
  '巷口自助餐：滷雞腿一隻、炒高麗菜、白飯半碗',
  '水煮蛋2顆 + 烤地瓜一顆約150g',
];

export default function ImageVisionModal({
  isOpen,
  onClose,
  mealType,
  apiKey,
  onOpenSettings,
  onAddFood,
}) {
  // 'label' (營養標示) | 'dish' (料理外觀) | 'text' (純文字免照片)
  const [mode, setMode] = useState('label');
  const [userDescription, setUserDescription] = useState('');
  const [selectedImage, setSelectedImage] = useState(null); // base64
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [saveToFavorites, setSaveToFavorites] = useState(true);

  // AI 辨識出的結果（可編輯）
  const [result, setResult] = useState(null);

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  if (!isOpen) return null;

  // 重置回到初始狀態
  const handleReset = () => {
    setSelectedImage(null);
    setResult(null);
    setError('');
    setIsLoading(false);
    setUserDescription('');
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  // 處理圖片選擇
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('請上傳有效的圖片檔案 (JPG、PNG、WebP 等)');
      return;
    }

    setMimeType(file.type);
    setError('');
    setResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result;
      setSelectedImage(base64);
      // 自動觸發圖片辨識
      triggerImageAnalysis(base64, file.type, mode, userDescription);
    };
    reader.readAsDataURL(file);
  };

  // 執行 AI 圖片辨識
  const triggerImageAnalysis = async (base64, mType, currentMode, desc) => {
    if (!apiKey) {
      setError('尚未設定 Gemini API Key。請點擊下方按鈕前往「設定」免費填寫金鑰。');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const data = await analyzeFoodImage({
        apiKey,
        base64Image: base64,
        mimeType: mType || mimeType,
        mode: currentMode,
        userDescription: desc,
      });

      setResult({
        name: data.name,
        protein: data.protein,
        carbs: data.carbs,
        fat: data.fat,
        calories: data.calories,
        notes: data.notes || '',
      });
    } catch (err) {
      console.error(err);
      setError(err.message || '辨識失敗，請換張圖片或檢查網路與 API Key。');
    } finally {
      setIsLoading(false);
    }
  };

  // 執行純文字 AI 飲食估算
  const triggerTextAnalysis = async () => {
    if (!apiKey) {
      setError('尚未設定 Gemini API Key。請點擊下方按鈕前往「設定」免費填寫金鑰。');
      return;
    }

    if (!userDescription.trim()) {
      setError('請輸入您吃了什麼餐點或食物內容。');
      return;
    }

    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await analyzeFoodText({
        apiKey,
        textDescription: userDescription.trim(),
      });

      setResult({
        name: data.name,
        protein: data.protein,
        carbs: data.carbs,
        fat: data.fat,
        calories: data.calories,
        notes: data.notes || '',
      });
    } catch (err) {
      console.error(err);
      setError(err.message || '分析失敗，請換個描述或檢查 API Key。');
    } finally {
      setIsLoading(false);
    }
  };

  // 模式切換
  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setError('');
    // 若切換到純文字模式，清空圖片
    if (newMode === 'text') {
      setSelectedImage(null);
      setResult(null);
    } else if (selectedImage && !isLoading) {
      triggerImageAnalysis(selectedImage, mimeType, newMode, userDescription);
    }
  };

  // 確認加入餐點
  const handleConfirmAdd = () => {
    if (!result || !result.name.trim()) return;

    onAddFood(
      mealType,
      {
        name: result.name.trim(),
        protein: parseFloat(result.protein) || 0,
        carbs: parseFloat(result.carbs) || 0,
        fat: parseFloat(result.fat) || 0,
        calories: parseInt(result.calories, 10) || 0,
        notes: result.notes || '',
      },
      saveToFavorites
    );

    handleReset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div 
        className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 頂部列 */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xl">🤖</span>
            <div>
              <h3 className="text-base font-bold text-slate-800">AI 智慧飲食辨識</h3>
              <p className="text-xs text-slate-500">記錄至：{MEAL_NAMES[mealType] || '餐點'}</p>
            </div>
          </div>
          <button
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 滾動內容區 */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1">
          {/* 三大情境頁籤切換 */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              選擇記錄方式（專注辨識精準度）
            </label>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => handleModeSwitch('label')}
                className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'label'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Tag className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">🏷️ 拍營養標示</span>
              </button>

              <button
                type="button"
                onClick={() => handleModeSwitch('dish')}
                className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'dish'
                    ? 'bg-white text-indigo-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UtensilsCrossed className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="truncate">🍱 拍料理實體</span>
              </button>

              <button
                type="button"
                onClick={() => handleModeSwitch('text')}
                className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'text'
                    ? 'bg-white text-amber-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <PenTool className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="truncate">✍️ 純文字描述</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 px-1">
              {mode === 'label' && '📌 適合超商食品、蛋白粉、雞胸肉包裝背面的營養成分表格。'}
              {mode === 'dish' && '📌 適合便當、自助餐，拍照並可加上店家或份量備註提升準確度。'}
              {mode === 'text' && '📌 沒拍照也能記！直接打一句話（如：排骨便當飯半碗），AI 秒算三大營養素。'}
            </p>
          </div>

          {/* 若未設定 API Key 提示 */}
          {!apiKey && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs">
                <p className="font-semibold text-amber-900">尚未填寫免費 Gemini API Key</p>
                <p className="text-amber-700 mt-0.5">需要 Google API Key 驅動 AI 分析，只要 1 分鐘即可免費申請並存在個人瀏覽器中。</p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="mt-2 text-xs font-semibold text-amber-900 bg-amber-200/80 hover:bg-amber-200 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                >
                  立即前往填寫金鑰 →
                </button>
              </div>
            </div>
          )}

          {/* 情境 1 & 2：圖片拍照模式（支援補充說明文字） */}
          {mode !== 'text' && (
            <div className="space-y-3">
              {/* 補充說明文字框（可選填） */}
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/90">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  💬 補充說明 / 店家或微調（選填，可大幅提高 AI 準確度）
                </label>
                <input
                  type="text"
                  value={userDescription}
                  onChange={(e) => setUserDescription(e.target.value)}
                  placeholder="例如：7-11 晶華牛肉麵、梁社漢排骨（飯只吃一半）、去皮少油..."
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {!selectedImage ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    提供照片來源
                  </label>

                  {/* 隱藏的 Input 元件 */}
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="hidden"
                    id="camera-capture-input"
                  />
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="gallery-file-input"
                  />

                  {/* 兩個獨立方框 */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* 方框 1：即時拍照 */}
                    <label
                      htmlFor="camera-capture-input"
                      className="flex flex-col items-center justify-center border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50 active:bg-emerald-100/80 rounded-2xl p-5 text-center cursor-pointer transition-all group shadow-2xs"
                    >
                      <div className="w-11 h-11 rounded-2xl bg-emerald-100 group-hover:bg-emerald-200 text-emerald-700 flex items-center justify-center mb-2 transition-transform group-hover:scale-105 shadow-xs">
                        <Camera className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-bold text-emerald-950 mb-0.5">即時拍照</span>
                      <span className="text-[11px] text-emerald-700 leading-tight">開啟相機直接拍</span>
                    </label>

                    {/* 方框 2：相簿選取 */}
                    <label
                      htmlFor="gallery-file-input"
                      className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-200 hover:border-indigo-400 bg-indigo-50/40 hover:bg-indigo-50 active:bg-indigo-100/80 rounded-2xl p-5 text-center cursor-pointer transition-all group shadow-2xs"
                    >
                      <div className="w-11 h-11 rounded-2xl bg-indigo-100 group-hover:bg-indigo-200 text-indigo-700 flex items-center justify-center mb-2 transition-transform group-hover:scale-105 shadow-xs">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-bold text-indigo-950 mb-0.5">相簿選取</span>
                      <span className="text-[11px] text-indigo-700 leading-tight">從手機相簿挑選</span>
                    </label>
                  </div>
                </div>
              ) : (
                /* 圖片預覽縮圖 */
                <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200 max-h-44 flex items-center justify-center">
                  <img
                    src={selectedImage}
                    alt="預覽圖片"
                    className="max-h-44 w-auto object-contain"
                  />
                  <button
                    onClick={handleReset}
                    className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-lg backdrop-blur-xs transition-colors cursor-pointer"
                    title="重新拍照或選擇"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 情境 3：純文字描述模式（免照片） */}
          {mode === 'text' && (
            <div className="space-y-3">
              <div className="bg-amber-50/40 p-3 rounded-2xl border border-amber-200/80 space-y-2">
                <label className="block text-xs font-bold text-amber-950">
                  ✍️ 白話描述您吃了什麼（忘記拍照救星）
                </label>
                <textarea
                  rows={3}
                  value={userDescription}
                  onChange={(e) => setUserDescription(e.target.value)}
                  placeholder="例如：中午吃了梁社漢排骨便當，飯只吃一半，搭配一杯無糖高纖豆漿..."
                  className="w-full p-2.5 text-xs bg-white border border-amber-200 rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 resize-none"
                />

                {/* 快速示範標籤 */}
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">點擊快速填入範例：</span>
                  <div className="flex flex-wrap gap-1">
                    {QUICK_TEXT_EXAMPLES.map((ex, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setUserDescription(ex)}
                        className="text-[10px] bg-white hover:bg-amber-100 text-slate-700 px-2 py-0.5 rounded-md border border-amber-200/60 transition-colors cursor-pointer"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isLoading || !userDescription.trim()}
                  onClick={triggerTextAnalysis}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    userDescription.trim() && !isLoading
                      ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>✨ 依文字開始 AI 智慧估算</span>
                </button>
              </div>
            </div>
          )}

          {/* 分析中動畫 */}
          {isLoading && (
            <div className="py-6 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mb-2" />
              <p className="text-sm font-bold text-slate-800">
                {mode === 'text' ? 'Gemini 正在拆解文字食材與換算三大營養素...' : 'Gemini 正在分析圖片與計算數值...'}
              </p>
              <p className="text-xs text-slate-400 mt-1">稍候約 1～2 秒即可完成！</p>
            </div>
          )}

          {/* 錯誤提示 */}
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">分析發生問題</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* 辨識結果表單（可確認並即時編輯微調） */}
          {result && !isLoading && (
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  分析完成！數值可直接點擊微調：
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'text') triggerTextAnalysis();
                    else if (selectedImage) triggerImageAnalysis(selectedImage, mimeType, mode, userDescription);
                  }}
                  className="text-[11px] text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  重新分析
                </button>
              </div>

              {/* 品名 */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">餐點品名</label>
                <input
                  type="text"
                  value={result.name}
                  onChange={(e) => setResult({ ...result, name: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* 營養素數值欄位 */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <label className="flex items-center gap-1 text-[11px] font-semibold text-rose-600 mb-0.5">
                    <Beef className="w-3 h-3" />
                    <span>蛋白 (g)</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={result.protein}
                    onChange={(e) => setResult({ ...result, protein: e.target.value })}
                    className="w-full text-xs font-bold text-slate-800 focus:outline-hidden"
                  />
                </div>

                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <label className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 mb-0.5">
                    <Wheat className="w-3 h-3" />
                    <span>碳水 (g)</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={result.carbs}
                    onChange={(e) => setResult({ ...result, carbs: e.target.value })}
                    className="w-full text-xs font-bold text-slate-800 focus:outline-hidden"
                  />
                </div>

                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <label className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 mb-0.5">
                    <Droplet className="w-3 h-3" />
                    <span>脂肪 (g)</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={result.fat}
                    onChange={(e) => setResult({ ...result, fat: e.target.value })}
                    className="w-full text-xs font-bold text-slate-800 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* 熱量 */}
              <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span>總熱量 (kcal)</span>
                </div>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    value={result.calories}
                    onChange={(e) => setResult({ ...result, calories: e.target.value })}
                    className="w-16 text-right font-bold text-slate-900 text-xs focus:outline-hidden"
                  />
                  <span className="text-xs text-slate-500">kcal</span>
                </div>
              </div>

              {/* 備註說明 */}
              {result.notes && (
                <div className="text-[11px] bg-slate-100 p-2 rounded-lg text-slate-600">
                  <span className="font-semibold text-slate-700">AI 拆解說明：</span>
                  <span>{result.notes}</span>
                </div>
              )}

              {/* 存入常用清單勾選 */}
              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToFavorites}
                  onChange={(e) => setSaveToFavorites(e.target.checked)}
                  className="w-4 h-4 rounded-sm text-emerald-600 focus:ring-emerald-500 border-slate-300"
                />
                <span className="text-xs text-slate-700 flex items-center gap-1">
                  <BookmarkCheck className="w-3.5 h-3.5 text-emerald-600" />
                  同時將此品項存入常用清單
                </span>
              </label>
            </div>
          )}
        </div>

        {/* 底部按鈕列 */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="flex-1 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
          >
            取消
          </button>

          <button
            type="button"
            disabled={!result || isLoading}
            onClick={handleConfirmAdd}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              result && !isLoading
                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>確認加入此餐</span>
          </button>
        </div>
      </div>
    </div>
  );
}
