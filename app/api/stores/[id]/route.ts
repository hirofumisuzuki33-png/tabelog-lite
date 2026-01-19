import { NextRequest, NextResponse } from 'next/server';
import { storeOperations, editLogOperations } from '@/lib/db';
import { checkRateLimit, getClientFingerprint } from '@/lib/rate-limit';
import { validateStoreInput } from '@/lib/validation';

// GET /api/stores/[id] - 店舗詳細取得
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const store = await storeOperations.getById(id);
    
    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(store);
  } catch (error) {
    console.error('Error fetching store:', error);
    return NextResponse.json(
      { error: 'Failed to fetch store' },
      { status: 500 }
    );
  }
}

// PATCH /api/stores/[id] - 店舗更新
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // レート制限チェック（1分に1回まで）
    const fingerprint = getClientFingerprint(request);
    const rateLimit = checkRateLimit(`edit:${fingerprint}`, 1, 60000);
    
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: '更新が多すぎます。しばらく待ってから再度お試しください。' },
        { status: 429 }
      );
    }

    const store = await storeOperations.getById(id);
    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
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

    // 更新実行
    const updatedStore = await storeOperations.update(id, body);

    // 編集ログ記録
    await editLogOperations.create({
      storeId: id,
      patch: JSON.stringify(body),
      clientFingerprint: fingerprint,
    });

    return NextResponse.json(updatedStore);
  } catch (error) {
    console.error('Error updating store:', error);
    return NextResponse.json(
      { error: 'Failed to update store' },
      { status: 500 }
    );
  }
}
