# Workload Identity Federation セットアップ手順

GitHub ActionsからGoogle Cloud Runにデプロイするための認証設定です。

## 前提条件

- Google Cloud CLIがインストール済み
- GitHubリポジトリが作成済み
- GCPプロジェクトの管理者権限

## 1. 環境変数の設定

```bash
export PROJECT_ID="ai-chat-bot-1769533254"
export PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format="value(projectNumber)")
export GITHUB_ORG="YOUR_GITHUB_USERNAME"  # GitHubユーザー名またはOrg名
export GITHUB_REPO="ai-chat"              # リポジトリ名
export POOL_NAME="github-actions-pool"
export PROVIDER_NAME="github-actions-provider"
export SERVICE_ACCOUNT_NAME="github-actions-deployer"
```

## 2. 必要なAPIを有効化

```bash
gcloud services enable \
  iamcredentials.googleapis.com \
  iam.googleapis.com \
  cloudresourcemanager.googleapis.com \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  --project=$PROJECT_ID
```

## 3. サービスアカウントの作成

```bash
gcloud iam service-accounts create $SERVICE_ACCOUNT_NAME \
  --display-name="GitHub Actions Deployer" \
  --project=$PROJECT_ID
```

## 4. サービスアカウントに権限を付与

```bash
# Cloud Run 管理者
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/run.admin"

# Artifact Registry 書き込み
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/artifactregistry.writer"

# サービスアカウントユーザー（Cloud Runのサービスアカウントを使用するため）
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"
```

## 5. Workload Identity Poolの作成

```bash
gcloud iam workload-identity-pools create $POOL_NAME \
  --location="global" \
  --display-name="GitHub Actions Pool" \
  --project=$PROJECT_ID
```

## 6. Workload Identity Providerの作成

```bash
gcloud iam workload-identity-pools providers create-oidc $PROVIDER_NAME \
  --location="global" \
  --workload-identity-pool=$POOL_NAME \
  --display-name="GitHub Actions Provider" \
  --attribute-mapping="google.subject=assertion.sub,attribute.actor=assertion.actor,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner" \
  --attribute-condition="assertion.repository_owner == '${GITHUB_ORG}'" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --project=$PROJECT_ID
```

## 7. サービスアカウントへのアクセス許可

```bash
gcloud iam service-accounts add-iam-policy-binding \
  ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL_NAME}/attribute.repository/${GITHUB_ORG}/${GITHUB_REPO}" \
  --project=$PROJECT_ID
```

## 8. GitHub Secretsに設定する値を取得

以下のコマンドで値を取得し、GitHubリポジトリのSecrets (Settings > Secrets and variables > Actions) に設定してください。

### WIF_PROVIDER
```bash
echo "projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL_NAME}/providers/${PROVIDER_NAME}"
```

### WIF_SERVICE_ACCOUNT
```bash
echo "${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
```

## 9. GitHub Secretsの設定

GitHubリポジトリの Settings > Secrets and variables > Actions で以下のシークレットを追加：

| Secret名 | 値 |
|----------|-----|
| `WIF_PROVIDER` | 上記コマンドで取得した値 |
| `WIF_SERVICE_ACCOUNT` | 上記コマンドで取得した値 |
| `ANTHROPIC_API_KEY` | Anthropic APIキー |
| `DATABASE_URL` | MongoDB接続文字列 |

## 10. 動作確認

1. mainブランチにプッシュするか、GitHub Actionsの「Run workflow」ボタンをクリック
2. Actionsタブでデプロイの進行状況を確認
3. デプロイ完了後、Cloud RunのURLにアクセスして動作確認

## トラブルシューティング

### 認証エラーが発生する場合

- `attribute-condition` のGitHub Org/ユーザー名が正しいか確認
- サービスアカウントの権限が正しく設定されているか確認
- GitHub Secretsの値が正しいか確認

### イメージのプッシュに失敗する場合

- Artifact Registryのリポジトリが作成されているか確認
- サービスアカウントに `artifactregistry.writer` ロールがあるか確認
