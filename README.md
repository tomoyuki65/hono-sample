# HonoによるAPIサンプル

TypeScriptのフレームワーク「Hono」によるバックエンドAPI開発用のサンプルです。

## 動作要件

- node: 24.21.0
  - ※ .npmrc と package.json の engines でバージョン固定
- pnpm: 12.6.0
  - パッケージマネージャー
  - .npmrc と package.json の engines、packageManager でバージョン固定
- Hono: 4.13.9
  - TypeScriptフレームワーク
- Biome: 2.5.14
  - format・lintツール
- vitest: 5.0.2
  - テスト用ライブラリ
- zod: 4.6.5
  - バリデーションライブラリ
- PostgreSQL: 18.6
  - リレーショナルDB
- pg: 8.23.0
  - PostgreSQL用のライブラリ
- Drizzle ORM: 0.45.3
  - オブジェクト関係マッピング
- drizzle-kit: 0.31.11
  - Drizzle ORM用のCLIツール
- wrangler: 4.142.0
  - Cloudflare環境用のCLIツール
- dotenv: 
  - 環境変数読み込みライブラリ
  - マイグレーション時に利用
- better-sqlite3: 13.0.3
  - SQLite3用のライブラリ
  
<br/>
  
## ディレクトリ構成
今回のディレクトリ構成はDDD（ドメイン駆動設計）を前提としていますが、
それをアプリ全体に適用するのは本質的ではないため、
３つの業務領域（中核、補完的、一般的）に分類することを前提としています。
  
また、Honoは異なるランタイム環境で実行できるメリットがあるため、
アプリ全体の定義「app.ts」はランタイムの設定「runtime/node」に依存しないようにしています。
  
以上の方針を踏まえ、今回のディレクトリ構成は以下のように設計しています。
```
/hono-sample
 └─ /src
     |
     ├─ /core（中核の業務領域）
     |   |
     |   └─ /[domainName]（ドメインモジュール）
     |       |
     |       ├─ /domain（ドメイン）
     |       |   |
     |       |   ├─ [entityName].ts（エンティティ）
     |       |   |
     |       |   ├─ [valueObjectName].ts（値オブジェクト）
     |       |   |
     |       |   ├─ [domainServiceName]Service.ts（ドメインサービス）
     |       |   |
     |       |   ├─ [repositoryName]Repository.ts（リポジトリのインターフェース）
     |       |   |
     |       |   └─ [gatewayName]Gateway.ts（外部サービス用のインターフェース）
     |       |
     |       |
     |       ├─ /usecase（ユースケース層）
     |       |
     |       └─ /infrastructure（ドメイン用のインフラストラクチャ層）
     |           |
     |           ├─ /persistence（パーシステンス層）
     |           |   |
     |           |   └─ /pg（PostgreSQL用）
     |           |       |
     |           |       ├─ /command（書き込み）
     |           |       |
     |           |       └─ /query（読み込み）
     |           |
     |           └─ /external（外部サービスの実装）
     |
     ├─ /supporting（補完的なの業務領域）
     |   |
     |   └── /[supportingName]（サービス層）
     |        |
     |        └─ useCase.ts（ユースケース）
     |
     ├─ /generic（一般的な業務領域）
     |
     ├─ /shared（横断関心）
     |   |
     |   └─ /logger（共通ロガーの定義）
     |       |
     |       └─ logger.ts
     |
     ├─ /di（DIコンテナ層）
     |   |
     |   └─ nodeContainer.ts（Node.js環境用）
     |
     ├─ /infrastructure（共通のインフラストラクチャ層）
     |   |
     |   ├─ /logger
     |   |   |
     |   |   └─ consoleLogger.ts（consoleロガーの実装）
     |   |
     |   └─ /database
     |       |
     |       └─ /drizzle（Drizzle ORM用）
     |           |
     |           └─ /pg（PostgreSQL用）
     |               |
     |               ├─ /migration（マイグレーション関連）
     |               |
     |               ├─ /schema（スキーマ定義）
     |               |
     |               └─ client.ts（接続設定）
     |
     ├─ /presentation（プレゼンテーション層）
     |   |
     |   └─ /http
     |       |
     |       ├─ /middleware（ミドルウェア）
     |       |
     |       ├─ /core
     |       |   |
     |       |   └─ /[domainName]
     |       |       |
     |       |       ├─ handler.ts（ハンドラー部分）
     |       |       |
     |       |       └─ routes.ts（ルーティング部分）
     |       |
     |       ├─ /supporting
     |       |   |
     |       |   └─ /[supportingName]
     |       |       |
     |       |       ├─ handler.ts（ハンドラー部分）
     |       |       |
     |       |       └─ routes.ts（ルーティング部分）
     |       |
     |       ├─ /generic
     |       |
     |       └─ routesNode.ts（Node.js環境用のルーティング設定）
     |
     ├─ /runtime（ランタイム層）
     |   |
     |   └─ /node（Node.js環境用）
     |       |
     |       ├─ config.ts（コンフィグ設定）
     |       |
     |       ├─ app.ts（アプリ設定）
     |       |
     |       └─ server.ts（サーバー設定）
     |
     ├─ /tests（結合テスト用）
     |
     └─ app.ts（アプリ全体の定義）
```
  
<br/>
  
## ローカル開発環境の構築方法

### 1. nodeのインストール

nodeのインストールが必要な場合は、バージョン管理ライブラリを利用するのがおすすめです。  
ライブラリ「`volta`」を利用する場合は、以下のコマンドでインストール可能です。  
  
```
curl https://get.volta.sh | bash
```
  
> ※voltaのバージョンアップしたい場合は、コマンド再実行で可能です。
  
<br/>
  
次に以下のコマンドを実行し、nodeをインストールできます。
  
```
volta install node@24.21.0
```
  
---

### 2. pnpmのインストール

本プロジェクトではパッケージ管理に「pnpm」を利用しています。  
Homebrewでインストールするには以下のコマンドを実行して下さい。  
  
```
brew install pnpm
```
  
---
  
### 3. pnpmと依存関係のインストール

次に以下のコマンドを実行し、パッケージマネージャー「pnpm」と依存関係のインストーをして下さい。

```
pnpm install --frozen-lockfile
```
  
---
  
### 4. 環境変数ファイルのリネーム
  
```
cp ./.env.example ./.env
```
  
---
  
### 5. DBコンテナの起動
  
```
docker compose up -d
```
  
---
  
### 6. マイグレーションの実行
  
```
pnpm drizzle-kit migrate --config=drizzle.pg.config.ts
```
> ※テスト用DBにマイグレーションする場合は、「ENV=testing pnpm drizzle-kit migrate –config=drizzle.pg.config.ts」
  
> ※注）drizzle-kitにロールバック用コマンドはないため、取り消したい場合は逆の処理を実行するためのSQLを作って実行する必要あり。

> ※もしsqliteを利用する場合は、.envの「DB_D1_PATH」と「DB_D1_TEST_PATH」の値を修正後、「pnpm drizzle-kit migrate --config=drizzle.d1.config.ts」、「ENV=testing pnpm drizzle-kit migrate –config=drizzle.d1.config.ts」を実行して下さい。
  
---
  
### 7. サーバー起動
  
```
pnpm run dev
```
> ※もしCloudflare環境を想定している場合は「pnpm wrangler dev」
  
---
  
### 8. Dockerコンテナの停止・削除
  
```
docker compose down
```
> ※ボリュームも合わせて削除したい場合は、オプション「-v」を付けて実行して下さい。（例：docker compose down -v）
  
<br/>
  
## コード修正後に使うコマンド
  
### 1. フォーマット修正
  
```
pnpm run format
```
  
### 2. コード解析チェック
  
```
pnpm run lint
```
  
### 3. テストコード実行
  
```
pnpm run test
```
  
### 4. マイグレーションファイル作成用コマンド
  
```
pnpm drizzle-kit generate --config=drizzle.pg.config.ts
```
> ※「./src/infrastructure/database/drizzle/pg/schema」配下のファイルに差分がある状態で実行すると、「./src/infrastructure/database/drizzle/pg/migrations」にマイグレーションファイルが作成される。
  
<br/>
  
## APIのエンドポイント
  
Base URL: http://localhost:3000  
  
- GET /api/v1/sanple  
  「{ "message": "Hello World !!" }」を出力
  
- POST /api/v1/sanple  
  リクエストボディの「text」の値をメッセージとして出力

- POST /api/v1/users  
  新規ユーザー作成

  **Request Body**
  
  | 項目 | 型 | 必須 | 説明 |
  |---|---|---|---|
  | lastName | string | ○ | 姓 |
  | firstName | string | ○ | 名 |
  | totalPurchaseAmount | number | ○ | 合計購入金額 |

  **Example**
  
  ```json
  {
    "lastName": "田中",
    "firstName": "太郎",
    "totalPurchaseAmount": 10000
  }
  ```
  
- GET /api/v1/users  
  全てのユーザー取得

- GET /api/v1/users/:uid  
  対象ユーザー取得

- PUT /api/v1/users/:uid  
  対象ユーザー更新

- DELETE /api/v1/users/:uid  
  対象ユーザー削除

- GET /api/v1/members/:uid/rank  
  対象メンバーのランク取得
  
<br/>
  
## 参考記事  
[・Hono入門｜TypeScriptでAPIを作成する方法【Node.js・Cloudflare対応】](https://tomoyuki65.com/hono-typescript-api)  
  
