// NGワードチェック（簡易実装）
const NG_WORDS = [
  'http://',
  'https://',
  'www.',
  '.com',
  '.net',
  '.jp',
];

const MAX_URL_COUNT = 2; // 本文内に許可するURL様の文字列の最大数

export function containsNGWords(text: string): boolean {
  const lowerText = text.toLowerCase();
  
  // URL様の文字列をカウント
  let urlCount = 0;
  for (const ngWord of NG_WORDS) {
    if (lowerText.includes(ngWord.toLowerCase())) {
      urlCount++;
    }
  }
  
  // 複数のURL様文字列が含まれている場合はNG
  return urlCount > MAX_URL_COUNT;
}

export function validateStoreInput(data: {
  name?: string;
  address?: string;
  description?: string;
}): { valid: boolean; error?: string } {
  if (!data.name || data.name.trim().length === 0) {
    return { valid: false, error: '店舗名は必須です' };
  }

  if (data.name.length > 100) {
    return { valid: false, error: '店舗名は100文字以内で入力してください' };
  }

  if (data.address && data.address.length > 200) {
    return { valid: false, error: '住所は200文字以内で入力してください' };
  }

  if (data.description && data.description.length > 500) {
    return { valid: false, error: '説明は500文字以内で入力してください' };
  }

  // NGワードチェック
  if (data.description && containsNGWords(data.description)) {
    return { valid: false, error: 'URLの連投は禁止されています' };
  }

  return { valid: true };
}

export function validateReviewInput(data: {
  rating?: number;
  body?: string;
  authorName?: string;
}): { valid: boolean; error?: string } {
  if (!data.rating || data.rating < 1 || data.rating > 5) {
    return { valid: false, error: '評価は1〜5の範囲で入力してください' };
  }

  // 0.5刻みのチェック
  if ((data.rating * 2) % 1 !== 0) {
    return { valid: false, error: '評価は0.5刻みで入力してください' };
  }

  if (!data.body || data.body.trim().length === 0) {
    return { valid: false, error: '口コミ本文は必須です' };
  }

  if (data.body.length > 1000) {
    return { valid: false, error: '口コミは1000文字以内で入力してください' };
  }

  if (data.authorName && data.authorName.length > 50) {
    return { valid: false, error: '名前は50文字以内で入力してください' };
  }

  // NGワードチェック
  if (containsNGWords(data.body)) {
    return { valid: false, error: 'URLの連投は禁止されています' };
  }

  return { valid: true };
}
