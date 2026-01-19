# Tabelog Lite

会員登録・ログインなしで、誰でも店舗登録と口コミ投稿ができるレビューサイトです。

## 🚀 クイックスタート

### ローカル開発

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev

# ブラウザで開く
# http://localhost:3000
```

### Vercelへのデプロイ

詳細は [DEPLOYMENT.md](./DEPLOYMENT.md) を参照してください。

**簡易手順:**

1. **GitHubにプッシュ**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/tabelog-lite.git
git push -u origin main
```

2. **Vercelでインポート**
   - https://vercel.com にログイン
   - 「New Project」をクリック
   - GitHubからリポジトリを選択

3. **Vercel Postgresを追加**
   - 「Storage」タブ → 「Create Database」
   - 「Postgres」を選択

4. **デプロイ完了！**
   - 発行されたURLにアクセス

## ✨ 主な機能

- 🏪 **店舗管理**: 登録・編集・検索
- 💬 **口コミ機能**: 匿名投稿・評価
- 📸 **画像アップロード**: 店舗・口コミに画像を追加
- 🎯 **カテゴリフィルター**: 12種類のカテゴリ
- 📊 **並び替え**: 新着順・人気順・評価順
- ⭐ **評価システム**: 0.5刻みの評価
- 🛡️ **スパム対策**: レート制限・NGワード

## 🎨 デザイン

食べログのデザインを参考にした、赤を基調とした洗練されたUI

## 📚 ドキュメント

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Vercelデプロイガイド
- [USAGE.md](./USAGE.md) - 使い方ガイド
- [NEW_FEATURES.md](./NEW_FEATURES.md) - 新機能の説明
- [TABELOG_DESIGN.md](./TABELOG_DESIGN.md) - デザインガイド
- [SPEC_COMPLIANCE.md](./SPEC_COMPLIANCE.md) - 仕様書対応状況

## 🛠️ 技術スタック

- **フロントエンド**: Next.js 15 (App Router) + TypeScript
- **UI**: Tailwind CSS + shadcn/ui + Radix UI
- **アニメーション**: Framer Motion
- **データベース**: Vercel Postgres (PostgreSQL)
- **ホスティング**: Vercel

## 📝 ライセンス

MIT License

## 🎉 デモ

デプロイ後のURLをここに追加してください。

---

**2026 Tabelog Lite** - シンプルな匿名レビューサイト
