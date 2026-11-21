/**
 * Google Gemini AI 飲食辨識與分析服務
 * 支援三種情境：
 * 1. 圖片 'label'：精確辨識包裝上的「營養標示表格」
 * 2. 圖片 'dish'：健身營養師視角估算「實體料理/外食」，可結合使用者文字備註
 * 3. 純文字 'text'：免照片，直接以一句白話文字描述估算三大營養素與熱量
 */

const GEMINI_ENDPOINT = (key) =>
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key.trim()}`;

/**
 * 圖片辨識（含可選文字補充說明）
 */
export async function analyzeFoodImage({
  apiKey,
  base64Image,
  mimeType = 'image/jpeg',
  mode = 'label',
  userDescription = '',
}) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('尚未設定 Gemini API Key，請至右上角「設定」填寫金鑰。');
  }

  const cleanBase64 = base64Image.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');

  let prompt = '';
  if (mode === 'label') {
    prompt = `你是一個專門識別食品包裝「營養標示貼紙/表格」的專家。
請仔細辨識圖片中的營養標示表格，提取三大營養素與總熱量。
${userDescription ? `使用者補充說明：【${userDescription}】（若圖片反光或文字不清，可優先參考使用者說明）。` : ''}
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
${userDescription ? `【關鍵重要提示】使用者提供了這道料理的背景說明/店家/自訂份量：【${userDescription}】。
請務必高度結合使用者的提示（如特定超商商品、台灣知名連鎖店家如梁社漢、正忠排骨、吉野家等，或特殊要求如白飯半碗、肉去皮等），以該品牌的標準份量與使用者自訂條件進行高精度估算！` : ''}
規則：
1. 針對健身族群在意的碳水化合物、蛋白質、脂肪進行專業估算。
2. 數值請轉換為純數字（公克 g 或大卡 kcal），四捨五入至整數或小數點後一位。
3. 請直接輸出 JSON 物件，格式如下：
{
  "name": "餐點名稱（例如：梁社漢排骨便當(半飯)、滷雞腿便當、牛肉麵）",
  "carbs": 60,
  "protein": 32,
  "fat": 15,
  "calories": 503,
  "notes": "估算食材細項簡述（例如：排骨炸物約130g、白飯半碗約100g、炒青菜與滷蛋半顆）"
}`;
  }

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: cleanBase64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2,
    },
  };

  return sendGeminiRequest(apiKey, payload, mode === 'label' ? '未知包裝食品' : '未命名餐點');
}

/**
 * 免照片：純文字自然語言描述 AI 飲食估算
 */
export async function analyzeFoodText({ apiKey, textDescription }) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('尚未設定 Gemini API Key，請至右上角「設定」填寫金鑰。');
  }

  if (!textDescription || !textDescription.trim()) {
    throw new Error('請輸入您吃了什麼餐點或食物描述。');
  }

  const prompt = `你是一位專業的運動健身營養師。
使用者忘記拍照或無法拍照，因此用純文字描述了他吃的一餐或食物內容：
【${textDescription.trim()}】

請根據使用者的描述，分析並估算此餐的食材組成、預估重量與三大營養素總量（碳水化合物、蛋白質、脂肪與總熱量）。
規則：
1. 若提及特定超商（7-11、全家等）或台灣連鎖店家（如梁社漢、正忠排骨、吉野家、麥當勞、八方雲集等），請以該品牌的官方或標準營養數據為基準。
2. 若使用者有提到客製微調（例如：白飯吃一半、雞肉去皮、無糖、少油、多加一顆蛋等），請準確將這些因素算入數值增減。
3. 數值請轉換為純數字（公克 g 或大卡 kcal），四捨五入至整數或小數點後一位。
4. 請直接輸出 JSON 物件，格式如下：
{
  "name": "餐點名稱或綜合簡稱（例如：梁社漢排骨便當(半飯)、大麥克配無糖綠茶）",
  "carbs": 55,
  "protein": 32,
  "fat": 18,
  "calories": 510,
  "notes": "食材組成與份量拆解說明（例如：排骨約130g、白飯半碗約100g、配菜三樣、扣除半碗飯熱量）"
}`;

  const payload = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2,
    },
  };

  return sendGeminiRequest(apiKey, payload, '自訂文字飲食');
}

/**
 * 共用 API 呼叫與 JSON 解析器
 */
async function sendGeminiRequest(apiKey, payload, fallbackName) {
  const endpoint = GEMINI_ENDPOINT(apiKey);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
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
    throw new Error('AI 未能產生有效的分析結果，請換個描述或再試一次。');
  }

  try {
    const parsed = JSON.parse(rawText);
    const carbs = Number(parsed.carbs) || 0;
    const protein = Number(parsed.protein) || 0;
    const fat = Number(parsed.fat) || 0;
    const calculatedCalories = Math.round(carbs * 4 + protein * 4 + fat * 9);
    const calories = Number(parsed.calories) || calculatedCalories;

    return {
      name: parsed.name || fallbackName,
      carbs: Math.round(carbs * 10) / 10,
      protein: Math.round(protein * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      calories: calories,
      notes: parsed.notes || parsed.servingInfo || '',
    };
  } catch (err) {
    console.error('JSON Parse Error:', rawText);
    throw new Error('解析 AI 回傳資料失敗，請確認內容。');
  }
}
