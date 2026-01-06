// スプレッドシートとシートを取得
function getSheet() {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    return ss.getSheetByName('支出記録');
}

// 全データ取得（GET リクエスト）
function doGet(e) {
    try {
        const sheet = getSheet();
        const data = sheet.getDataRange().getValues();

        // ヘッダー行を除く
        const expenses = data.slice(1).map(row => ({
            id: row[0],
            date: Utilities.formatDate(new Date(row[1]), 'Asia/Tokyo', 'yyyy-MM-dd'),
            category: row[2],
            amount: row[3],
            memo: row[4] || ''
        }));

        return ContentService
            .createTextOutput(JSON.stringify({ success: true, data: expenses }))
            .setMimeType(ContentService.MimeType.JSON);
    } catch (error) {
        return ContentService
            .createTextOutput(JSON.stringify({ success: false, message: error.toString() }))
            .setMimeType(ContentService.MimeType.JSON);
    }
}

// データ追加・削除・同期（POST リクエスト）
function doPost(e) {
    try {
        const params = JSON.parse(e.postData.contents);
        const action = params.action;

        if (action === 'add') {
            return addExpense(params.data);
        } else if (action === 'delete') {
            return deleteExpense(params.id);
        } else if (action === 'sync') {
            return syncExpenses(params.data);
        }

        return createResponse(false, 'Unknown action');
    } catch (error) {
        return createResponse(false, error.toString());
    }
}

// 支出追加
function addExpense(data) {
    const sheet = getSheet();
    sheet.appendRow([
        data.id,
        new Date(data.date),
        data.category,
        data.amount,
        data.memo || '',
        new Date()
    ]);

    return createResponse(true, '支出を追加しました');
}

// 支出削除
function deleteExpense(id) {
    const sheet = getSheet();
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
        if (data[i][0] == id) {
            sheet.deleteRow(i + 1);
            return createResponse(true, '支出を削除しました');
        }
    }

    return createResponse(false, '削除対象が見つかりません');
}

// データ同期（全データを上書き）
function syncExpenses(localData) {
    const sheet = getSheet();

    // 既存データを全削除（ヘッダー以外）
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
        sheet.deleteRows(2, lastRow - 1);
    }

    // localDataを全て追加
    localData.forEach(expense => {
        sheet.appendRow([
            expense.id,
            new Date(expense.date),
            expense.category,
            expense.amount,
            expense.memo || '',
            new Date()
        ]);
    });

    return createResponse(true, 'データを同期しました（' + localData.length + '件）');
}

// レスポンス作成
function createResponse(success, message) {
    return ContentService
        .createTextOutput(JSON.stringify({ success, message }))
        .setMimeType(ContentService.MimeType.JSON);
}
