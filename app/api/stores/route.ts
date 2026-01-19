import { NextRequest, NextResponse } from 'next/server';
import { storeOperations } from '@/lib/db';
import { checkRateLimit, getClientFingerprint } from '@/lib/rate-limit';
import { validateStoreInput } from '@/lib/validation';

// GET /api/stores - 店舗一覧取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || undefined;
    const category = searchParams.get('category') || undefined;
    const area = searchParams.get('area') || undefined;
    const sort = searchParams.get('sort') || undefined;

    const stores = await storeOperations.getAll(q, category, area, sort);
    return NextResponse.json(stores);
  } catch (error) {
    console.error('Error fetching stores:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stores' },
      { status: 500 }
    );
  }
}

// POST /api/stores - 店舗新規作成
export async function POST(request: NextRequest) {
  try {
    // レート制限チェック（1分に1回まで）
    const fingerprint = getClientFingerprint(request);
    const rateLimit = checkRateLimit(fingerprint, 1, 60000);
    
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: '投稿が多すぎます。しばらく待ってから再度お試しください。' },
        { status: 429 }
      );
    }

    const body = await request.json();

    // バリデーション
    const validation = validateStoreInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const store = await storeOperations.create({
      name: body.name,
      category: body.category || null,
      area: body.area || null,
      address: body.address || null,
      hours: body.hours || null,
      closedDays: body.closedDays || null,
      priceRange: body.priceRange || null,
      description: body.description || null,
      imageUrl: body.imageUrl || null,
    });

    return NextResponse.json(store, { status: 201 });
  } catch (error) {
    console.error('Error creating store:', error);
    return NextResponse.json(
      { error: 'Failed to create store' },
      { status: 500 }
    );
  }
}
