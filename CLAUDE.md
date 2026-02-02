# AI Chat Bot 仕様書

## プロジェクト概要

エンターテイメント向けのAIキャラクターチャットボットWebアプリケーション。
複数のキャラクターから選択して会話を楽しむことができる。

## 技術スタック

### フロントエンド
- **フレームワーク**: Next.js (App Router)
- **スタイリング**: Tailwind CSS
- **言語**: TypeScript

### バックエンド
- **APIフレームワーク**: Hono
- **ORM**: Prisma.js
- **ランタイム**: Next.js API Routes上でHonoを使用

### データベース
- **DB**: MongoDB
- **ODM**: Prisma.js（MongoDB対応）

### AIエージェント
- **フレームワーク**: Mastra
- **LLMプロバイダー**: Anthropic Claude API

### インフラ
- **デプロイ先**: Google Cloud Run
- **コンテナ**: Docker

## 機能要件

### コア機能
1. **キャラクター選択**
   - 事前定義された複数のキャラクターから選択可能
   - 各キャラクターは独自のペルソナ・性格を持つ

2. **チャット機能**
   - テキストベースの会話
   - ストリーミングレスポンス（リアルタイム文字表示）
   - 会話履歴はセッション中のみ保持（ブラウザを閉じるとリセット）

3. **UI/UX**
   - シンプルなチャットインターフェース
   - レスポンシブデザイン（PC・タブレット・スマートフォン対応）

### 認証
- 認証機能なし（誰でもアクセス可能）

### データ永続化
- セッションベースのみ（DBへの会話保存なし）
- キャラクター定義はコード内で管理
- MongoDBは将来の機能拡張用に準備

## ディレクトリ構成（予定）

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx           # トップページ（キャラクター選択）
│   ├── chat/
│   │   └── [characterId]/
│   │       └── page.tsx   # チャット画面
│   └── api/
│       └── [...route]/
│           └── route.ts   # Hono APIエンドポイント
├── components/            # Reactコンポーネント
│   ├── ChatMessage.tsx
│   ├── ChatInput.tsx
│   ├── CharacterCard.tsx
│   └── ...
├── lib/
│   ├── hono/             # Hono関連
│   │   └── app.ts
│   ├── mastra/           # Mastra関連
│   │   ├── agents/       # エージェント定義
│   │   └── index.ts
│   └── prisma/           # Prisma関連
│       └── client.ts
├── types/                # 型定義
└── data/
    └── characters.ts     # キャラクター定義
```

## API設計

### エンドポイント

#### POST /api/chat
チャットメッセージを送信し、AIの応答を取得

**リクエスト**
```json
{
  "characterId": "string",
  "message": "string",
  "history": [
    { "role": "user" | "assistant", "content": "string" }
  ]
}
```

**レスポンス**
- ストリーミング形式（Server-Sent Events）

#### GET /api/characters
利用可能なキャラクター一覧を取得

**レスポンス**
```json
{
  "characters": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "avatar": "string"
    }
  ]
}
```

## キャラクター定義例

```typescript
interface Character {
  id: string;
  name: string;
  description: string;
  avatar: string;
  systemPrompt: string;  // Mastraエージェントに渡すシステムプロンプト
}
```

## 開発コマンド

```bash
# 開発サーバー起動
npm run dev

# ビルド
npm run build

# 本番起動
npm run start

# Prismaクライアント生成
npx prisma generate

# Prisma DBプッシュ（MongoDB用）
npx prisma db push
```

## 環境変数

```env
# Anthropic API
ANTHROPIC_API_KEY=

# MongoDB
DATABASE_URL=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>

# その他
NODE_ENV=development
```

## 非機能要件

- レスポンシブデザイン（モバイル・タブレット・PC対応）
- ストリーミングによる低遅延な応答表示
- エラーハンドリング（API障害時の適切なフィードバック）
