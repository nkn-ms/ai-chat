# AI Chat Bot 実行計画

## Phase 1: プロジェクト初期化

- [x] Next.js プロジェクトの作成（TypeScript, App Router, Tailwind CSS）
- [x] 追加パッケージのインストール
  - [x] Hono（APIフレームワーク）
  - [x] Prisma（ORM）
  - [x] Mastra（AIエージェント）
  - [x] @ai-sdk/anthropic（Claude API）
- [x] 環境変数ファイル（.env.local）の作成
- [x] .gitignore の確認・更新

## Phase 2: 基本設定

- [x] TypeScript設定の調整（tsconfig.json）
- [x] Tailwind CSS設定の調整（globals.css - Tailwind v4）
- [x] Prisma初期化とスキーマ定義（prisma/schema.prisma）
- [x] MongoDB接続設定

## Phase 3: ディレクトリ構造の構築

- [x] src/lib/hono/ ディレクトリ作成
- [x] src/lib/mastra/ ディレクトリ作成（agents/サブディレクトリ含む）
- [x] src/lib/prisma/ ディレクトリ作成
- [x] src/components/ ディレクトリ作成
- [x] src/types/ ディレクトリ作成
- [x] src/data/ ディレクトリ作成

## Phase 4: 型定義とデータ

- [x] 型定義ファイルの作成（src/types/index.ts）
  - [x] Character型
  - [x] Message型
  - [x] ChatRequest型
  - [x] CharactersResponse型
- [x] キャラクター定義の作成（src/data/characters.ts）
  - [x] 5体のサンプルキャラクター作成（さくら、涼太、もも、一樹、ゆき）

## Phase 5: バックエンド実装

### Prisma設定
- [x] Prismaクライアント作成（src/lib/prisma/client.ts）※将来の拡張用
- [x] prisma generate実行

### Hono API実装
- [x] Honoアプリ作成（src/lib/hono/app.ts）
- [x] Next.js Route Handler統合（src/app/api/[[...route]]/route.ts）
- [x] GET /api/characters エンドポイント実装
- [x] POST /api/chat エンドポイント実装

### Mastra設定
- [x] Mastra初期化（src/lib/mastra/index.ts）
- [x] キャラクターエージェント定義（エージェントはindex.tsで動的生成）
- [x] ストリーミングレスポンス実装

## Phase 6: フロントエンド実装

### レイアウト・共通
- [x] ルートレイアウト（src/app/layout.tsx）
- [x] グローバルスタイル調整（src/app/globals.css）

### コンポーネント
- [x] CharacterCard コンポーネント（src/components/CharacterCard.tsx）
- [x] ChatMessage コンポーネント（src/components/ChatMessage.tsx）
- [x] ChatInput コンポーネント（src/components/ChatInput.tsx）
- [x] ChatContainer コンポーネント（src/components/ChatContainer.tsx）
- [x] Header コンポーネント（src/components/Header.tsx）

### ページ
- [x] トップページ - キャラクター選択（src/app/page.tsx）
- [x] チャットページ（src/app/chat/[characterId]/page.tsx）

### 状態管理・フック
- [x] useChat カスタムフック作成
- [x] ストリーミング受信処理の実装

## Phase 7: UI/UX調整

- [x] レスポンシブデザイン対応
- [x] ローディング状態の表示
- [x] エラーハンドリング・エラー表示
- [x] アニメーション追加（メッセージ表示など）

## Phase 8: テスト・動作確認

- [x] 開発サーバーでの動作確認
- [x] 各キャラクターとの会話テスト
- [x] ストリーミング動作確認
- [ ] レスポンシブ表示確認（PC・タブレット・スマホ）
- [ ] エラーケースの確認

## Phase 9: デプロイ準備

- [x] Dockerfile作成
- [x] .dockerignore作成
- [x] 本番環境用環境変数の設定（.envで管理）
- [x] ビルド確認（npm run build）
- [x] next.config.ts にstandalone出力設定を追加

## Phase 10: Google Cloud Runデプロイ

### デプロイ手順

```bash
# 1. Google Cloud CLIでログイン
gcloud auth login

# 2. プロジェクトを設定
gcloud config set project YOUR_PROJECT_ID

# 3. Artifact Registryにリポジトリを作成（初回のみ）
gcloud artifacts repositories create ai-chat \
  --repository-format=docker \
  --location=asia-northeast1

# 4. Docker認証設定
gcloud auth configure-docker asia-northeast1-docker.pkg.dev

# 5. イメージをビルド＆プッシュ
docker build -t asia-northeast1-docker.pkg.dev/YOUR_PROJECT_ID/ai-chat/app:latest .
docker push asia-northeast1-docker.pkg.dev/YOUR_PROJECT_ID/ai-chat/app:latest

# 6. Cloud Runにデプロイ
gcloud run deploy ai-chat \
  --image=asia-northeast1-docker.pkg.dev/YOUR_PROJECT_ID/ai-chat/app:latest \
  --platform=managed \
  --region=asia-northeast1 \
  --allow-unauthenticated \
  --set-env-vars="ANTHROPIC_API_KEY=your-api-key,DATABASE_URL=your-database-url"
```

- [x] Google Cloud プロジェクト設定
- [x] Container Registry / Artifact Registryへのプッシュ
- [x] Cloud Run サービス作成・デプロイ
- [ ] カスタムドメイン設定（必要に応じて）
- [x] 本番動作確認

**デプロイ済み**: https://ai-chat-239536911917.asia-northeast1.run.app

## Phase 11: CI/CD (GitHub Actions)

### ファイル構成
- [x] `.github/workflows/deploy.yml` - デプロイワークフロー作成済み
- [x] `.github/SETUP_WIF.md` - セットアップ手順ドキュメント
- [x] `.github/setup-wif.sh` - セットアップ自動化スクリプト

### セットアップ手順
1. [ ] GitHubリポジトリの作成
2. [ ] Workload Identity Federationの設定
   ```bash
   cd .github && ./setup-wif.sh YOUR_GITHUB_USERNAME ai-chat
   ```
3. [ ] GitHub Secretsの設定
   - `WIF_PROVIDER`: Workload Identity Provider
   - `WIF_SERVICE_ACCOUNT`: サービスアカウントメール
   - `ANTHROPIC_API_KEY`: Anthropic APIキー
   - `DATABASE_URL`: MongoDB接続文字列
4. [ ] mainブランチへのプッシュで自動デプロイ確認

---

## 追加の残タスク（実装不足箇所）

### UI/UX改善
- [ ] キャラクターアバター画像の追加（public/avatars/に各キャラクターの画像を配置）
  - sakura.png, ryota.png, momo.png, kazuki.png, yuki.png
  - 現状は名前の頭文字でフォールバック表示
- [ ] 404エラーページの作成（src/app/not-found.tsx）
- [ ] グローバルエラーページの作成（src/app/error.tsx）
- [ ] ページ読み込み中のローディング表示（src/app/loading.tsx）
- [ ] 会話履歴クリアボタンのUI追加（clearMessages関数は実装済み）
- [ ] チャットページにキャラクターアバターを表示

### SEO・メタデータ
- [ ] 動的ページメタデータの設定（generateMetadata）
  - トップページのtitle/description
  - チャットページのキャラクター名を含むtitle
- [ ] OGP画像の作成・設定
- [ ] favicon/apple-touch-iconの適切な設定

### API改善
- [ ] リクエストボディのバリデーション追加（Zod等）
- [ ] レート制限の実装（APIの乱用防止）
- [ ] エラーレスポンスの型定義と統一

### テスト
- [ ] ユニットテストの追加
  - コンポーネントテスト（Jest + React Testing Library）
  - API エンドポイントテスト
  - カスタムフック（useChat）のテスト
- [ ] E2Eテストの追加（Playwright等）

### パフォーマンス・品質
- [ ] Lighthouseスコアの確認と改善
- [ ] アクセシビリティ（a11y）の確認・改善
- [ ] ESLint/Prettier設定の強化

### ドキュメント
- [ ] README.mdの作成（セットアップ手順、使い方等）
- [ ] 環境変数の説明ドキュメント

---

## 備考

- 各フェーズは順番に進めることを推奨
- Phase 1〜6が完了すれば基本的な動作が可能
- Phase 7〜10は改善・本番化フェーズ
- 追加の残タスクは優先度に応じて対応
