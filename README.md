# 💰 支出管理アプリ

シンプルで使いやすい支出管理Webアプリケーション

## 🌐 デモ

**公開URL**: https://[ユーザー名].github.io/expense-manager/

## ✨ 機能

- 📝 **支出記録**: 日付、カテゴリ、金額、メモを入力して記録
- 📋 **一覧表示**: 記録した支出を一覧で確認
- 🗑️ **削除機能**: 不要な支出データを削除
- 📊 **カテゴリ別集計**: 期間を指定してカテゴリ別に集計
- 💾 **データ永続化**: ブラウザのlocalStorageに自動保存

## 🎨 デザイン

- 落ち着いたアースカラー（オリーブグリーン、ウォームグレー）
- レスポンシブデザイン対応（PC、タブレット、スマホ）
- モダンなUI/UX

## 🛠️ 技術スタック

- **HTML5**: セマンティックマークアップ
- **CSS3**: カスタムプロパティ、グリッド、フレックスボックス
- **JavaScript (ES6+)**: モジュール分割、localStorage API
- **ホスティング**: GitHub Pages

## 📂 ファイル構成

```
expense-manager/
├── index.html          # メインHTML
├── css/
│   └── style.css      # スタイルシート
├── js/
│   ├── app.js         # メインロジック
│   ├── storage.js     # localStorage操作
│   └── utils.js       # ユーティリティ関数
├── specification.md   # 仕様書
└── README.md          # このファイル
```

## 🚀 使い方

### ローカルで実行

1. リポジトリをクローン
```bash
git clone https://github.com/[ユーザー名]/expense-manager.git
```

2. `index.html` をブラウザで開く

### Google Spreadsheet連携（オプション）

データをGoogle Spreadsheetにバックアップし、複数デバイス間で同期できます。

**設定手順**:
1. `GAS_SETUP_GUIDE.md` を参照
2. Google Spreadsheetを作成
3. Apps Scriptをデプロイ
4. `js/config.js` にURLを設定

**機能**:
- 自動バックアップ（5分ごと）
- 手動同期・復元
- 複数デバイス間でデータ共有

### GitHub Pagesで公開

1. GitHubリポジトリの Settings → Pages
2. Source を `main` ブランチの `/ (root)` に設定
3. 数分待つと公開URL が発行される

## 📱 対応ブラウザ

- Chrome（最新版）
- Firefox（最新版）
- Safari（最新版）
- Edge（最新版）

## 📝 ライセンス

MIT License

## 👤 作成者

2025年12月作成
