/**
 * メインアプリケーションロジック
 */

// DOM要素の取得
const expenseForm = document.getElementById('expense-form');
const dateInput = document.getElementById('date');
const categoryInput = document.getElementById('category');
const amountInput = document.getElementById('amount');
const memoInput = document.getElementById('memo');

const tabButtons = document.querySelectorAll('.tab-button');
const tabPanes = document.querySelectorAll('.tab-pane');

const recentExpensesContainer = document.getElementById('recent-expenses');
const expenseListContainer = document.getElementById('expense-list');
const categorySummaryContainer = document.getElementById('category-summary');
const totalAmountElement = document.getElementById('total-amount');
const periodSelect = document.getElementById('period');

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

/**
 * アプリケーションの初期化
 */
function initializeApp() {
    // 今日の日付をデフォルトに設定
    dateInput.value = getTodayDate();

    // イベントリスナーの設定
    setupEventListeners();

    // 初期データの表示
    renderRecentExpenses();
    renderExpenseList();
    renderCategorySummary();
}

/**
 * イベントリスナーの設定
 */
function setupEventListeners() {
    // フォーム送信
    expenseForm.addEventListener('submit', handleFormSubmit);

    // タブ切り替え
    tabButtons.forEach(button => {
        button.addEventListener('click', () => handleTabChange(button));
    });

    // 期間選択
    periodSelect.addEventListener('change', renderCategorySummary);

    // 同期ボタン
    const syncBtn = document.getElementById('sync-btn');
    const restoreBtn = document.getElementById('restore-btn');

    if (syncBtn) {
        syncBtn.addEventListener('click', async () => {
            await syncData();
        });
    }

    if (restoreBtn) {
        restoreBtn.addEventListener('click', async () => {
            if (confirm('Spreadsheetからデータを復元しますか？\n現在のlocalStorageのデータは上書きされます。')) {
                await restoreFromSpreadsheet();
            }
        });
    }

    // 自動同期開始
    startAutoSync();
}

/**
 * フォーム送信処理
 * @param {Event} e - イベントオブジェクト
 */
function handleFormSubmit(e) {
    e.preventDefault();

    // フォームデータの取得
    const formData = {
        date: dateInput.value,
        category: categoryInput.value,
        amount: Number(amountInput.value),
        memo: memoInput.value.trim()
    };

    // バリデーション
    const validation = validateExpenseData(formData);
    if (!validation.valid) {
        showError(validation.errors.join('\n'));
        return;
    }

    // データ保存
    const success = saveExpense(formData);

    if (success) {
        // フォームをリセット
        expenseForm.reset();
        dateInput.value = getTodayDate();

        // 表示を更新
        renderRecentExpenses();
        renderExpenseList();
        renderCategorySummary();

        // 成功メッセージ
        showSuccessNotification('支出を記録しました！');
    } else {
        showError('保存に失敗しました。もう一度お試しください。');
    }
}

/**
 * タブ切り替え処理
 * @param {HTMLElement} button - クリックされたタブボタン
 */
function handleTabChange(button) {
    const targetTab = button.dataset.tab;

    // 全てのタブボタンとペインから active クラスを削除
    tabButtons.forEach(btn => btn.classList.remove('active'));
    tabPanes.forEach(pane => pane.classList.remove('active'));

    // クリックされたタブを active に
    button.classList.add('active');
    document.getElementById(`${targetTab}-tab`).classList.add('active');

    // タブが切り替わったら表示を更新
    if (targetTab === 'list') {
        renderExpenseList();
    } else if (targetTab === 'summary') {
        renderCategorySummary();
    }
}

/**
 * 最近の支出を表示（最新5件）
 */
function renderRecentExpenses() {
    const expenses = getExpenses().slice(0, 5);

    if (expenses.length === 0) {
        recentExpensesContainer.innerHTML = '<p class="empty-state">まだ支出が記録されていません</p>';
        return;
    }

    const html = expenses.map(exp => `
        <div class="expense-item">
            <div class="expense-info">
                <div class="expense-date">${formatDateDisplay(exp.date)}</div>
                <div class="expense-category">${getCategoryEmoji(exp.category)} ${exp.category}</div>
                ${exp.memo ? `<div class="expense-memo">${escapeHtml(exp.memo)}</div>` : ''}
            </div>
            <div class="expense-amount">${formatAmount(exp.amount)}</div>
        </div>
    `).join('');

    recentExpensesContainer.innerHTML = html;
}

/**
 * 全ての支出一覧を表示
 */
function renderExpenseList() {
    const expenses = getExpenses();

    if (expenses.length === 0) {
        expenseListContainer.innerHTML = '<p class="empty-state">まだ支出が記録されていません</p>';
        return;
    }

    const html = expenses.map(exp => `
        <div class="expense-list-item">
            <div class="expense-date">${formatDateDisplay(exp.date)}</div>
            <div class="expense-info">
                <div class="expense-category">${getCategoryEmoji(exp.category)} ${exp.category}</div>
                ${exp.memo ? `<div class="expense-memo">${escapeHtml(exp.memo)}</div>` : ''}
            </div>
            <div class="expense-amount">${formatAmount(exp.amount)}</div>
            <button class="btn btn-danger delete-btn" data-id="${exp.id}">🗑️ 削除</button>
        </div>
    `).join('');

    expenseListContainer.innerHTML = html;

    // 削除ボタンにイベントリスナーを追加
    const deleteButtons = expenseListContainer.querySelectorAll('.delete-btn');
    deleteButtons.forEach(button => {
        button.addEventListener('click', () => {
            const id = Number(button.dataset.id);
            handleDelete(id);
        });
    });
}

/**
 * カテゴリ別集計を表示
 */
function renderCategorySummary() {
    const period = periodSelect.value;
    const allExpenses = getExpenses();
    const filteredExpenses = filterByPeriod(allExpenses, period);

    if (filteredExpenses.length === 0) {
        categorySummaryContainer.innerHTML = '<p class="empty-state">この期間に支出が記録されていません</p>';
        totalAmountElement.textContent = '¥0';
        return;
    }

    const { categories, total } = aggregateByCategory(filteredExpenses);

    // 合計金額を表示
    totalAmountElement.textContent = formatAmount(total);

    // カテゴリ別集計テーブルを作成
    const sortedCategories = Object.entries(categories)
        .sort((a, b) => b[1].total - a[1].total);

    const tableHtml = `
        <table class="summary-table">
            <thead>
                <tr>
                    <th>カテゴリ</th>
                    <th>件数</th>
                    <th>金額</th>
                    <th>割合</th>
                </tr>
            </thead>
            <tbody>
                ${sortedCategories.map(([category, data]) => `
                    <tr>
                        <td>${getCategoryEmoji(category)} ${category}</td>
                        <td>${data.count}件</td>
                        <td>${formatAmount(data.total)}</td>
                        <td>${data.percentage}%</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    categorySummaryContainer.innerHTML = tableHtml;
}

/**
 * 削除処理
 * @param {number} id - 削除する支出のID
 */
function handleDelete(id) {
    const expenses = getExpenses();
    const expense = expenses.find(exp => exp.id === id);

    if (!expense) {
        showError('削除対象のデータが見つかりません');
        return;
    }

    // 確認ダイアログ
    const message = `この支出を削除しますか？\n\n${formatDateDisplay(expense.date)}\n${expense.category}: ${formatAmount(expense.amount)}\n\nこの操作は取り消せません。`;

    if (confirm(message)) {
        const success = deleteExpense(id);

        if (success) {
            // 表示を更新
            renderRecentExpenses();
            renderExpenseList();
            renderCategorySummary();

            showSuccessNotification('支出を削除しました');
        } else {
            showError('削除に失敗しました');
        }
    }
}

/**
 * HTMLエスケープ（XSS対策）
 * @param {string} text - エスケープするテキスト
 * @returns {string} エスケープされたテキスト
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 成功通知を表示
 * @param {string} message - 通知メッセージ
 */
function showSuccessNotification(message) {
    // 簡易的な通知（後でトースト通知に置き換え可能）
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #7a9b76 0%, #6b7f6a 100%);
        color: #fafaf8;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = `✅ ${message}`;

    document.body.appendChild(notification);

    // 3秒後に削除
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// アニメーション用のCSSを追加
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
