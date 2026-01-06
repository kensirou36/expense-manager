/**
 * localStorage操作を管理するモジュール
 */

const STORAGE_KEY = 'expenses';

/**
 * 全ての支出データを取得
 * @returns {Array} 支出データの配列
 */
function getExpenses() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('データの取得に失敗しました:', error);
        return [];
    }
}

/**
 * 支出データを保存
 * @param {Object} expense - 支出データ
 * @returns {boolean} 保存成功の可否
 */
function saveExpense(expense) {
    try {
        const expenses = getExpenses();
        
        // 一意なIDを生成（タイムスタンプ）
        expense.id = Date.now();
        
        // 配列の先頭に追加（新しい順）
        expenses.unshift(expense);
        
        // localStorageに保存
        localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
        
        return true;
    } catch (error) {
        console.error('データの保存に失敗しました:', error);
        return false;
    }
}

/**
 * 支出データを削除
 * @param {number} id - 削除する支出のID
 * @returns {boolean} 削除成功の可否
 */
function deleteExpense(id) {
    try {
        const expenses = getExpenses();
        const filtered = expenses.filter(exp => exp.id !== id);
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
        
        return true;
    } catch (error) {
        console.error('データの削除に失敗しました:', error);
        return false;
    }
}

/**
 * 全ての支出データを削除（デバッグ用）
 * @returns {boolean} 削除成功の可否
 */
function clearAllExpenses() {
    try {
        localStorage.removeItem(STORAGE_KEY);
        return true;
    } catch (error) {
        console.error('データのクリアに失敗しました:', error);
        return false;
    }
}

/**
 * localStorageの使用状況を取得（デバッグ用）
 * @returns {Object} 使用状況の情報
 */
function getStorageInfo() {
    const data = localStorage.getItem(STORAGE_KEY);
    const size = data ? new Blob([data]).size : 0;
    const count = getExpenses().length;
    
    return {
        count: count,
        size: size,
        sizeKB: (size / 1024).toFixed(2),
        sizeMB: (size / 1024 / 1024).toFixed(2)
    };
}
