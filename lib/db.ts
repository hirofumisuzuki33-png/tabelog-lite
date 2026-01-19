import { sql } from '@vercel/postgres';
import { v4 as uuidv4 } from 'uuid';

// テーブル初期化
export async function initializeDatabase() {
  try {
    // 店舗テーブル
    await sql`
      CREATE TABLE IF NOT EXISTS stores (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT,
        area TEXT,
        address TEXT,
        hours TEXT,
        closed_days TEXT,
        price_range TEXT,
        description TEXT,
        image_url TEXT,
        created_at BIGINT NOT NULL,
        updated_at BIGINT NOT NULL
      )
    `;

    // 口コミテーブル
    await sql`
      CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        store_id TEXT NOT NULL,
        rating REAL NOT NULL CHECK(rating >= 1 AND rating <= 5),
        title TEXT,
        body TEXT NOT NULL,
        visited_at BIGINT,
        author_name TEXT,
        image_url TEXT,
        created_at BIGINT NOT NULL,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
      )
    `;

    // 編集履歴テーブル
    await sql`
      CREATE TABLE IF NOT EXISTS store_edit_logs (
        id TEXT PRIMARY KEY,
        store_id TEXT NOT NULL,
        patch TEXT,
        created_at BIGINT NOT NULL,
        client_fingerprint TEXT,
        FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
      )
    `;

    // インデックス
    await sql`CREATE INDEX IF NOT EXISTS idx_reviews_store_id ON reviews(store_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_stores_name ON stores(name)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_stores_category ON stores(category)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_stores_area ON stores(area)`;

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    // テーブルが既に存在する場合は無視
  }
}

// 型定義
export interface Store {
  id: string;
  name: string;
  category?: string | null;
  area?: string | null;
  address?: string | null;
  hours?: string | null;
  closedDays?: string | null;
  priceRange?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface StoreWithStats extends Store {
  averageRating: number;
  reviewCount: number;
}

export interface Review {
  id: string;
  storeId: string;
  rating: number;
  title?: string | null;
  body: string;
  visitedAt?: number | null;
  authorName?: string | null;
  imageUrl?: string | null;
  createdAt: number;
}

export interface StoreEditLog {
  id: string;
  storeId: string;
  patch: string;
  createdAt: number;
  clientFingerprint?: string | null;
}

// データベースの行をアプリケーションの型に変換
function rowToStore(row: any): Store {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    area: row.area,
    address: row.address,
    hours: row.hours,
    closedDays: row.closed_days,
    priceRange: row.price_range,
    description: row.description,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToReview(row: any): Review {
  return {
    id: row.id,
    storeId: row.store_id,
    rating: row.rating,
    title: row.title,
    body: row.body,
    visitedAt: row.visited_at,
    authorName: row.author_name,
    imageUrl: row.image_url,
    createdAt: row.created_at,
  };
}

// 店舗関連の操作
export const storeOperations = {
  getAll: async (query?: string, category?: string, area?: string, sort?: string): Promise<StoreWithStats[]> => {
    let whereConditions: string[] = [];
    let params: any[] = [];
    let paramIndex = 1;

    if (query) {
      whereConditions.push(`(s.name ILIKE $${paramIndex} OR s.area ILIKE $${paramIndex + 1} OR s.category ILIKE $${paramIndex + 2})`);
      const queryParam = `%${query}%`;
      params.push(queryParam, queryParam, queryParam);
      paramIndex += 3;
    }

    if (category) {
      whereConditions.push(`s.category = $${paramIndex}`);
      params.push(category);
      paramIndex++;
    }

    if (area) {
      whereConditions.push(`s.area = $${paramIndex}`);
      params.push(area);
      paramIndex++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    let orderBy = 's.created_at DESC';
    if (sort === 'rating') {
      orderBy = 'average_rating DESC, review_count DESC';
    } else if (sort === 'popular') {
      orderBy = 'review_count DESC, average_rating DESC';
    }

    const result = await sql.query(`
      SELECT 
        s.*,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as review_count
      FROM stores s
      LEFT JOIN reviews r ON s.id = r.store_id
      ${whereClause}
      GROUP BY s.id
      ORDER BY ${orderBy}
    `, params);

    return result.rows.map((row: any) => ({
      ...rowToStore(row),
      averageRating: parseFloat(row.average_rating) || 0,
      reviewCount: parseInt(row.review_count) || 0,
    }));
  },

  getById: async (id: string): Promise<StoreWithStats | undefined> => {
    const result = await sql`
      SELECT 
        s.*,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as review_count
      FROM stores s
      LEFT JOIN reviews r ON s.id = r.store_id
      WHERE s.id = ${id}
      GROUP BY s.id
    `;

    if (result.rows.length === 0) return undefined;

    const row = result.rows[0];
    return {
      ...rowToStore(row),
      averageRating: parseFloat(row.average_rating) || 0,
      reviewCount: parseInt(row.review_count) || 0,
    };
  },

  create: async (store: Omit<Store, 'id' | 'createdAt' | 'updatedAt'>): Promise<Store> => {
    const id = uuidv4();
    const now = Date.now();

    await sql`
      INSERT INTO stores (id, name, category, area, address, hours, closed_days, price_range, description, image_url, created_at, updated_at)
      VALUES (${id}, ${store.name}, ${store.category || null}, ${store.area || null}, ${store.address || null}, 
              ${store.hours || null}, ${store.closedDays || null}, ${store.priceRange || null}, 
              ${store.description || null}, ${store.imageUrl || null}, ${now}, ${now})
    `;

    return { id, ...store, createdAt: now, updatedAt: now };
  },

  update: async (id: string, updates: Partial<Omit<Store, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Store | undefined> => {
    const now = Date.now();
    const setClauses: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updates.name !== undefined) {
      setClauses.push(`name = $${paramIndex++}`);
      values.push(updates.name);
    }
    if (updates.category !== undefined) {
      setClauses.push(`category = $${paramIndex++}`);
      values.push(updates.category);
    }
    if (updates.area !== undefined) {
      setClauses.push(`area = $${paramIndex++}`);
      values.push(updates.area);
    }
    if (updates.address !== undefined) {
      setClauses.push(`address = $${paramIndex++}`);
      values.push(updates.address);
    }
    if (updates.hours !== undefined) {
      setClauses.push(`hours = $${paramIndex++}`);
      values.push(updates.hours);
    }
    if (updates.closedDays !== undefined) {
      setClauses.push(`closed_days = $${paramIndex++}`);
      values.push(updates.closedDays);
    }
    if (updates.priceRange !== undefined) {
      setClauses.push(`price_range = $${paramIndex++}`);
      values.push(updates.priceRange);
    }
    if (updates.description !== undefined) {
      setClauses.push(`description = $${paramIndex++}`);
      values.push(updates.description);
    }
    if (updates.imageUrl !== undefined) {
      setClauses.push(`image_url = $${paramIndex++}`);
      values.push(updates.imageUrl);
    }

    if (setClauses.length === 0) {
      return storeOperations.getById(id);
    }

    setClauses.push(`updated_at = $${paramIndex++}`);
    values.push(now);
    values.push(id);

    await sql.query(`
      UPDATE stores 
      SET ${setClauses.join(', ')}
      WHERE id = $${paramIndex}
    `, values);

    return storeOperations.getById(id);
  },
};

// レビュー関連の操作
export const reviewOperations = {
  getByStoreId: async (storeId: string, sort: 'new' | 'high' = 'new'): Promise<Review[]> => {
    const orderBy = sort === 'high' ? 'r.rating DESC, r.created_at DESC' : 'r.created_at DESC';
    
    const result = await sql.query(`
      SELECT * FROM reviews r
      WHERE r.store_id = $1
      ORDER BY ${orderBy}
    `, [storeId]);

    return result.rows.map(rowToReview);
  },

  create: async (review: Omit<Review, 'id' | 'createdAt'>): Promise<Review> => {
    const id = uuidv4();
    const now = Date.now();

    await sql`
      INSERT INTO reviews (id, store_id, rating, title, body, visited_at, author_name, image_url, created_at)
      VALUES (${id}, ${review.storeId}, ${review.rating}, ${review.title || null}, ${review.body}, 
              ${review.visitedAt || null}, ${review.authorName || null}, ${review.imageUrl || null}, ${now})
    `;

    return { id, ...review, createdAt: now };
  },
};

// 編集ログ
export const editLogOperations = {
  create: async (log: Omit<StoreEditLog, 'id' | 'createdAt'>): Promise<StoreEditLog> => {
    const id = uuidv4();
    const now = Date.now();

    await sql`
      INSERT INTO store_edit_logs (id, store_id, patch, created_at, client_fingerprint)
      VALUES (${id}, ${log.storeId}, ${log.patch}, ${now}, ${log.clientFingerprint || null})
    `;

    return { id, ...log, createdAt: now };
  },

  getRecentByFingerprint: async (fingerprint: string, minutes: number = 1): Promise<StoreEditLog[]> => {
    const since = Date.now() - (minutes * 60 * 1000);
    
    const result = await sql`
      SELECT * FROM store_edit_logs
      WHERE client_fingerprint = ${fingerprint} AND created_at > ${since}
      ORDER BY created_at DESC
    `;

    return result.rows.map((row: any) => ({
      id: row.id,
      storeId: row.store_id,
      patch: row.patch,
      createdAt: row.created_at,
      clientFingerprint: row.client_fingerprint,
    }));
  },
};
