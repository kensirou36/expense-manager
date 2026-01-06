# CORS問題の解決方法

## 問題

Google Apps Scriptへのリクエストが**CORSエラー**でブロックされています。

```
Access-Control-Allow-Origin header is not present on the requested resource
```

## 解決策

Google Apps Scriptの`Code.gs`に`doOptions`関数を追加してください。

### 追加するコード

既存の`GASCode.js`の**最後**に以下を追加：

```javascript
// CORS対応のためのdoOptions関数
function doOptions(e) {
  return ContentService
    .createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeaders({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400'
    });
}
```

### 設定手順

1. **Google Apps Scriptエディタを開く**
   - Spreadsheetで「拡張機能」→「Apps Script」

2. **コードを追加**
   - 既存のコードの最後に上記の`doOptions`関数を追加
   - 「💾 保存」をクリック

3. **再デプロイ**
   - 「デプロイ」→「デプロイを管理」をクリック
   - 該当デプロイの「✏️ 編集」アイコンをクリック
   - 「バージョン」を「新バージョン」に変更
   - 「デプロイ」をクリック

4. **ブラウザで確認**
   - http://localhost:8080 を開く
   - 「🔄 同期」ボタンをクリック
   - 成功通知が表示されることを確認

## なぜこれが必要か

- ブラウザは異なるオリジン間のリクエストを制限します
- Google Apps Scriptは異なるドメインなのでCORSヘッダーが必要
- `doOptions`関数がプリフライトリクエストに応答します

## 確認方法

同期ボタンをクリックして：
- ✅ 「データを同期しました（X件）」と表示される → 成功
- ❌ エラーメッセージが表示される → まだ問題あり

---

**注意**: ローカルサーバー（http://localhost:8080）でアプリを開いてください。`file://`では動作しません。
