/**
 * Google Apps Script 設定ファイル
 */

// Google Apps Script Web App URL
// デプロイ後にここにURLを設定してください
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwzYZtD9x0W5WWo6x6YriFhGhpq2JcPSpY0xaqG8V8kq-fh2oerC7FROSBtWI5GQ3r9/exec';

// 同期設定
const SYNC_CONFIG = {
    autoSync: true,           // 自動同期を有効化
    syncInterval: 300000,     // 5分ごと（ミリ秒）
    enableSync: true         // 初期状態では無効（URLを設定後に有効化）
};

// 同期が有効かチェック
function isSyncEnabled() {
    return SYNC_CONFIG.enableSync && GAS_WEB_APP_URL !== 'YOUR_DEPLOYED_URL_HERE';
}
