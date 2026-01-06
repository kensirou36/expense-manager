/**
 * Google Spreadsheetとの同期モジュール
 */

/**
 * Spreadsheetからデータ取得
 * @returns {Array|null} 支出データの配列、失敗時はnull
 */
async function fetchFromSpreadsheet() {
    if (!isSyncEnabled()) {
        console.log('同期が無効です');
        return null;
    }

    try {
        showSyncStatus('取得中...');
        const response = await fetch(GAS_WEB_APP_URL);
        const result = await response.json();

        if (result.success) {
            showSyncStatus('取得完了', 'success');
            return result.data;
        } else {
            throw new Error('データ取得に失敗しました');
        }
    } catch (error) {
        console.error('Spreadsheet取得エラー:', error);
        showSyncStatus('取得失敗', 'error');
        return null;
    }
}

/**
 * Spreadsheetにデータ送信
 * @param {string} action - アクション（add, delete, sync）
 * @param {Object|number} data - 送信データまたはID
 * @returns {Object} レスポンス
 */
async function sendToSpreadsheet(action, data) {
    if (!isSyncEnabled()) {
        console.log('同期が無効です');
        return { success: false, message: '同期が無効です' };
    }

    try {
        showSyncStatus('送信中...');
        const payload = action === 'delete'
            ? { action, id: data }
            : { action, data };

        const response = await fetch(GAS_WEB_APP_URL, {
            method: 'POST',
            mode: 'cors',
            redirect: 'follow',
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (result.success) {
            showSyncStatus('送信完了', 'success');
        } else {
            showSyncStatus('送信失敗', 'error');
        }

        return result;
    } catch (error) {
        console.error('Spreadsheet送信エラー:', error);
        showSyncStatus('送信失敗', 'error');
        return { success: false, message: error.toString() };
    }
}

/**
 * データ同期（localStorageからSpreadsheetへ）
 */
async function syncData() {
    if (!isSyncEnabled()) {
        showError('同期機能が無効です。config.jsでGAS URLを設定してください。');
        return;
    }

    const localExpenses = getExpenses();
    const result = await sendToSpreadsheet('sync', localExpenses);

    if (result.success) {
        showSuccessNotification('データを同期しました（' + localExpenses.length + '件）');
    } else {
        showError('同期に失敗しました: ' + result.message);
    }
}

/**
 * Spreadsheetから復元
 */
async function restoreFromSpreadsheet() {
    if (!isSyncEnabled()) {
        showError('同期機能が無効です。config.jsでGAS URLを設定してください。');
        return;
    }

    const spreadsheetData = await fetchFromSpreadsheet();

    if (spreadsheetData) {
        localStorage.setItem('expenses', JSON.stringify(spreadsheetData));
        renderRecentExpenses();
        renderExpenseList();
        renderCategorySummary();
        showSuccessNotification('データを復元しました（' + spreadsheetData.length + '件）');
    } else {
        showError('データの復元に失敗しました');
    }
}

/**
 * 支出追加時にSpreadsheetにも追加
 * @param {Object} expense - 支出データ
 */
async function addExpenseToSpreadsheet(expense) {
    if (!isSyncEnabled()) {
        return;
    }

    await sendToSpreadsheet('add', expense);
}

/**
 * 支出削除時にSpreadsheetからも削除
 * @param {number} id - 削除する支出のID
 */
async function deleteExpenseFromSpreadsheet(id) {
    if (!isSyncEnabled()) {
        return;
    }

    await sendToSpreadsheet('delete', id);
}

/**
 * 自動同期開始
 */
function startAutoSync() {
    if (SYNC_CONFIG.autoSync && isSyncEnabled()) {
        console.log('自動同期を開始しました（' + (SYNC_CONFIG.syncInterval / 1000) + '秒ごと）');
        setInterval(syncData, SYNC_CONFIG.syncInterval);
    }
}

/**
 * 同期ステータス表示
 * @param {string} message - ステータスメッセージ
 * @param {string} type - タイプ（success, error）
 */
function showSyncStatus(message, type = 'info') {
    const statusElement = document.getElementById('sync-status');
    if (statusElement) {
        statusElement.textContent = message;
        statusElement.className = 'sync-status sync-status-' + type;

        // 3秒後に非表示
        if (type !== 'info') {
            setTimeout(() => {
                statusElement.textContent = '';
                statusElement.className = 'sync-status';
            }, 3000);
        }
    }
}
