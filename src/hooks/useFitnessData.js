import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import defaultPresets from '../../data/presets/default_foods.json';
import { supabase } from '../services/supabase';

const STORAGE_KEYS = {
  LOGS: 'fitness_diet_logs_v1',
  TARGETS: 'fitness_diet_targets_v1',
  FAVORITES: 'fitness_diet_favorites_v1',
  API_KEY: 'fitness_diet_gemini_api_key_v1',
};

// 格式化日期為 YYYY-MM-DD (本地時區)
export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 台灣健身人常見的預設快捷食物庫（自 data/presets/default_foods.json 載入）
const DEFAULT_FAVORITES = defaultPresets;

const DEFAULT_TARGETS = {
  carbs: 200,   // 碳水目標 (g)
  protein: 130, // 蛋白質目標 (g)
  fat: 50,      // 脂肪目標 (g)
};

export function useFitnessData(user = null) {
  const [currentDate, setCurrentDate] = useState(() => getLocalDateString());
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'error'
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const isHydratingRef = useRef(false);
  const saveTimerRef = useRef(null);

  // 1. 每日飲食紀錄：{ "2026-11-21": { breakfast: [], lunch: [], dinner: [] } }
  const [logs, setLogs] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // 2. 每日目標設定
  const [targets, setTargets] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TARGETS);
      return saved ? JSON.parse(saved) : DEFAULT_TARGETS;
    } catch {
      return DEFAULT_TARGETS;
    }
  });

  // 3. 常用食物清單
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return saved ? JSON.parse(saved) : DEFAULT_FAVORITES;
    } catch {
      return DEFAULT_FAVORITES;
    }
  });

  // 4. Gemini API Key
  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
    } catch {
      return '';
    }
  });

  // 儲存同步至 LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TARGETS, JSON.stringify(targets));
  }, [targets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
  }, [apiKey]);

  // Helper: 儲存到 Supabase 雲端
  const saveToCloud = useCallback(async (userId, nextLogs, nextTargets, nextFavorites) => {
    setSyncStatus('syncing');
    const { error } = await supabase
      .from('user_fitness_data')
      .upsert({
        user_id: userId,
        logs: nextLogs,
        targets: nextTargets,
        favorites: nextFavorites,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Supabase sync error:', error);
      setSyncStatus('error');
      throw error;
    }

    const now = new Date();
    setLastSyncedAt(
      `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    );
    setSyncStatus('synced');
  }, []);

  // 登入時從 Supabase 載入雲端資料
  useEffect(() => {
    if (!user) {
      setSyncStatus('idle');
      return;
    }

    let cancelled = false;
    (async () => {
      setSyncStatus('syncing');
      isHydratingRef.current = true;
      try {
        const { data, error } = await supabase
          .from('user_fitness_data')
          .select('logs, targets, favorites')
          .eq('user_id', user.id)
          .maybeSingle();

        if (cancelled) return;
        if (error) throw error;

        if (data) {
          if (data.logs) setLogs(data.logs);
          if (data.targets) setTargets(data.targets);
          if (Array.isArray(data.favorites) && data.favorites.length > 0) {
            setFavorites(data.favorites);
          }
          const now = new Date();
          setLastSyncedAt(
            `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
          );
          setSyncStatus('synced');
        } else {
          // 首次登入：直接將目前本機資料初始化到雲端
          await saveToCloud(user.id, logs, targets, favorites);
        }
      } catch (err) {
        console.error('Supabase load error:', err);
        if (!cancelled) setSyncStatus('error');
      } finally {
        setTimeout(() => {
          isHydratingRef.current = false;
        }, 150);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // 已登入且資料變更時，自動延遲 600ms 同步回 Supabase
  useEffect(() => {
    if (!user || isHydratingRef.current) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveToCloud(user.id, logs, targets, favorites).catch(() => {});
    }, 600);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [user?.id, logs, targets, favorites, saveToCloud]);

  // 手動將本機資料合併匯入雲端
  const importLocalToCloud = async () => {
    if (!user) throw new Error('請先登入帳號');
    await saveToCloud(user.id, logs, targets, favorites);
  };

  // 當前日期的餐點資料（支援早中晚＋點心加餐，具備向後相容性）
  const currentDayMeals = useMemo(() => {
    const day = logs[currentDate] || {};
    return {
      breakfast: day.breakfast || [],
      lunch: day.lunch || [],
      dinner: day.dinner || [],
      snack: day.snack || [],
    };
  }, [logs, currentDate]);

  // 計算每餐小計與全天總計
  const { mealTotals, dailyTotals } = useMemo(() => {
    const calcSubtotal = (items = []) => {
      return items.reduce(
        (acc, item) => ({
          carbs: Math.round((acc.carbs + (Number(item.carbs) || 0)) * 10) / 10,
          protein: Math.round((acc.protein + (Number(item.protein) || 0)) * 10) / 10,
          fat: Math.round((acc.fat + (Number(item.fat) || 0)) * 10) / 10,
          calories: Math.round(acc.calories + (Number(item.calories) || 0)),
        }),
        { carbs: 0, protein: 0, fat: 0, calories: 0 }
      );
    };

    const bTotal = calcSubtotal(currentDayMeals.breakfast);
    const lTotal = calcSubtotal(currentDayMeals.lunch);
    const dTotal = calcSubtotal(currentDayMeals.dinner);
    const sTotal = calcSubtotal(currentDayMeals.snack);

    const dTotals = {
      carbs: Math.round((bTotal.carbs + lTotal.carbs + dTotal.carbs + sTotal.carbs) * 10) / 10,
      protein: Math.round((bTotal.protein + lTotal.protein + dTotal.protein + sTotal.protein) * 10) / 10,
      fat: Math.round((bTotal.fat + lTotal.fat + dTotal.fat + sTotal.fat) * 10) / 10,
      calories: Math.round(bTotal.calories + lTotal.calories + dTotal.calories + sTotal.calories),
    };

    return {
      mealTotals: {
        breakfast: bTotal,
        lunch: lTotal,
        dinner: dTotal,
        snack: sTotal,
      },
      dailyTotals: dTotals,
    };
  }, [currentDayMeals]);

  // 目標總大卡
  const targetCalories = useMemo(() => {
    const c = Number(targets.carbs) || 0;
    const p = Number(targets.protein) || 0;
    const f = Number(targets.fat) || 0;
    return Math.round(c * 4 + p * 4 + f * 9);
  }, [targets]);

  // 剩餘額度
  const remaining = useMemo(() => {
    return {
      calories: targetCalories - dailyTotals.calories,
      carbs: Math.round((targets.carbs - dailyTotals.carbs) * 10) / 10,
      protein: Math.round((targets.protein - dailyTotals.protein) * 10) / 10,
      fat: Math.round((targets.fat - dailyTotals.fat) * 10) / 10,
    };
  }, [targetCalories, targets, dailyTotals]);

  // 日期操作
  const goToDate = (dateStr) => setCurrentDate(dateStr);
  const goToToday = () => setCurrentDate(getLocalDateString());
  const changeDateByOffset = (offset) => {
    const [y, m, d] = currentDate.split('-').map(Number);
    const target = new Date(y, m - 1, d + offset);
    setCurrentDate(getLocalDateString(target));
  };

  // 新增食物到指定餐點
  const addFoodItem = (mealType, item, saveAsFavorite = false) => {
    const newItem = {
      id: 'food-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name: item.name.trim(),
      carbs: Number(item.carbs) || 0,
      protein: Number(item.protein) || 0,
      fat: Number(item.fat) || 0,
      calories:
        Number(item.calories) ||
        Math.round((Number(item.carbs) || 0) * 4 + (Number(item.protein) || 0) * 4 + (Number(item.fat) || 0) * 9),
      notes: item.notes || '',
      addedAt: new Date().toISOString(),
    };

    setLogs((prev) => {
      const dayData = prev[currentDate] || { breakfast: [], lunch: [], dinner: [] };
      return {
        ...prev,
        [currentDate]: {
          ...dayData,
          [mealType]: [...(dayData[mealType] || []), newItem],
        },
      };
    });

    // 如果使用者勾選存入常用庫，且該名稱尚未在常用庫中
    if (saveAsFavorite) {
      addFavorite(newItem);
    }
  };

  // 刪除餐點中的品項
  const removeFoodItem = (mealType, itemId) => {
    setLogs((prev) => {
      const dayData = prev[currentDate] || { breakfast: [], lunch: [], dinner: [] };
      return {
        ...prev,
        [currentDate]: {
          ...dayData,
          [mealType]: (dayData[mealType] || []).filter((item) => item.id !== itemId),
        },
      };
    });
  };

  // 常用食物庫管理
  const addFavorite = (item) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.name.toLowerCase() === item.name.trim().toLowerCase());
      if (exists) return prev;
      return [
        {
          id: 'fav-' + Date.now(),
          name: item.name.trim(),
          carbs: Number(item.carbs) || 0,
          protein: Number(item.protein) || 0,
          fat: Number(item.fat) || 0,
          calories: Number(item.calories) || 0,
        },
        ...prev,
      ];
    });
  };

  const removeFavorite = (id) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  // 更新目標
  const updateTargets = (newTargets) => {
    setTargets({
      carbs: Math.max(0, Number(newTargets.carbs) || 0),
      protein: Math.max(0, Number(newTargets.protein) || 0),
      fat: Math.max(0, Number(newTargets.fat) || 0),
    });
  };

  // 清除目前日期的所有記錄
  const clearDayLogs = () => {
    setLogs((prev) => {
      const next = { ...prev };
      delete next[currentDate];
      return next;
    });
  };

  return {
    currentDate,
    isToday: currentDate === getLocalDateString(),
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
  };
}
