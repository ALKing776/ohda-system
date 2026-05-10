let rowCounter = 1;

/* =========================
   الانتقال بين الصفحات
========================= */

function goToLogin() {

    document.getElementById('intro-page').style.display = 'none';

    document.getElementById('login-page').style.display = 'flex';
}

function backToIntro() {

    document.getElementById('login-page').style.display = 'none';

    document.getElementById('intro-page').style.display = 'flex';
}

/* =========================
   تسجيل الدخول
========================= */

function login() {

    let user =
        document.getElementById('username').value.trim();

    let pass =
        document.getElementById('password').value.trim();

    if (user === 'admin' && pass === '1234') {

        document.getElementById('login-page').style.display = 'none';

        document.getElementById('main-system').style.display = 'block';

        loadFromLocal();

    } else {

        alert('اليوزر أو الباسوورد غلط');
    }
}

function logout() {

    autoSave();

    document.getElementById('main-system').style.display = 'none';

    document.getElementById('intro-page').style.display = 'flex';

    document.getElementById('username').value = '';

    document.getElementById('password').value = '';
}

/* =========================
   إضافة صف جديد
========================= */

function addRow(data = null) {

    let tbody =
        document.getElementById('expenseBody');

    let row =
        document.createElement('tr');

    row.innerHTML = `

    <td>${rowCounter}</td>

    <td>
        <input type="text"
            placeholder="البيان"
            value="${data ? data.bayan : ''}"
            oninput="autoSave()">
    </td>

    <td>
        <input type="number"
            step="0.01"
            placeholder="0.00"
            value="${data ? data.before : ''}"
            oninput="calcRow(this)">
    </td>

    <td class="vat">
        0.00
    </td>

    <td class="total">
        0.00
    </td>

    <td>
        <input type="text"
            placeholder="ملاحظات"
            value="${data ? data.notes : ''}"
            oninput="autoSave()">
    </td>

    <td class="no-print">

        <button class="btn btn-red btn-small"
            onclick="deleteRow(this)">

            حذف

        </button>

    </td>
    `;

    tbody.appendChild(row);

    if (data) {

        calcRow(
            row.querySelector('input[type="number"]')
        );
    }

    rowCounter++;

    autoSave();
}

/* =========================
   حذف صف
========================= */

function deleteRow(btn) {

    btn.closest('tr').remove();

    updateRowNumbers();

    calcTotals();

    autoSave();
}

/* =========================
   تحديث أرقام الصفوف
========================= */

function updateRowNumbers() {

    let rows =
        document.querySelectorAll('#expenseBody tr');

    rows.forEach((row, i) => {

        row.cells[0].textContent = i + 1;
    });

    rowCounter = rows.length + 1;
}

/* =========================
   حساب الصف
========================= */

function calcRow(input) {

    let row =
        input.closest('tr');

    let before =
        parseFloat(input.value) || 0;

    let vat =
        before * 0.15;

    let after =
        before + vat;

    row.querySelector('.vat').textContent =
        vat.toFixed(2);

    row.querySelector('.total').textContent =
        after.toFixed(2);

    calcTotals();

    autoSave();
}

/* =========================
   حساب الإجماليات
========================= */

function calcTotals() {

    let rows =
        document.querySelectorAll('#expenseBody tr');

    let totalBefore = 0;

    let totalVAT = 0;

    let totalAfter = 0;

    rows.forEach(row => {

        let before =
            parseFloat(
                row.cells[2]
                    .querySelector('input')
                    .value
            ) || 0;

        totalBefore += before;

        totalVAT += before * 0.15;

        totalAfter += before * 1.15;
    });

    document.getElementById('totalBefore').textContent =
        totalBefore.toFixed(2);

    document.getElementById('totalVAT').textContent =
        totalVAT.toFixed(2);

    document.getElementById('totalAfter').textContent =
        totalAfter.toFixed(2);

    let received =
        parseFloat(
            document.getElementById('receivedAmount').value
        ) || 0;

    document.getElementById('receivedTotal').textContent =
        received.toFixed(2);

    document.getElementById('remaining').textContent =
        (received - totalAfter).toFixed(2);
}

/* =========================
   الحفظ التلقائي
========================= */

function autoSave() {

    let data = {

        empName:
            document.getElementById('empName').value,

        closeDate:
            document.getElementById('closeDate').value,

        ohdaNum:
            document.getElementById('ohdaNum').value,

        receivedAmount:
            document.getElementById('receivedAmount').value,

        expenses: []
    };

    document.querySelectorAll('#expenseBody tr')
        .forEach(row => {

            let inputs =
                row.querySelectorAll('input');

            data.expenses.push({

                bayan: inputs[0].value,

                before: inputs[1].value,

                notes: inputs[2].value
            });
        });

    localStorage.setItem(
        'ohdaData',
        JSON.stringify(data)
    );
}

/* =========================
   تحميل البيانات
========================= */

function loadFromLocal() {

    let saved =
        localStorage.getItem('ohdaData');

    if (saved) {

        let data =
            JSON.parse(saved);

        document.getElementById('empName').value =
            data.empName || '';

        document.getElementById('closeDate').value =
            data.closeDate ||
            new Date().toISOString().split('T')[0];

        document.getElementById('ohdaNum').value =
            data.ohdaNum || '';

        document.getElementById('receivedAmount').value =
            data.receivedAmount || '';

        document.getElementById('expenseBody').innerHTML = '';

        rowCounter = 1;

        if (data.expenses &&
            data.expenses.length > 0) {

            data.expenses.forEach(exp => addRow(exp));

        } else {

            addRow();
        }

    } else {

        document.getElementById('closeDate').value =
            new Date().toISOString().split('T')[0];

        addRow();
    }

    calcTotals();
}

/* =========================
   حفظ نسخة احتياطية
========================= */

function saveBackup() {

    let data = {

        empName:
            document.getElementById('empName').value,

        closeDate:
            document.getElementById('closeDate').value,

        ohdaNum:
            document.getElementById('ohdaNum').value,

        receivedAmount:
            document.getElementById('receivedAmount').value,

        expenses: []
    };

    document.querySelectorAll('#expenseBody tr')
        .forEach(row => {

            let inputs =
                row.querySelectorAll('input');

            data.expenses.push({

                bayan: inputs[0].value,

                before: inputs[1].value,

                notes: inputs[2].value
            });
        });

    let blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: 'application/json' }
    );

    let url =
        URL.createObjectURL(blob);

    let a =
        document.createElement('a');

    a.href = url;

    a.download =
        `نسخة-احتياطية-عهدة-${
        document.getElementById('empName').value || 'موظف'
        }-${
        new Date().toISOString().split('T')[0]
        }.json`;

    a.click();

    alert('تم حفظ النسخة الاحتياطية ✓');
}

/* =========================
   استرجاع نسخة
========================= */

function loadBackup(event) {

    let file =
        event.target.files[0];

    if (!file) return;

    let reader =
        new FileReader();

    reader.onload = function (e) {

        try {

            let data =
                JSON.parse(e.target.result);

            document.getElementById('empName').value =
                data.empName || '';

            document.getElementById('closeDate').value =
                data.closeDate || '';

            document.getElementById('ohdaNum').value =
                data.ohdaNum || '';

            document.getElementById('receivedAmount').value =
                data.receivedAmount || '';

            document.getElementById('expenseBody').innerHTML = '';

            rowCounter = 1;

            data.expenses.forEach(exp => addRow(exp));

            calcTotals();

            autoSave();

            alert('تم استرجاع النسخة بنجاح ✓');

        } catch (err) {

            alert('الملف غير صالح');
        }
    };

    reader.readAsText(file);
}

/* =========================
   مسح البيانات
========================= */

function clearAll() {

    if (
        confirm('متأكد تبي تمسح كل البيانات؟ لا يمكن التراجع')
    ) {

        localStorage.removeItem('ohdaData');

        document.getElementById('expenseBody').innerHTML = '';

        document.getElementById('empName').value = '';

        document.getElementById('ohdaNum').value = '';

        document.getElementById('receivedAmount').value = '';

        rowCounter = 1;

        addRow();

        calcTotals();
    }
}

/* =========================
   تصدير PDF
========================= */

function exportPDF() {

    const { jsPDF } = window.jspdf;

    html2canvas(
        document.getElementById('printArea')
    ).then(canvas => {

        const imgData =
            canvas.toDataURL('image/png');

        const pdf =
            new jsPDF('p', 'mm', 'a4');

        const imgWidth = 190;

        const imgHeight =
            canvas.height * imgWidth / canvas.width;

        pdf.addImage(
            imgData,
            'PNG',
            10,
            10,
            imgWidth,
            imgHeight
        );

        pdf.save(
            `اقفال-عهدة-${
            document.getElementById('empName').value || 'موظف'
            }.pdf`
        );
    });
}

/* =========================
   تصدير Excel
========================= */

function exportExcel() {

    let data = [];

    let rows =
        document.querySelectorAll('#expenseBody tr');

    rows.forEach((row, i) => {

        let inputs =
            row.querySelectorAll('input');

        let before =
            parseFloat(inputs[1].value) || 0;

        data.push({

            'م': i + 1,

            'البيان': inputs[0].value,

            'قبل الضريبة': before,

            'VAT 15%': before * 0.15,

            'شامل الضريبة': before * 1.15,

            'ملاحظات': inputs[2].value
        });
    });

    let ws =
        XLSX.utils.json_to_sheet(data);

    let wb =
        XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        wb,
        ws,
        'إقفال العهدة'
    );

    let headerData = [{

        'الموظف':
            document.getElementById('empName').value,

        'تاريخ الإقفال':
            document.getElementById('closeDate').value,

        'رقم العهدة':
            document.getElementById('ohdaNum').value,

        'المبلغ المستلم':
            document.getElementById('receivedAmount').value,

        'إجمالي المصروف':
            document.getElementById('totalAfter').textContent,

        'المتبقي':
            document.getElementById('remaining').textContent
    }];

    let ws2 =
        XLSX.utils.json_to_sheet(headerData);

    XLSX.utils.book_append_sheet(
        wb,
        ws2,
        'البيانات'
    );

    XLSX.writeFile(
        wb,
        `اقفال-عهدة-${
        document.getElementById('empName').value || 'موظف'
        }.xlsx`
    );
}

/* =========================
   Enter Login
========================= */

document.getElementById('password')
    .addEventListener('keypress', function (e) {

        if (e.key === 'Enter') {

            login();
        }
    });