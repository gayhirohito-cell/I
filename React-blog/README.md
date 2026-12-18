# Hybrid Blog CMS

ポータブル（移植性）かつ柔軟性（拡張性）の高い、ハイブリッド型ブログCMS。

## 特徴

- **ハイブリッドモード**: 環境変数で「フルスタックモード」と「ヘッドレスCMSモード」を切り替え可能
- **データベース抽象化**: Prisma ORM を使用し、SQLite と PostgreSQL をシームレスに切り替え
- **爆速配信**: Next.js App Router + RSC (React Server Components) による最適化
- **堅牢な管理機能**: RBAC (ロールベースアクセス制御)、IP Ban システム、コメント承認フロー
- **Markdown & リッチエディタ**: Tiptap によるハイブリッド編集体験

## モード切替

### フルスタックモード (`APP_MODE=fullstack`)

- SQLite データベースを内蔵
- 管理画面 `/admin` で記事投稿・管理
- 単体で完結したブログ運用

### ヘッドレスCMSモード (`APP_MODE=headless`)

- PostgreSQL など外部データベースを使用
- API サーバーとして機能
- 任意のフロントエンドと連携可能

## クイックスタート

### 1. インストール

```bash
npm install
```

### 2. 環境設定

```bash
cp .env.example .env
```

`.env` ファイルを編集して、必要に応じて設定を変更します。

### 3. データベース初期化

```bash
npm run db:push
npm run db:generate
```

### 4. 開発サーバー起動

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) にアクセス

## 技術スタック

- **フレームワーク**: Next.js 16 (App Router)
- **言語**: TypeScript
- **ORM**: Prisma
- **認証**: NextAuth.js
- **エディタ**: Tiptap
- **スタイリング**: Tailwind CSS 4

## ディレクトリ構成

```
├── prisma/
│   └── schema.prisma          # データベーススキーマ
├── src/
│   ├── app/
│   │   ├── api/               # API Routes
│   │   ├── admin/             # 管理画面
│   │   ├── posts/             # 記事ページ
│   │   └── page.tsx           # ホームページ
│   ├── components/            # React コンポーネント
│   ├── lib/                   # ユーティリティ・設定
│   │   ├── auth.ts            # NextAuth 設定
│   │   ├── prisma.ts          # Prisma クライアント
│   │   └── utils.ts           # 共通関数
│   └── types/                 # TypeScript 型定義
├── .env                       # 環境変数
├── .env.example               # 環境変数テンプレート
└── package.json
```

## API エンドポイント

### 公開エンドポイント

- `GET /api/posts` - 記事一覧取得
- `GET /api/posts?slug=xxx` - 個別記事取得
- `GET /api/comments?postId=xxx` - コメント取得
- `POST /api/comments` - コメント投稿

### 管理用エンドポイント（認証必要）

- `POST /api/admin/ban` - IP アドレスを Ban
- `DELETE /api/admin/ban?ip=xxx` - Ban 解除

## Docker 運用（推奨）

SQLite 運用時は Docker + Litestream による自動バックアップを推奨します。

```bash
docker-compose up -d
```

## 環境変数

| 変数名 | 説明 | デフォルト |
|--------|------|----------|
| `APP_MODE` | アプリケーションモード | `fullstack` |
| `DATABASE_PROVIDER` | データベースプロバイダ | `sqlite` |
| `DATABASE_URL` | データベース接続 URL | `file:./dev.db` |
| `NEXTAUTH_SECRET` | NextAuth シークレットキー | - |
| `NEXTAUTH_URL` | NextAuth コールバック URL | `http://localhost:3000` |

## ライセンス

MIT
