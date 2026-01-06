# 支出管理アプリ 仕様書

## 1. 概要

### 1.1 アプリケーション概要
個人の日々の支出を記録・管理し、カテゴリ別に集計・分析できるWebアプリケーション。

### 1.2 目的
- 日々の支出を簡単に記録できる
- カテゴリ別に支出を可視化し、家計管理を支援する
- データの永続化により、長期的な支出傾向を把握できる

### 1.3 技術スタック
- **フロントエンド**: HTML, CSS, JavaScript
- **データ永続化**: localStorage + Google Spreadsheet
- **バックエンド**: Google Apps Script (GAS)
- **ホスティング**: GitHub Pages
- **バージョン管理**: Git/GitHub

---

## 2. 機能要件

### 2.1 支出記録機能

#### 2.1.1 概要
ユーザーが日々の支出を記録できる機能。

#### 2.1.2 入力項目
| 項目 | 型 | 必須 | 説明 |
|------|------|------|------|
| 日付 | Date | ✓ | 支出が発生した日付（デフォルト: 今日） |
| カテゴリ | String | ✓ | 支出のカテゴリ（選択式） |
| 金額 | Number | ✓ | 支出金額（正の整数） |
| メモ | String | - | 支出の詳細メモ（最大200文字） |

#### 2.1.3 カテゴリ一覧
- 食費
- 交通費
- 娯楽費
- 光熱費
- 通信費
- 医療費
- 日用品
- 衣服・美容
- 教育・書籍
- その他

#### 2.1.4 バリデーション
- **日付**: 未来の日付は入力不可
- **金額**: 
  - 0円以上の整数のみ
  - 最大値: 9,999,999円
- **メモ**: 最大200文字

#### 2.1.5 保存処理
1. 入力値のバリデーション
2. 一意なID（タイムスタンプ）を生成
3. localStorageに保存
4. （オプション）Google Spreadsheetに同期

---

### 2.2 支出一覧表示機能

#### 2.2.1 概要
記録された支出を一覧形式で表示する機能。

#### 2.2.2 表示項目
- 日付（降順でソート）
- カテゴリ
- 金額（カンマ区切り + 円マーク）
- メモ
- 削除ボタン

#### 2.2.3 表示仕様
- **デフォルトソート**: 日付の新しい順
- **ページネーション**: 1ページあたり20件（データが多い場合）
- **空状態**: データがない場合は「まだ支出が記録されていません」と表示

#### 2.2.4 フィルタリング機能（将来拡張）
- 期間指定（開始日〜終了日）
- カテゴリ絞り込み
- 金額範囲指定

---

### 2.3 削除機能

#### 2.3.1 概要
記録された支出を削除できる機能。

#### 2.3.2 削除フロー
1. 一覧画面の各行に削除ボタンを配置
2. 削除ボタンクリック時、確認ダイアログを表示
3. 確認後、localStorageから該当データを削除
4. （オプション）Google Spreadsheetからも削除
5. 一覧を再描画

#### 2.3.3 確認メッセージ
```
この支出を削除しますか？
[日付] [カテゴリ] ¥[金額]
この操作は取り消せません。
```

---

### 2.4 カテゴリ別集計機能

#### 2.4.1 概要
カテゴリごとに支出を集計し、視覚的に表示する機能。

#### 2.4.2 集計項目
- カテゴリ名
- 件数
- 合計金額
- 全体に占める割合（%）

#### 2.4.3 表示形式
1. **テーブル形式**
   - カテゴリ名、件数、金額、割合を表形式で表示
   - 金額の多い順にソート

2. **グラフ表示**（将来拡張）
   - 円グラフ: カテゴリ別割合
   - 棒グラフ: カテゴリ別金額

#### 2.4.4 集計期間
- **デフォルト**: 当月（1日〜末日）
- **選択可能**: 今月、先月、過去3ヶ月、過去6ヶ月、全期間

#### 2.4.5 合計金額表示
- 選択期間の総支出額を大きく表示
- 前月比較（増減率）を表示（将来拡張）

---

## 3. データ構造

### 3.1 localStorage データ構造

#### 3.1.1 キー名
```
expenses
```

#### 3.1.2 データ形式
```javascript
[
  {
    id: 1696501234567,           // タイムスタンプ（ミリ秒）
    date: "2025-10-05",          // YYYY-MM-DD形式
    category: "食費",             // カテゴリ名
    amount: 800,                 // 金額（整数）
    memo: "ランチ"                // メモ（任意）
  },
  {
    id: 1696587634567,
    date: "2025-10-06",
    category: "交通費",
    amount: 300,
    memo: "バス代"
  }
]
```

#### 3.1.3 データ型定義（TypeScript風）
```typescript
interface Expense {
  id: number;              // 一意なID（タイムスタンプ）
  date: string;            // 日付（YYYY-MM-DD）
  category: string;        // カテゴリ名
  amount: number;          // 金額（正の整数）
  memo?: string;           // メモ（オプション）
}

type Expenses = Expense[];
```

---

### 3.2 Google Spreadsheet データ構造

#### 3.2.1 シート名
```
支出記録
```

#### 3.2.2 列構成
| 列 | 項目名 | データ型 | 説明 |
|----|--------|----------|------|
| A | ID | Number | 一意なID |
| B | 日付 | Date | 支出日付 |
| C | カテゴリ | String | カテゴリ名 |
| D | 金額 | Number | 支出金額 |
| E | メモ | String | メモ |
| F | 作成日時 | DateTime | レコード作成日時 |

#### 3.2.3 サンプルデータ
```
| ID            | 日付       | カテゴリ | 金額 | メモ     | 作成日時            |
|---------------|------------|----------|------|----------|---------------------|
| 1696501234567 | 2025-10-05 | 食費     | 800  | ランチ   | 2025-10-05 12:30:45 |
| 1696587634567 | 2025-10-06 | 交通費   | 300  | バス代   | 2025-10-06 08:15:20 |
```

---

## 4. 画面設計

### 4.1 画面構成
1. **ヘッダー**
   - アプリ名
   - ナビゲーションメニュー

2. **メインコンテンツ**
   - 支出記録フォーム
   - 支出一覧
   - カテゴリ別集計

3. **フッター**
   - コピーライト
   - バージョン情報

### 4.2 画面遷移
シングルページアプリケーション（SPA）として実装し、タブ切り替えで各機能を表示。

#### 4.2.1 タブ構成
- **記録**: 支出記録フォーム + 最近の支出一覧（5件）
- **一覧**: 全支出一覧 + 削除機能
- **集計**: カテゴリ別集計 + グラフ

---

## 5. 非機能要件

### 5.1 パフォーマンス
- 初回ロード時間: 3秒以内
- データ保存処理: 1秒以内
- 一覧表示: 1000件まで快適に動作

### 5.2 ブラウザ対応
- Chrome（最新版）
- Firefox（最新版）
- Safari（最新版）
- Edge（最新版）

### 5.3 レスポンシブデザイン
- デスクトップ: 1024px以上
- タブレット: 768px〜1023px
- スマートフォン: 375px〜767px

### 5.4 データ容量
- localStorage上限: 5MB
- 想定レコード数: 最大5000件

### 5.5 セキュリティ
- XSS対策: ユーザー入力のサニタイズ
- Google Spreadsheet連携: OAuth 2.0認証

---

## 6. Google Apps Script (GAS) 連携仕様

### 6.1 概要
localStorageのデータをGoogle Spreadsheetにバックアップし、複数デバイス間でのデータ同期を実現。

### 6.2 GAS API エンドポイント

#### 6.2.1 支出追加
```
POST /addExpense
```
**リクエストボディ:**
```json
{
  "id": 1696501234567,
  "date": "2025-10-05",
  "category": "食費",
  "amount": 800,
  "memo": "ランチ"
}
```
**レスポンス:**
```json
{
  "success": true,
  "message": "支出を追加しました"
}
```

#### 6.2.2 支出削除
```
POST /deleteExpense
```
**リクエストボディ:**
```json
{
  "id": 1696501234567
}
```

#### 6.2.3 全支出取得
```
GET /getExpenses
```
**レスポンス:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1696501234567,
      "date": "2025-10-05",
      "category": "食費",
      "amount": 800,
      "memo": "ランチ"
    }
  ]
}
```

#### 6.2.4 データ同期
```
POST /syncExpenses
```
**リクエストボディ:**
```json
{
  "localData": [...],
  "lastSyncTime": 1696501234567
}
```

### 6.3 同期ロジック
1. アプリ起動時、最終同期時刻をチェック
2. Spreadsheetから最新データを取得
3. localStorageとマージ（IDベースで重複排除）
4. 競合解決: タイムスタンプが新しい方を採用

---

## 7. 開発フェーズ

### Phase 1: 基本機能実装（MVP）
- [ ] 支出記録フォーム
- [ ] localStorage保存機能
- [ ] 支出一覧表示
- [ ] 削除機能
- [ ] カテゴリ別集計（テーブル表示）

### Phase 2: UI/UX改善
- [ ] レスポンシブデザイン対応
- [ ] ダークモード対応
- [ ] アニメーション追加
- [ ] エラーハンドリング強化

### Phase 3: 高度な機能
- [ ] Google Spreadsheet連携
- [ ] グラフ表示（Chart.js使用）
- [ ] フィルタリング機能
- [ ] CSVエクスポート

### Phase 4: 最適化
- [ ] パフォーマンス最適化
- [ ] PWA対応（オフライン動作）
- [ ] 多言語対応

---

## 8. テスト仕様

### 8.1 単体テスト
- データバリデーション関数
- localStorage操作関数
- 集計計算関数

### 8.2 統合テスト
- 支出記録〜一覧表示フロー
- 削除機能の動作確認
- GAS連携の正常性確認

### 8.3 E2Eテスト
- ユーザーシナリオに基づいた操作テスト
- クロスブラウザテスト

---

## 9. デプロイメント

### 9.1 GitHub Pages設定
1. GitHubリポジトリ作成
2. `gh-pages`ブランチ作成
3. Settings > Pages で公開設定
4. カスタムドメイン設定（オプション）

### 9.2 GASデプロイ
1. Google Apps Scriptプロジェクト作成
2. スクリプトエディタでコード記述
3. Webアプリとして公開
4. アクセス権限設定（自分のみ/組織内/全員）

---

## 10. 今後の拡張案

### 10.1 機能拡張
- 予算設定機能（月次予算 vs 実績）
- 定期支出の自動登録
- レシート撮影 → OCR → 自動入力
- 支出予測（機械学習）

### 10.2 データ分析
- 月次レポート自動生成
- 支出トレンド分析
- カテゴリ別推移グラフ

### 10.3 共有機能
- 家族間でのデータ共有
- 共同家計簿モード

---

## 11. 参考資料

### 11.1 技術ドキュメント
- [Web Storage API - MDN](https://developer.mozilla.org/ja/docs/Web/API/Web_Storage_API)
- [Google Apps Script Documentation](https://developers.google.com/apps-script)
- [GitHub Pages Documentation](https://docs.github.com/ja/pages)

### 11.2 デザインリファレンス
- Material Design
- Apple Human Interface Guidelines

---

## 付録A: サンプルコード

### A.1 localStorage操作

```javascript
// 支出データの保存
function saveExpense(expense) {
  const expenses = getExpenses();
  expenses.push(expense);
  localStorage.setItem('expenses', JSON.stringify(expenses));
}

// 支出データの取得
function getExpenses() {
  const data = localStorage.getItem('expenses');
  return data ? JSON.parse(data) : [];
}

// 支出データの削除
function deleteExpense(id) {
  const expenses = getExpenses();
  const filtered = expenses.filter(exp => exp.id !== id);
  localStorage.setItem('expenses', JSON.stringify(filtered));
}
```

### A.2 カテゴリ別集計

```javascript
function aggregateByCategory(expenses) {
  const result = {};
  
  expenses.forEach(exp => {
    if (!result[exp.category]) {
      result[exp.category] = {
        count: 0,
        total: 0
      };
    }
    result[exp.category].count++;
    result[exp.category].total += exp.amount;
  });
  
  return result;
}
```

### A.3 GAS サンプルコード

```javascript
function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('支出記録');
  const data = JSON.parse(e.postData.contents);
  
  sheet.appendRow([
    data.id,
    data.date,
    data.category,
    data.amount,
    data.memo,
    new Date()
  ]);
  
  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    message: '支出を追加しました'
  })).setMimeType(ContentService.MimeType.JSON);
}
```

---

## 改訂履歴

| バージョン | 日付 | 変更内容 | 作成者 |
|------------|------|----------|--------|
| 1.0 | 2025-12-29 | 初版作成 | - |

