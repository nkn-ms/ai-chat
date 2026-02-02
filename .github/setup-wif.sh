#!/bin/bash
# Workload Identity Federation セットアップスクリプト
# Usage: ./setup-wif.sh <GITHUB_USERNAME_OR_ORG> <GITHUB_REPO_NAME>

set -e

if [ -z "$1" ] || [ -z "$2" ]; then
  echo "Usage: $0 <GITHUB_USERNAME_OR_ORG> <GITHUB_REPO_NAME>"
  echo "Example: $0 myusername ai-chat"
  exit 1
fi

# 設定
PROJECT_ID="ai-chat-bot-1769533254"
GITHUB_ORG="$1"
GITHUB_REPO="$2"
POOL_NAME="github-actions-pool"
PROVIDER_NAME="github-actions-provider"
SERVICE_ACCOUNT_NAME="github-actions-deployer"

echo "=== Workload Identity Federation Setup ==="
echo "Project ID: $PROJECT_ID"
echo "GitHub: $GITHUB_ORG/$GITHUB_REPO"
echo ""

# プロジェクト番号を取得
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format="value(projectNumber)")
echo "Project Number: $PROJECT_NUMBER"

# APIを有効化
echo ""
echo "=== Enabling APIs ==="
gcloud services enable \
  iamcredentials.googleapis.com \
  iam.googleapis.com \
  cloudresourcemanager.googleapis.com \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  --project=$PROJECT_ID

# サービスアカウント作成（既に存在する場合はスキップ）
echo ""
echo "=== Creating Service Account ==="
if gcloud iam service-accounts describe ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com --project=$PROJECT_ID &>/dev/null; then
  echo "Service account already exists, skipping..."
else
  gcloud iam service-accounts create $SERVICE_ACCOUNT_NAME \
    --display-name="GitHub Actions Deployer" \
    --project=$PROJECT_ID
fi

# 権限付与
echo ""
echo "=== Granting IAM Roles ==="
for role in "roles/run.admin" "roles/artifactregistry.writer" "roles/iam.serviceAccountUser"; do
  echo "Granting $role..."
  gcloud projects add-iam-policy-binding $PROJECT_ID \
    --member="serviceAccount:${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com" \
    --role="$role" \
    --quiet
done

# Workload Identity Pool作成（既に存在する場合はスキップ）
echo ""
echo "=== Creating Workload Identity Pool ==="
if gcloud iam workload-identity-pools describe $POOL_NAME --location="global" --project=$PROJECT_ID &>/dev/null; then
  echo "Pool already exists, skipping..."
else
  gcloud iam workload-identity-pools create $POOL_NAME \
    --location="global" \
    --display-name="GitHub Actions Pool" \
    --project=$PROJECT_ID
fi

# Provider作成（既に存在する場合はスキップ）
echo ""
echo "=== Creating Workload Identity Provider ==="
if gcloud iam workload-identity-pools providers describe $PROVIDER_NAME --location="global" --workload-identity-pool=$POOL_NAME --project=$PROJECT_ID &>/dev/null; then
  echo "Provider already exists, skipping..."
else
  gcloud iam workload-identity-pools providers create-oidc $PROVIDER_NAME \
    --location="global" \
    --workload-identity-pool=$POOL_NAME \
    --display-name="GitHub Actions Provider" \
    --attribute-mapping="google.subject=assertion.sub,attribute.actor=assertion.actor,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner" \
    --attribute-condition="assertion.repository_owner == '${GITHUB_ORG}'" \
    --issuer-uri="https://token.actions.githubusercontent.com" \
    --project=$PROJECT_ID
fi

# サービスアカウントへのアクセス許可
echo ""
echo "=== Binding Service Account ==="
gcloud iam service-accounts add-iam-policy-binding \
  ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL_NAME}/attribute.repository/${GITHUB_ORG}/${GITHUB_REPO}" \
  --project=$PROJECT_ID \
  --quiet

# 結果を表示
echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Add the following secrets to your GitHub repository:"
echo "(Settings > Secrets and variables > Actions > New repository secret)"
echo ""
echo "WIF_PROVIDER:"
echo "  projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${POOL_NAME}/providers/${PROVIDER_NAME}"
echo ""
echo "WIF_SERVICE_ACCOUNT:"
echo "  ${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
echo ""
echo "ANTHROPIC_API_KEY:"
echo "  (Your Anthropic API key)"
echo ""
echo "DATABASE_URL:"
echo "  (Your MongoDB connection string)"
echo ""
