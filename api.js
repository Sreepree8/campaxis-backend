/* =========================================================
   CAMPAXIS API HELPER
   All fetch calls to the backend REST API
   Base URL: http://localhost:5000/api
========================================================= */

const API = 'http://localhost:5000/api';

/* ── Token helpers ─────────────────────────────────────── */
function getToken() { return sessionStorage.getItem('CAMPAXIS_TOKEN'); }
function setToken(t) { sessionStorage.setItem('CAMPAXIS_TOKEN', t); }
function clearToken() { sessionStorage.removeItem('CAMPAXIS_TOKEN'); }

/* ── Core fetch wrapper ────────────────────────────────── */
async function apiFetch(path, method = 'GET', body = null, extraHeaders = {}) {
    const headers = { 'Content-Type': 'application/json', ...extraHeaders };
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts = { method, headers };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(API + path, opts);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
}

/* ── Auth ──────────────────────────────────────────────── */
async function apiStudentRegister(payload) { return apiFetch('/auth/student/register', 'POST', payload); }
async function apiStudentLogin(regNo, password) { return apiFetch('/auth/student/login', 'POST', { regNo, password }); }
async function apiStudentReset(regNo, name, newPassword) { return apiFetch('/auth/student/reset-password', 'POST', { regNo, name, newPassword }); }
async function apiTeacherRegister(payload) { return apiFetch('/auth/teacher/register', 'POST', payload); }
async function apiTeacherLogin(teacherId, password) { return apiFetch('/auth/teacher/login', 'POST', { teacherId, password }); }
async function apiTeacherReset(teacherId, name, dept, newPassword) { return apiFetch('/auth/teacher/reset-password', 'POST', { teacherId, name, dept, newPassword }); }

/* ── Students ──────────────────────────────────────────── */
async function apiGetMyStudentProfile() { return apiFetch('/students/me'); }
async function apiGetStudentsByClass(dept, sem, batch) { return apiFetch(`/students/class?dept=${dept}&sem=${sem}&batch=${batch}`); }

/* ── Teachers ──────────────────────────────────────────── */
async function apiGetMyTeacherProfile() { return apiFetch('/teachers/me'); }

/* ── Admin ─────────────────────────────────────────────── */
async function apiAdminLogin(password) { return apiFetch('/teachers/admin/login', 'POST', { password }); }
async function apiAdminStudents(adminPass) { return apiFetch('/teachers/admin/students', 'GET', null, { 'X-Admin-Password': adminPass }); }
async function apiAdminTeachers(adminPass) { return apiFetch('/teachers/admin/teachers', 'GET', null, { 'X-Admin-Password': adminPass }); }

/* ── Attendance ────────────────────────────────────────── */
async function apiAddAttendance(record) { return apiFetch('/attendance', 'POST', record); }
async function apiBulkAttendance(records) { return apiFetch('/attendance/bulk', 'POST', { records }); }
async function apiGetAttendance(params = {}) { return apiFetch('/attendance?' + new URLSearchParams(params)); }
async function apiGetMyAttendance(status) { return apiFetch('/attendance/my' + (status && status !== 'All' ? `?status=${status}` : '')); }
async function apiUpdateAttendance(id, status) { return apiFetch(`/attendance/${id}`, 'PUT', { status }); }
async function apiDeleteAttendance(id) { return apiFetch(`/attendance/${id}`, 'DELETE'); }
async function apiDeleteBulkAttendance(ids) { return apiFetch('/attendance/bulk', 'DELETE', { ids }); }

/* ── Activity ──────────────────────────────────────────── */
async function apiAddActivity(record) { return apiFetch('/activity', 'POST', record); }
async function apiBulkActivity(records) { return apiFetch('/activity/bulk', 'POST', { records }); }
async function apiGetActivity(params = {}) { return apiFetch('/activity?' + new URLSearchParams(params)); }
async function apiGetMyActivity(minPoints) { return apiFetch('/activity/my' + (minPoints > 0 ? `?minPoints=${minPoints}` : '')); }
async function apiUpdateActivity(id, payload) { return apiFetch(`/activity/${id}`, 'PUT', payload); }
async function apiDeleteActivity(id) { return apiFetch(`/activity/${id}`, 'DELETE'); }
async function apiDeleteBulkActivity(ids) { return apiFetch('/activity/bulk', 'DELETE', { ids }); }

/* ── Marks ─────────────────────────────────────────────── */
async function apiAddMarks(record) { return apiFetch('/marks', 'POST', record); }
async function apiBulkMarks(records) { return apiFetch('/marks/bulk', 'POST', { records }); }
async function apiGetMarks(params = {}) { return apiFetch('/marks?' + new URLSearchParams(params)); }
async function apiGetMyMarks(subject) { return apiFetch('/marks/my' + (subject ? `?subject=${encodeURIComponent(subject)}` : '')); }
async function apiUpdateMarks(id, payload) { return apiFetch(`/marks/${id}`, 'PUT', payload); }
async function apiDeleteMarks(id) { return apiFetch(`/marks/${id}`, 'DELETE'); }
async function apiDeleteBulkMarks(ids) { return apiFetch('/marks/bulk', 'DELETE', { ids }); }

/* ── Skills ────────────────────────────────────────────── */
async function apiGetSkills() { return apiFetch('/skills'); }
async function apiAddSkill(name) { return apiFetch('/skills', 'POST', { name }); }
async function apiUpdateSkill(index, payload) { return apiFetch(`/skills/${index}`, 'PUT', payload); }
async function apiDeleteSkill(index) { return apiFetch(`/skills/${index}`, 'DELETE'); }

/* ── Notes ─────────────────────────────────────────────── */
async function apiGetNotes() { return apiFetch('/notes'); }
async function apiAddNote(category, text) { return apiFetch('/notes', 'POST', { category, text }); }
async function apiUpdateNote(id, payload) { return apiFetch(`/notes/${id}`, 'PUT', payload); }
async function apiDeleteNote(id) { return apiFetch(`/notes/${id}`, 'DELETE'); }

/* ── Notices ───────────────────────────────────────────── */
async function apiGetNotices(dept, category) {
    const p = {};
    if (dept) p.dept = dept;
    if (category) p.category = category;
    return apiFetch('/notices?' + new URLSearchParams(p));
}
async function apiAddNotice(payload) { return apiFetch('/notices', 'POST', payload); }
async function apiUpdateNotice(id, payload) { return apiFetch(`/notices/${id}`, 'PUT', payload); }
async function apiDeleteNotice(id) { return apiFetch(`/notices/${id}`, 'DELETE'); }

async function apiUpdateStudent(id,data){

return apiFetch(
"/admin/student/" + id,
"PUT",
data
)

}

async function apiDeleteStudent(id){

return apiFetch(
"/admin/student/" + id,
"DELETE"
)

}

async function apiUpdateTeacher(id,data){

return apiFetch(
"/admin/teacher/" + id,
"PUT",
data
)

}

async function apiDeleteTeacher(id){

return apiFetch(
"/admin/teacher/" + id,
"DELETE"
)

}
