# Vercelデプロイガイド 🚀

このガイドでは、Tabelog Lite を Vercelにデプロイして、インターネット上に公開する手順を説明します。

## 📋 前提条件

- GitHubアカウント
- Vercelアカウント（無料）
- このプロジェクトのコード

## 🔄 データベースの変更点

**重要**: Vercelはサーバーレス環境のため、SQLiteは使用できません。
そのため、**Vercel Postgres**に移行しました。

### 変更内容
- `better-sqlite3` → `@vercel/postgres`
- ローカルファイルDB → クラウドPostgreSQL
- 同期API → 非同期API

## 🚀 デプロイ手順

### ステップ1: GitHubにプッシュ

```bash
cd output_folder/tabelog-lite

# Gitリポジトリを初期化（まだの場合）
git init

# .gitignoreを確認
# すでに適切に設定されています

# すべてのファイルをコミット
git add .
git commit -m "Initial commit: Tabelog Lite with Vercel Postgres"

# GitHubにリポジトリを作成してプッシュ
# GitHubで新しいリポジトリを作成してから：
git remote add origin https://github.com/YOUR_USERNAME/tabelog-lite.git
git branch -M main
git push -u origin main
```

### ステップ2: Vercelアカウントを作成

1. https://vercel.com/ にアクセス
2. 「Sign Up」をクリック
3. GitHubアカウントで登録（推奨）

### ステップ3: プロジェクトをインポート

1. Vercelダッシュボードで「New Project」をクリック
2. GitHubリポジトリから `tabelog-lite` を選択
3. 「Import」をクリック

### ステップ4: Vercel Postgresをセットアップ

1. プロジェクトページで「Storage」タブをクリック
2. 「Create Database」をクリック
3. 「Postgres」を選択
4. リージョンを選択（推奨: Tokyo）
5. 「Create」をクリック

**重要**: データベースの環境変数は自動的に設定されます！

### ステップ5: テーブルを初期化

デプロイ後、初回アクセス時にテーブルが自動作成されます。

または、Vercel Postgresの「Query」タブで以下を実行：

```sql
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
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  rating REAL NOT NULL CHECK(rating >= 1 AND rating <= 5),
  title TEXT,
  body TEXT NOT NULL,
  visited_at BIGINT,
  author_name TEXT,
  image_url TEXT,
  created_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS store_edit_logs (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  patch TEXT,
  created_at BIGINT NOT NULL,
  client_fingerprint TEXT
);

CREATE INDEX IF NOT EXISTS idx_reviews_store_id ON reviews(store_id);
CREATE INDEX IF NOT EXISTS idx_stores_name ON stores(name);
CREATE INDEX IF NOT EXISTS idx_stores_category ON stores(category);
CREATE INDEX IF NOT EXISTS idx_stores_area ON stores(area);
```

### ステップ6: デプロイ

1. Vercelダッシュボードで「Deploy」をクリック
2. ビルドが完了するまで待機（約2-3分）
3. デプロイ完了！

### ステップ7: サイトにアクセス

デプロイが完了すると、以下のようなURLが発行されます：
```
https://tabelog-lite-xxxxx.vercel.app
```

🎉 これで全世界からアクセス可能になりました！

## 🔧 ローカル開発

### 環境変数の設定

1. `.env.local` ファイルを作成：
```bash
cp .env.example .env.local
```

2. Vercelダッシュボードから環境変数をコピー：
   - プロジェクト → Settings → Environment Variables
   - `POSTGRES_URL` などをコピー

3. ローカルで起動：
```bash
npm install
npm run dev
```

## 📊 Vercelの機能

### 自動デプロイ
- `main` ブランチへのプッシュで自動デプロイ
- プルリクエストごとにプレビュー環境が作成される

### 分析
- アクセス数、パフォーマンス、エラーを監視可能

### ドメイン設定
- カスタムドメインの設定が可能
- 無料のSSL証明書

## 🌐 カスタムドメインの設定（オプション）

1. Vercelダッシュボードで「Settings」 → 「Domains」
2. 独自ドメインを追加
3. DNS設定を更新
4. SSL証明書が自動発行される

## 🎯 デプロイ後の確認事項

✅ トップページが表示される  
✅ 店舗登録ができる  
✅ 口コミ投稿ができる  
✅ 検索が動作する  
✅ 画像アップロードが動作する  

## ⚠️ 注意事項

### 画像について
- 画像はBase64形式でデータベースに保存
- 大量の画像を保存すると、データベースのサイズが増加
- 本番環境では、画像ストレージサービス（Vercel Blob、Cloudinary等）の使用を推奨

### データベースの容量
- Vercel Postgres（Hobby）: 256MB まで無料
- 容量を超える場合は、Pro プランへのアップグレードが必要

### レート制限
- 現在はメモリベースの実装
- サーバーレス環境では、リクエストごとにメモリがリセット
- より厳密な制限が必要な場合は、Vercel KV やRedisの使用を検討

## 🐛 トラブルシューティング

### ビルドエラーが発生する
```bash
# ローカルでビルドを確認
npm run build
```

### データベース接続エラー
- Vercelダッシュボードで環境変数が設定されているか確認
- Storageタブで Postgres が接続されているか確認

### デプロイ後にエラーが出る
- Vercelダッシュボードの「Logs」タブでエラーを確認
- テーブルが作成されているか確認

## 📚 参考リンク

- [Vercel公式ドキュメント](https://vercel.com/docs)
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
- [Next.js on Vercel](https://vercel.com/docs/frameworks/nextjs)

## 🎉 完了！

これで Tabelog Lite がインターネット上に公開され、誰でもアクセスできるようになりました！

URLを友人や同僚と共有して、レビューサイトを楽しんでください！
