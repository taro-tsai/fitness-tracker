import React, { useState, useRef } from 'react';
import { 
  X, 
  Camera, 
  Image as ImageIcon,
  Tag, 
  UtensilsCrossed, 
  Sparkles, 
  Loader2, 
  AlertCircle, 
  Check, 
  Beef, 
  Wheat, 
  Droplet, 
  Flame,
  BookmarkCheck,
  RotateCcw
} from 'lucide-react';
import { analyzeFoodImage } from '../services/geminiVision';

const MEAL_NAMES = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
};

export default function ImageVisionModal({
  isOpen,
  onClose,
  mealType,
  apiKey,
  onOpenSettings,
  onAddFood,
}) {
  const [mode, setMode] = useState('label'); // 'label' (營養標示) | 'dish' (料理外觀)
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

  // 重置回到上傳狀態
  const handleReset = () => {
    setSelectedImage(null);
    setResult(null);
    setError('');
    setIsLoading(false);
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
      // 自動觸發辨識
      triggerAnalysis(base64, file.type, mode);
    };
    reader.readAsDataURL(file);
  };

  // 執行 AI 辨識
  const triggerAnalysis = async (base64, mType, currentMode) => {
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

  // 模式切換
  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    if (selectedImage && !isLoading) {
      triggerAnalysis(selectedImage, mimeType, newMode);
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
            <span className="text-xl">📷</span>
            <div>
              <h3 className="text-base font-bold text-slate-800">AI 圖片拍照辨識</h3>
              <p className="text-xs text-slate-500">加入到：{MEAL_NAMES[mealType] || '餐點'}</p>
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
          {/* 模式選擇 Tab（切換：營養標示 vs 料理外觀） */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              步驟 1：選擇照片類型（專注辨識精準度）
            </label>
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => handleModeSwitch('label')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'label'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Tag className="w-4 h-4 text-emerald-600" />
                <span>🏷️ 拍營養標示 (精準)</span>
              </button>

              <button
                type="button"
                onClick={() => handleModeSwitch('dish')}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'dish'
                    ? 'bg-white text-indigo-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UtensilsCrossed className="w-4 h-4 text-indigo-600" />
                <span>🍱 拍料理實體 (估算)</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 px-1">
              {mode === 'label'
                ? '📌 適合超商食品、蛋白粉、雞胸肉包裝背面的營養成分表格。'
                : '📌 適合便當、自助餐、麵食料理，AI 將自動辨識食材並估算三大營養素。'}
            </p>
          </div>

          {/* 若未設定 API Key 提示 */}
          {!apiKey && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs">
                <p className="font-semibold text-amber-900">尚未填寫免費 Gemini API Key</p>
                <p className="text-amber-700 mt-0.5">圖片辨識需要 Google API Key 驅動，只要 1 分鐘即可免費申請並存在您的瀏覽器中。</p>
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

          {/* 圖片上傳區：拆分為「即時拍照」與「相簿選取」兩個獨立方框 */}
          {!selectedImage ? (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                步驟 2：提供照片來源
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
                  className="flex flex-col items-center justify-center border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50 active:bg-emerald-100/80 rounded-2xl p-6 text-center cursor-pointer transition-all group shadow-2xs"
                >
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 group-hover:bg-emerald-200 text-emerald-700 flex items-center justify-center mb-2.5 transition-transform group-hover:scale-105 shadow-xs">
                    <Camera className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-emerald-950 mb-0.5">即時拍照</span>
                  <span className="text-[11px] text-emerald-700 leading-tight">開啟相機直接拍</span>
                </label>

                {/* 方框 2：相簿選取 */}
                <label
                  htmlFor="gallery-file-input"
                  className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-200 hover:border-indigo-400 bg-indigo-50/40 hover:bg-indigo-50 active:bg-indigo-100/80 rounded-2xl p-6 text-center cursor-pointer transition-all group shadow-2xs"
                >
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 group-hover:bg-indigo-200 text-indigo-700 flex items-center justify-center mb-2.5 transition-transform group-hover:scale-105 shadow-xs">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-bold text-indigo-950 mb-0.5">相簿選取</span>
                  <span className="text-[11px] text-indigo-700 leading-tight">從手機相簿挑選</span>
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* 圖片預覽縮圖列 */}
              <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200 max-h-48 flex items-center justify-center">
                <img
                  src={selectedImage}
                  alt="預覽圖片"
                  className="max-h-48 w-auto object-contain"
                />
                <button
                  onClick={handleReset}
                  className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-lg backdrop-blur-xs transition-colors cursor-pointer"
                  title="重新拍照或選擇"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* 辨識中動畫 */}
              {isLoading && (
                <div className="py-6 flex flex-col items-center justify-center text-center">
                  <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mb-2" />
                  <p className="text-sm font-bold text-slate-800">
                    {mode === 'label' ? 'Gemini 正在讀取營養標示數值...' : 'Gemini 正在分析料理食材與熱量...'}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">稍候約 2～3 秒即可完成！</p>
                </div>
              )}

              {/* 錯誤提示 */}
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold">辨識發生問題</p>
                    <p className="mt-0.5">{error}</p>
                    <button
                      type="button"
                      onClick={() => triggerAnalysis(selectedImage, mimeType, mode)}
                      className="mt-2 text-xs font-semibold text-rose-800 bg-rose-200/80 hover:bg-rose-200 px-2 py-0.5 rounded-md cursor-pointer"
                    >
                      重新辨識
                    </button>
                  </div>
                </div>
              )}

              {/* 辨識結果表單（可確認並即時編輯修改） */}
              {result && !isLoading && (
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      辨識完成！數值可直接點擊微調：
                    </span>
                    <button
                      type="button"
                      onClick={() => triggerAnalysis(selectedImage, mimeType, mode)}
                      className="text-[11px] text-slate-500 hover:text-slate-800 underline cursor-pointer"
                    >
                      再次辨識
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
                      <span className="font-semibold text-slate-700">AI 備註：</span>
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
