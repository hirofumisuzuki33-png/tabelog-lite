import { NextResponse } from 'next/server';
import { initializeDatabase } from '@/lib/db';

// GET /api/init-db - データベース初期化（本番環境でも安全：CREATE TABLE IF NOT EXISTS を使用）
export async function GET() {
  try {
    await initializeDatabase();
    return NextResponse.json({ 
      success: true, 
      message: 'Database initialized successfully' 
    });
  } catch (error) {
    console.error('Error initializing database:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to initialize database',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
