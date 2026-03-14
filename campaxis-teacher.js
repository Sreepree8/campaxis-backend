/* =========================================================
   PATTERN FOCUS STRESS BUSTER (no backend needed)
========================================================= */

/* =========================================================
   TEACHER: BULK ATTENDANCE
========================================================= */
async function loadBulkAttendance() {
    const dept = bulkAttDept.value, sem = bulkAttSem.value, batch = bulkAttBatch.value;
    if (!dept || !sem || !batch) return alert('Select department, semester and batch');
    const box = document.getElementById('bulkAttendanceTable');
    try {
        const res = await apiGetStudentsByClass(dept, sem, batch);
        box.innerHTML = '';
        if (!res.data.length) { box.innerHTML = '<p>No students found</p>'; return; }
        let html = '<table class="data-table"><tr><th>Reg No</th><th>Name</th><th>Present</th></tr>';
        res.data.forEach(s => {
            html += `<tr><td>${s.regNo}</td><td>${s.academic.name}</td><td><input type="checkbox" checked data-reg="${s.regNo}"></td></tr>`;
        });
        box.innerHTML = html + '</table>';
    } catch (e) { alert('❌ ' + e.message); }
}

async function saveBulkAttendance() {
    const dept = bulkAttDept.value, sem = bulkAttSem.value, batch = bulkAttBatch.value;
    const subject = bulkAttSubject.value.trim(), date = bulkAttDate.value, period = bulkAttPeriod.value.trim();
    if (!dept || !sem || !batch || !subject || !date || !period) return alert('❌ Fill all details');
    const checks = document.querySelectorAll('#bulkAttendanceTable input[type=checkbox]');
    if (!checks.length) return alert('No students loaded');
    const records = [];
    checks.forEach(cb => records.push({ regNo: cb.dataset.reg, department: dept, semester: sem, batch, subject, date, period, status: cb.checked ? 'Present' : 'Absent' }));
    try { await apiBulkAttendance(records); alert('✅ Bulk attendance saved'); } catch (e) { alert('❌ ' + e.message); }
}

async function loadEditableAttendance() {
    const dept = editAttDept.value, sem = editAttSem.value, batch = editAttBatch.value;
    const date = editAttDate.value, period = editAttPeriod.value;
    if (!dept || !sem || !batch || !date || !period) return alert('Select all filters');
    const box = document.getElementById('editAttendanceTable');
    try {
        const res = await apiGetAttendance({ dept, sem, batch, date, period });
        editableAttendanceCache = res.data;
        box.innerHTML = '';
        if (!res.data.length) { box.innerHTML = '<p>No records found</p>'; return; }
        let html = '<table class="data-table"><tr><th>Reg No</th><th>Status</th></tr>';
        res.data.forEach((a, i) => {
            html += `<tr><td>${a.regNo}</td><td><select data-index="${i}" data-id="${a._id}">
        <option ${a.status === 'Present' ? 'selected' : ''}>Present</option>
        <option ${a.status === 'Absent' ? 'selected' : ''}>Absent</option>
      </select></td></tr>`;
        });
        box.innerHTML = html + '</table>';
    } catch (e) { alert('❌ ' + e.message); }
}

async function saveEditedAttendance() {
    const selects = document.querySelectorAll('#editAttendanceTable select');
    if (!selects.length) return alert('No records loaded');
    try {
        await Promise.all([...selects].map(sel => apiUpdateAttendance(sel.dataset.id, sel.value)));
        alert('✅ Attendance updated');
    } catch (e) { alert('❌ ' + e.message); }
}

async function deleteFilteredAttendance() {
    if (!confirm('Delete ALL loaded attendance records?')) return;
    const ids = editableAttendanceCache.map(a => a._id);
    try {
        await apiDeleteBulkAttendance(ids);
        editableAttendanceCache = [];
        document.getElementById('editAttendanceTable').innerHTML = '';
        alert('🗑 Attendance deleted');
    } catch (e) { alert('❌ ' + e.message); }
}

async function addAttendance() {
    const regNo = attRegNo.value.trim(), department = fAttDept.value, semester = fAttSem.value;
    const batch = fAttBatch.value, subject = attSubject.value.trim(), date = attDate.value;
    const period = attPeriod.value.trim(), status = attStatus.value;
    if (!regNo || !department || !semester || !batch || !subject || !date || !period) return alert('❌ Fill all fields');
    try { await apiAddAttendance({ regNo, department, semester, batch, subject, date, period, status }); alert('✅ Attendance added'); } catch (e) { alert('❌ ' + e.message); }
}

async function showFilteredAttendance() {
    const params = {};
    if (fAttDate.value) params.date = fAttDate.value;
    if (fAttPeriod.value) params.period = fAttPeriod.value;
    try { const res = await apiGetAttendance(params); renderAttendance(res.data, document.getElementById('attendanceView')); } catch (e) { alert('❌ ' + e.message); }
}

async function viewTodayAttendance() {
    const today = new Date().toISOString().slice(0, 10);
    try { const res = await apiGetAttendance({ date: today }); renderAttendance(res.data, document.getElementById('attendanceCategoryView')); } catch (e) { alert('❌ ' + e.message); }
}

async function viewWholeClassAttendance() {
    try { const res = await apiGetAttendance({}); renderAttendance(res.data, document.getElementById('attendanceCategoryView')); } catch (e) { alert('❌ ' + e.message); }
}

async function viewPeriodAttendance() {
    if (!fAttPeriod.value) return alert('Enter period');
    try { const res = await apiGetAttendance({ date: fAttDate.value, period: fAttPeriod.value }); renderAttendance(res.data, document.getElementById('attendanceCategoryView')); } catch (e) { alert('❌ ' + e.message); }
}

function renderAttendance(data, box) {
    box.innerHTML = '';
    if (!data.length) { box.innerText = 'No attendance records'; return; }
    data.forEach(a => {
        box.innerHTML += `<div class="data-row">${a.regNo} | ${a.subject} | ${a.date} | ${a.period} | ${a.status} <button onclick="deleteAttendanceRecord('${a._id}', this)">❌</button></div>`;
    });
}

async function deleteAttendanceRecord(id, btn) {
    try { await apiDeleteAttendance(id); btn.closest('.data-row').remove(); } catch (e) { alert('❌ ' + e.message); }
}

async function exportAttendanceXLSX() {
    try {
        const res = await apiGetAttendance({});
        if (!res.data.length) return alert('No data');
        const rows = [['Reg No', 'Subject', 'Date', 'Period', 'Status'],
        ...res.data.map(a => [a.regNo, a.subject, a.date, a.period, a.status])];
        const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
        XLSX.writeFile(wb, 'attendance.xlsx');
    } catch (e) { alert('❌ ' + e.message); }
}

async function exportBulkAttendanceXLSX() {
    try {
        const res = await apiGetAttendance({ dept: bulkAttDept.value, sem: bulkAttSem.value, batch: bulkAttBatch.value, date: bulkAttDate.value, period: bulkAttPeriod.value });
        if (!res.data.length) return alert('No data');
        const rows = [['Register No', 'Department', 'Semester', 'Batch', 'Subject', 'Date', 'Period', 'Status'],
        ...res.data.map(a => [a.regNo, a.department, a.semester, a.batch, a.subject, a.date, a.period, a.status])];
        const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Bulk Attendance');
        XLSX.writeFile(wb, 'bulk_attendance.xlsx');
    } catch (e) { alert('❌ ' + e.message); }
}

/* =========================================================
   TEACHER: BULK ACTIVITY
========================================================= */
async function loadBulkActivity() {
    const dept = bulkActDept.value, sem = bulkActSem.value, batch = bulkActBatch.value;
    if (!dept || !sem || !batch) return alert('Select department, semester and batch');
    const box = document.getElementById('bulkActivityTable');
    try {
        const res = await apiGetStudentsByClass(dept, sem, batch);
        box.innerHTML = '';
        if (!res.data.length) { box.innerHTML = '<p>No students found</p>'; return; }
        let html = '<table class="data-table"><tr><th>Reg No</th><th>Name</th><th>Points</th></tr>';
        res.data.forEach(s => { html += `<tr><td>${s.regNo}</td><td>${s.academic.name}</td><td><input type="number" min="1" data-reg="${s.regNo}"></td></tr>`; });
        box.innerHTML = html + '</table>';
    } catch (e) { alert('❌ ' + e.message); }
}

async function saveBulkActivity() {
    const dept = bulkActDept.value, sem = bulkActSem.value, batch = bulkActBatch.value;
    const type = bulkActType.value.trim(), date = bulkActDate.value;
    if (!dept || !sem || !batch || !type || !date) return alert('❌ Fill all details');
    const inputs = document.querySelectorAll('#bulkActivityTable input[type=number]');
    if (!inputs.length) return alert('Load students first');
    const records = [];
    inputs.forEach(inp => { const pts = Number(inp.value); if (!isNaN(pts) && pts > 0) records.push({ regNo: inp.dataset.reg, department: dept, semester: sem, batch, type, points: pts, date }); });
    if (!records.length) return alert('No points entered');
    try { await apiBulkActivity(records); alert('✅ Bulk activity saved'); } catch (e) { alert('❌ ' + e.message); }
}

async function loadEditableActivity() {
    const dept = editActDept.value, sem = editActSem.value, batch = editActBatch.value, date = editActDate.value;
    if (!dept || !sem || !batch || !date) return alert('Select all filters');
    const box = document.getElementById('editActivityTable');
    try {
        const res = await apiGetActivity({ dept, sem, batch, date });
        editableActivityCache = res.data;
        box.innerHTML = '';
        if (!res.data.length) { box.innerHTML = '<p>No records found</p>'; return; }
        let html = '<table class="data-table"><tr><th>Reg No</th><th>Activity</th><th>Points</th></tr>';
        res.data.forEach((a, i) => { html += `<tr><td>${a.regNo}</td><td><input value="${a.type}" data-type="${i}"></td><td><input type="number" value="${a.points}" min="1" data-points="${i}" data-id="${a._id}"></td></tr>`; });
        box.innerHTML = html + '</table>';
    } catch (e) { alert('❌ ' + e.message); }
}

async function saveEditedActivity() {
    if (!editableActivityCache.length) return alert('No records loaded');
    try {
        await Promise.all(editableActivityCache.map((a, i) => {
            const type = document.querySelector(`#editActivityTable input[data-type="${i}"]`).value.trim();
            const points = Number(document.querySelector(`#editActivityTable input[data-points="${i}"]`).value);
            return apiUpdateActivity(a._id, { type, points });
        }));
        alert('✅ Activity updated');
    } catch (e) { alert('❌ ' + e.message); }
}

async function deleteFilteredActivity() {
    if (!confirm('Delete ALL loaded activity records?')) return;
    const ids = editableActivityCache.map(a => a._id);
    try {
        await apiDeleteBulkActivity(ids);
        editableActivityCache = [];
        document.getElementById('editActivityTable').innerHTML = '';
        alert('🗑 Activity deleted');
    } catch (e) { alert('❌ ' + e.message); }
}

async function addActivityPoint() {
    const regNo = actRegNo.value.trim(), department = fActDept.value, semester = fActSem.value;
    const batch = fActBatch.value, type = actType.value.trim(), points = Number(actPoints.value), date = actDate.value;
    if (!regNo || !department || !semester || !batch || !type || !date || isNaN(points) || points <= 0) return alert('❌ Invalid input');
    try { await apiAddActivity({ regNo, department, semester, batch, type, points, date }); alert('✅ Activity added'); } catch (e) { alert('❌ ' + e.message); }
}

async function showFilteredActivity() {
    try { const res = await apiGetActivity({ regNo: fActRegNo.value.trim(), date: fActDate.value }); renderActivity(res.data, document.getElementById('activityView')); } catch (e) { alert('❌ ' + e.message); }
}
async function viewClassActivity() { try { const res = await apiGetActivity({}); renderActivity(res.data, document.getElementById('activityCategoryView')); } catch (e) { alert('❌ ' + e.message); } }
async function viewStudentActivity() { const regNo = prompt('Register No'); if (!regNo) return; try { const res = await apiGetActivity({ regNo }); renderActivity(res.data, document.getElementById('activityCategoryView')); } catch (e) { alert('❌ ' + e.message); } }
async function viewActivityByDate() { if (!fActDate.value) return alert('Select date'); try { const res = await apiGetActivity({ date: fActDate.value }); renderActivity(res.data, document.getElementById('activityCategoryView')); } catch (e) { alert('❌ ' + e.message); } }

function renderActivity(data, box) {
    box.innerHTML = '';
    if (!data.length) { box.innerText = 'No activity records'; return; }
    data.forEach(a => { box.innerHTML += `<div class="data-row">${a.regNo} | ${a.type} | ${a.points} | ${a.date} <button onclick="deleteActivityRecord('${a._id}',this)">❌</button></div>`; });
}
async function deleteActivityRecord(id, btn) { try { await apiDeleteActivity(id); btn.closest('.data-row').remove(); } catch (e) { alert('❌ ' + e.message); } }

async function exportActivityXLSX() {
    try {
        const res = await apiGetActivity({});
        if (!res.data.length) return alert('No data');
        const rows = [['Reg No', 'Activity', 'Points', 'Date'], ...res.data.map(a => [a.regNo, a.type, a.points, a.date])];
        const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Activity'); XLSX.writeFile(wb, 'activity.xlsx');
    } catch (e) { alert('❌ ' + e.message); }
}
async function exportBulkActivityXLSX() {
    try {
        const res = await apiGetActivity({ dept: bulkActDept.value, sem: bulkActSem.value, batch: bulkActBatch.value, date: bulkActDate.value });
        if (!res.data.length) return alert('No data');
        const rows = [['Register No', 'Department', 'Semester', 'Batch', 'Activity', 'Points', 'Date'], ...res.data.map(a => [a.regNo, a.department, a.semester, a.batch, a.type, a.points, a.date])];
        const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Bulk Activity'); XLSX.writeFile(wb, 'bulk_activity.xlsx');
    } catch (e) { alert('❌ ' + e.message); }
}

/* =========================================================
   TEACHER: BULK MARKS
========================================================= */
async function loadBulkMarks() {
    const dept = bulkMarkDept.value, sem = bulkMarkSem.value, batch = bulkMarkBatch.value;
    if (!dept || !sem || !batch) return alert('Select department, semester and batch');
    const box = document.getElementById('bulkMarksTable');
    try {
        const res = await apiGetStudentsByClass(dept, sem, batch);
        box.innerHTML = '';
        if (!res.data.length) { box.innerHTML = '<p>No students found</p>'; return; }
        let html = '<table class="data-table"><tr><th>Reg No</th><th>Name</th><th>Internal</th><th>Lab</th></tr>';
        res.data.forEach(s => { html += `<tr><td>${s.regNo}</td><td>${s.academic.name}</td><td><input type="number" min="0" data-int="${s.regNo}"></td><td><input type="number" min="0" data-lab="${s.regNo}"></td></tr>`; });
        box.innerHTML = html + '</table>';
    } catch (e) { alert('❌ ' + e.message); }
}

async function saveBulkMarks() {
    const dept = bulkMarkDept.value, sem = bulkMarkSem.value, batch = bulkMarkBatch.value, subject = bulkMarkSubject.value.trim();
    if (!dept || !sem || !batch || !subject) return alert('❌ Fill all details');
    const inputsInt = document.querySelectorAll('#bulkMarksTable input[data-int]');
    const inputsLab = document.querySelectorAll('#bulkMarksTable input[data-lab]');
    if (!inputsInt.length) return alert('Load students first');
    const records = [];
    inputsInt.forEach((inp, i) => {
        const internal = Number(inp.value), lab = Number(inputsLab[i].value);
        if (!isNaN(internal) && !isNaN(lab)) records.push({ regNo: inp.dataset.int, department: dept, semester: sem, batch, subject, internal, lab, total: internal + lab });
    });
    if (!records.length) return alert('No marks entered');
    try { await apiBulkMarks(records); alert('✅ Bulk marks saved'); } catch (e) { alert('❌ ' + e.message); }
}

async function loadEditableMarks() {
    const dept = editMarkDept.value, sem = editMarkSem.value, batch = editMarkBatch.value, subject = editMarkSubject.value.trim();
    if (!dept || !sem || !batch || !subject) return alert('Select all filters');
    const box = document.getElementById('editMarksTable');
    try {
        const res = await apiGetMarks({ dept, sem, batch, subject });
        editableMarksCache = res.data;
        box.innerHTML = '';
        if (!res.data.length) { box.innerHTML = '<p>No records found</p>'; return; }
        let html = '<table class="data-table"><tr><th>Reg No</th><th>Internal</th><th>Lab</th></tr>';
        res.data.forEach((m, i) => { html += `<tr><td>${m.regNo}</td><td><input type="number" value="${m.internal}" data-int="${i}" data-id="${m._id}"></td><td><input type="number" value="${m.lab}" data-lab="${i}"></td></tr>`; });
        box.innerHTML = html + '</table>';
    } catch (e) { alert('❌ ' + e.message); }
}

async function saveEditedBulkMarks() {
    if (!editableMarksCache.length) return alert('No records loaded');
    try {
        await Promise.all(editableMarksCache.map((m, i) => {
            const internal = Number(document.querySelector(`#editMarksTable input[data-int="${i}"]`).value);
            const lab = Number(document.querySelector(`#editMarksTable input[data-lab="${i}"]`).value);
            return apiUpdateMarks(m._id, { internal, lab });
        }));
        alert('✅ Marks updated');
    } catch (e) { alert('❌ ' + e.message); }
}

async function deleteFilteredBulkMarks() {
    if (!confirm('Delete ALL loaded marks records?')) return;
    const ids = editableMarksCache.map(m => m._id);
    try {
        await apiDeleteBulkMarks(ids);
        editableMarksCache = [];
        document.getElementById('editMarksTable').innerHTML = '';
        alert('🗑 Marks deleted');
    } catch (e) { alert('❌ ' + e.message); }
}

async function addMarks() {
    const regNo = markRegNo.value.trim(), department = fMarkDept.value, semester = fMarkSem.value;
    const batch = fMarkBatch.value, subject = markSubject.value.trim();
    const internal = Number(markInternal.value), lab = Number(markLab.value), total = Number(markTotal.value);
    if (!regNo || !department || !semester || !batch || !subject) return alert('❌ Invalid marks input');
    try { await apiAddMarks({ regNo, department, semester, batch, subject, internal, lab, total }); alert('✅ Marks saved'); } catch (e) { alert('❌ ' + e.message); }
}

async function showFilteredMarks() {
    try {
        const res = await apiGetMarks({ dept: fMarkDept.value, sem: fMarkSem.value, batch: fMarkBatch.value, regNo: fMarkRegNo.value.trim(), subject: fMarkSubject.value.trim() });
        renderMarks(res.data, document.getElementById('marksView'));
    } catch (e) { alert('❌ ' + e.message); }
}

async function viewClassMarks() { currentMarksView = 'class'; try { const res = await apiGetMarks({ dept: fMarkDept.value, sem: fMarkSem.value, batch: fMarkBatch.value }); renderMarks(res.data, document.getElementById('marksCategoryView')); } catch (e) { alert('❌ ' + e.message); } }
async function viewSubjectMarks() { if (!fMarkSubject.value) return alert('Enter subject'); currentMarksView = 'subject'; try { const res = await apiGetMarks({ dept: fMarkDept.value, sem: fMarkSem.value, batch: fMarkBatch.value, subject: fMarkSubject.value }); renderMarks(res.data, document.getElementById('marksCategoryView')); } catch (e) { alert('❌ ' + e.message); } }
async function viewStudentMarks() { const regNo = prompt('Register Number'); if (!regNo) return; currentMarksView = 'student'; try { const res = await apiGetMarks({ regNo }); renderMarks(res.data, document.getElementById('marksCategoryView')); } catch (e) { alert('❌ ' + e.message); } }

function renderMarks(data, box) {
    box.innerHTML = '';
    if (!data.length) { box.innerText = 'No marks found'; return; }
    data.forEach(m => { box.innerHTML += `<div class="data-row">${m.regNo} | ${m.subject} | I:${m.internal} L:${m.lab} T:${m.total} <button onclick="deleteMarksRecord('${m._id}',this)">❌</button></div>`; });
}
async function deleteMarksRecord(id, btn) { try { await apiDeleteMarks(id); btn.closest('.data-row').remove(); } catch (e) { alert('❌ ' + e.message); } }

async function exportMarksXLSX() {
    try {
        const res = await apiGetMarks({});
        if (!res.data.length) return alert('No data');
        const rows = [['Reg No', 'Subject', 'Internal', 'Lab', 'Total'], ...res.data.map(m => [m.regNo, m.subject, m.internal, m.lab, m.total])];
        const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Marks'); XLSX.writeFile(wb, 'marks.xlsx');
    } catch (e) { alert('❌ ' + e.message); }
}
async function exportBulkMarksXLSX() {
    try {
        const res = await apiGetMarks({ dept: bulkMarkDept.value, sem: bulkMarkSem.value, batch: bulkMarkBatch.value, subject: bulkMarkSubject.value });
        if (!res.data.length) return alert('No data');
        const rows = [['Register No', 'Department', 'Semester', 'Batch', 'Subject', 'Internal', 'Lab', 'Total'], ...res.data.map(m => [m.regNo, m.department, m.semester, m.batch, m.subject, m.internal, m.lab, m.total])];
        const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Bulk Marks'); XLSX.writeFile(wb, 'bulk_marks.xlsx');
    } catch (e) { alert('❌ ' + e.message); }
}

/* =========================================================
   NOTICE BOARD
========================================================= */
async function loadNoticeBoard(filters = {}) {
    const board = document.getElementById('noticeBoard');
    if (!board) return;
    board.innerHTML = '';
    try {
        const res = await apiGetNotices(filters.department, filters.category);
        if (!res.data.length) { board.innerHTML = '<p>No notices available</p>'; return; }
        const role = getCurrentRole();
        const page = document.body.dataset.page || 'public';
        res.data.forEach(n => {
            const div = document.createElement('div');
            div.className = 'notice-card priority-' + n.priority;
            const canEdit = page !== 'public' && (role === 'Teacher' || role === 'Student');
            const actions = canEdit ? `<div class="notice-actions"><button onclick="startEditNotice('${n._id}','${encodeURIComponent(n.title)}','${encodeURIComponent(n.content)}','${n.category}','${n.department}',${n.priority})">Edit</button><button onclick="softDeleteNotice('${n._id}')">Delete</button></div>` : '';
            div.innerHTML = `<h4>${n.title}</h4><p>${n.content}</p><small>${n.category} | ${n.department} | ${new Date(n.createdAt).toLocaleDateString()}</small>${actions}`;
            board.appendChild(div);
        });
    } catch (e) { board.innerHTML = '<p>Could not load notices</p>'; console.error(e); }
}

async function addCampusNotice(role) {
    const title = noticeTitle.value.trim(), content = noticeContent.value.trim();
    const category = noticeCategory.value, dept = noticeDept.value, priority = Number(noticePriority.value);
    if (!title || !content) return alert('❌ Title and content are required');
    try {
        await apiAddNotice({ title, content, category, department: dept, priority });
        clearNoticeForm();
        alert('✅ Notice published');
        loadNoticeBoard();
    } catch (e) { alert('❌ ' + e.message); }
}

function startEditNotice(id, title, content, category, dept, priority) {
    noticeTitle.value = decodeURIComponent(title);
    noticeContent.value = decodeURIComponent(content);
    noticeCategory.value = category;
    noticeDept.value = dept;
    noticePriority.value = priority;
    editingNoticeId = id;
}

async function saveEditedNotice() {
    if (!editingNoticeId) return;
    try {
        await apiUpdateNotice(editingNoticeId, {
            title: noticeTitle.value, content: noticeContent.value,
            category: noticeCategory.value, department: noticeDept.value, priority: Number(noticePriority.value)
        });
        editingNoticeId = null;
        clearNoticeForm();
        alert('Notice updated');
        loadNoticeBoard();
    } catch (e) { alert('❌ ' + e.message); }
}

async function softDeleteNotice(id) {
    if (!confirm('Delete this notice?')) return;
    try { await apiDeleteNotice(id); alert('Notice deleted'); loadNoticeBoard(); } catch (e) { alert('❌ ' + e.message); }
}

function applyNoticeFilters() {
    const dept = typeof filterDept !== 'undefined' && filterDept ? filterDept.value : '';
    const cat = typeof filterCategory !== 'undefined' && filterCategory ? filterCategory.value : '';
    loadNoticeBoard({ department: dept, category: cat });
}

function clearNoticeForm() {
    noticeTitle.value = '';
    noticeContent.value = '';
    noticePriority.value = '1';
}

function checkUrgentAlerts() {
    loadNoticeBoard();
}
