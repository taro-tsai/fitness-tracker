/**
 * Google Gemini Vision API 圖片辨識服務
 * 支援雙模式：
 * 1. 'label'：精確辨識包裝上的「營養標示表格」
 * 2. 'dish'：健身營養師視角估算「實體料理/外食便當」
 */

export async function analyzeFoodImage({ apiKey, base64Image, mimeType = 'image/jpeg', mode = 'label' }) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('尚未設定 Gemini API Key，請至右上角「設定」填寫金鑰。');
  }

  // 乾淨擷取純 base64 內容
  const cleanBase64 = base64Image.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');

  let prompt = '';
  if (mode === 'label') {
    prompt = `你是一個專門識別食品包裝「營養標示貼紙/表格」的專家。
請仔細辨識圖片中的營養標示表格，提取三大營養素與總熱量。
規則：
1. 優先計算「整包/整份」的實際總值；若標示每份且有標明本包裝含X份，請以整包總量為準；若為散裝或難以判斷，請以「每份」為準。
2. 數值請轉換為純數字（公克 g 或大卡 kcal），四捨五入至小數點後第一位。
3. 請直接輸出 JSON 物件，格式如下：
{
  "name": "食品品項名稱（從包裝上讀取，若不明顯請簡稱，如：義式黑胡椒雞胸肉）",
  "carbs": 12.5,
  "protein": 24.0,
  "fat": 2.1,
  "calories": 165,
  "servingInfo": "份量備註（如：一包 120g 或 每份 35g）"
}`;
  } else {
    prompt = `你是一位專業的運動健身運動營養師。
請仔細觀察這張料理或餐點照片（外食、便當、外送、家常菜等），估算這盤料理所含的食材組成與三大營養素。
規則：
1. 針對健身族群在意的碳水化合物、蛋白質、脂肪進行專業估算。
2. 數值請轉換為純數字（公克 g 或大卡 kcal），四捨五入至整數或小數點後一位。
3. 請直接輸出 JSON 物件，格式如下：
{
  "name": "餐點名稱（例如：滷雞腿便當、牛肉麵、鮪魚蛋餅）",
  "carbs": 60,
  "protein": 32,
  "fat": 15,
  "calories": 503,
  "notes": "估算食材細項簡述（例如：白飯約 180g、滷雞腿一隻約 120g、炒青菜與滷蛋半顆）"
}`;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`;

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64
            }
          }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2
    }
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    let errorMsg = `API 請求失敗 (${response.status})`;
    try {
      const errData = await response.json();
      if (errData?.error?.message) {
        errorMsg = errData.error.message;
      }
    } catch (e) {
      // ignore
    }
    throw new Error(errorMsg);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error('AI 未能產生有效的分析結果，請換張清楚的照片再試一次。');
  }

  try {
    const parsed = JSON.parse(rawText);
    const carbs = Number(parsed.carbs) || 0;
    const protein = Number(parsed.protein) || 0;
    const fat = Number(parsed.fat) || 0;
    const calculatedCalories = Math.round(carbs * 4 + protein * 4 + fat * 9);
    const calories = Number(parsed.calories) || calculatedCalories;

    return {
      name: parsed.name || (mode === 'label' ? '未知包裝食品' : '未命名餐點'),
      carbs: Math.round(carbs * 10) / 10,
      protein: Math.round(protein * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      calories: calories,
      notes: parsed.notes || parsed.servingInfo || ''
    };
  } catch (err) {
    console.error('JSON Parse Error:', rawText);
    throw new Error('解析 AI 回傳資料失敗，請確認圖片清晰度。');
  }
}
