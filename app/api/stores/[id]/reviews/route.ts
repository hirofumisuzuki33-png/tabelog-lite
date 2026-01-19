import { NextRequest, NextResponse } from 'next/server';
import { reviewOperations } from '@/lib/db';
import { checkRateLimit, getClientFingerprint } from '@/lib/rate-limit';
import { validateReviewInput } from '@/lib/validation';

// GET /api/stores/[id]/reviews - 口コミ一覧取得
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const sort = (searchParams.get('sort') || 'new') as 'new' | 'high';

    const reviews = await reviewOperations.getByStoreId(id, sort);
    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

// POST /api/stores/[id]/reviews - 口コミ投稿
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // レート制限チェック（30秒に1回まで）
    const fingerprint = getClientFingerprint(request);
    const rateLimit = checkRateLimit(`review:${fingerprint}`, 1, 30000);
    
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: '投稿が多すぎます。しばらく待ってから再度お試しください。' },
        { status: 429 }
      );
    }

    const body = await request.json();

    // バリデーション
    const validation = validateReviewInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const review = await reviewOperations.create({
      storeId: id,
      rating: body.rating,
      title: body.title || null,
      body: body.body,
      visitedAt: body.visitedAt || null,
      authorName: body.authorName || '匿名',
      imageUrl: body.imageUrl || null,
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    );
  }
}
