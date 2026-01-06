/**
 * ユーティリティ関数集
 */

/**
 * 日付をYYYY-MM-DD形式にフォーマット
 * @param {Date} date - 日付オブジェクト
 * @returns {string} フォーマットされた日付文字列
 */
function formatDate(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 日付を表示用にフォーマット（YYYY年MM月DD日）
 * @param {string} dateStr - YYYY-MM-DD形式の日付文字列
 * @returns {string} 表示用の日付文字列
 */
function formatDateDisplay(dateStr) {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}年${month}月${day}日`;
}

/**
 * 金額をカンマ区切りでフォーマット
 * @param {number} amount - 金額
 * @returns {string} フォーマットされた金額文字列
 */
function formatAmount(amount) {
    return `¥${amount.toLocaleString('ja-JP')}`;
}

/**
 * カテゴリに対応する絵文字を取得
 * @param {string} category - カテゴリ名
 * @returns {string} 絵文字
 */
function getCategoryEmoji(category) {
    const emojiMap = {
        '食費': '🍔',
        '交通費': '🚃',
        '娯楽費': '🎮',
        '光熱費': '💡',
        '通信費': '📱',
        '医療費': '🏥',
        '日用品': '🧴',
        '衣服・美容': '👔',
        '教育・書籍': '📚',
        'その他': '📦'
    };
    return emojiMap[category] || '📦';
}

/**
 * 今日の日付を取得（YYYY-MM-DD形式）
 * @returns {string} 今日の日付
 */
function getTodayDate() {
    return formatDate(new Date());
}

/**
 * 期間に基づいて支出データをフィルタリング
 * @param {Array} expenses - 支出データの配列
 * @param {string} period - 期間（current-month, last-month, etc.）
 * @returns {Array} フィルタリングされた支出データ
 */
function filterByPeriod(expenses, period) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    switch (period) {
        case 'current-month':
            return expenses.filter(exp => {
                const expDate = new Date(exp.date);
                return expDate.getFullYear() === currentYear &&
                    expDate.getMonth() === currentMonth;
            });

        case 'last-month':
            const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
            const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
            return expenses.filter(exp => {
                const expDate = new Date(exp.date);
                return expDate.getFullYear() === lastMonthYear &&
                    expDate.getMonth() === lastMonth;
            });

        case 'last-3-months':
            const threeMonthsAgo = new Date(now);
            threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
            return expenses.filter(exp => new Date(exp.date) >= threeMonthsAgo);

        case 'last-6-months':
            const sixMonthsAgo = new Date(now);
            sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
            return expenses.filter(exp => new Date(exp.date) >= sixMonthsAgo);

        case 'all':
        default:
            return expenses;
    }
}

/**
 * カテゴリ別に支出を集計
 * @param {Array} expenses - 支出データの配列
 * @returns {Object} カテゴリ別の集計結果
 */
function aggregateByCategory(expenses) {
    const result = {};
    let total = 0;

    expenses.forEach(exp => {
        if (!result[exp.category]) {
            result[exp.category] = {
                count: 0,
                total: 0
            };
        }
        result[exp.category].count++;
        result[exp.category].total += exp.amount;
        total += exp.amount;
    });

    // パーセンテージを計算
    Object.keys(result).forEach(category => {
        result[category].percentage = total > 0
            ? ((result[category].total / total) * 100).toFixed(1)
            : 0;
    });

    return { categories: result, total: total };
}

/**
 * 入力値のバリデーション
 * @param {Object} data - バリデーション対象のデータ
 * @returns {Object} バリデーション結果 { valid: boolean, errors: Array }
 */
function validateExpenseData(data) {
    const errors = [];

    // 日付チェック
    if (!data.date) {
        errors.push('日付を入力してください');
    } else {
        const inputDate = new Date(data.date);
        const today = new Date();
        today.setHours(23, 59, 59, 999);

        if (inputDate > today) {
            errors.push('未来の日付は入力できません');
        }
    }

    // カテゴリチェック
    if (!data.category) {
        errors.push('カテゴリを選択してください');
    }

    // 金額チェック
    if (!data.amount) {
        errors.push('金額を入力してください');
    } else {
        const amount = Number(data.amount);
        if (isNaN(amount) || amount < 0) {
            errors.push('金額は0円以上の数値を入力してください');
        } else if (amount > 9999999) {
            errors.push('金額は9,999,999円以下で入力してください');
        }
    }

    // メモチェック（任意）
    if (data.memo && data.memo.length > 200) {
        errors.push('メモは200文字以内で入力してください');
    }

    return {
        valid: errors.length === 0,
        errors: errors
    };
}

/**
 * エラーメッセージを表示
 * @param {string} message - エラーメッセージ
 */
function showError(message) {
    alert(`❌ エラー\n\n${message}`);
}

/**
 * 成功メッセージを表示
 * @param {string} message - 成功メッセージ
 */
function showSuccess(message) {
    // 簡易的な成功通知（後でトースト通知に置き換え可能）
    console.log(`✅ ${message}`);
}
