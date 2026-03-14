/* =========================================================
   CAMPAXIS CORE ENGINE  –  API-Connected Version
   Data is now stored in MongoDB via the backend REST API.
   api.js must be loaded before this file.
========================================================= */

/* ── Session state ──────────────────────────────────────── */
let _studentSession = null;
let _teacherSession = null;
let editingSkillIndex = null;
let editingNoteIndex = null;  // stores note._id when editing
let editingNoticeId = null;
let editableAttendanceCache = [];
let editableActivityCache = [];
let editableMarksCache = [];
let currentMarksView = 'class';

function getStudentSession() { return _studentSession; }
function getTeacherSession() { return _teacherSession; }

function getCurrentRole() {
  if (_studentSession) return 'Student';
  if (_teacherSession) return 'Teacher';
  return 'Guest';
}

function isValidPassword(pw) {
  return /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(pw);
}

/* ── Toggle forms ───────────────────────────────────────── */
function toggleStudentRegister() {
  const b = document.getElementById('studentRegisterBox');
  b.style.display = b.style.display === 'none' ? 'block' : 'none';
}
function toggleTeacherRegister() {
  const b = document.getElementById('teacherRegisterBox');
  b.style.display = b.style.display === 'none' ? 'block' : 'none';
}
function renderTable(containerId, columns, data) {

  const box = document.getElementById(containerId);

  if (!data || !data.length) {
    box.innerHTML = "No records found";
    return;
  }

  let html = `
  <table style="width:100%; border-collapse:collapse">
  <thead>
  <tr style="background:#f1f5f9; font-weight:bold">
  `;

  columns.forEach(col => {
    html += `<td style="padding:10px">${col.label}</td>`;
  });

  html += `</tr></thead><tbody>`;

  data.forEach(row => {

    html += `<tr>`;

    columns.forEach(col => {

      let value = row[col.key] ?? "-";

      /* Attendance Status Badge */
      if (col.key === "status") {
        if (value === "Present") {
          value = `<span style="background:#dcfce7;color:#166534;padding:4px 10px;border-radius:8px;font-weight:600">🟢 Present</span>`;
        }
        if (value === "Absent") {
          value = `<span style="background:#fee2e2;color:#991b1b;padding:4px 10px;border-radius:8px;font-weight:600">🔴 Absent</span>`;
        }
      }

      /* Marks Highlight */
      if (col.key === "total") {

        if (value >= 80)
          value = `<span style="color:#166534;font-weight:bold">${value}</span>`;

        else if (value < 40)
          value = `<span style="color:#991b1b;font-weight:bold">${value}</span>`;
      }

      html += `<td style="padding:10px">${value}</td>`;

    });

    html += `</tr>`;
  });

  html += `</tbody></table>`;

  box.innerHTML = html;
}

/* =========================================================
   STUDENT REGISTRATION & LOGIN
========================================================= */
async function registerStudent() {
  const regNo = document.getElementById('regNo').value.trim();
  const password = document.getElementById('stuPassword').value.trim();
  if (!regNo) return alert('Register number required');
  if (!isValidPassword(password)) return alert('Password must have 8+ chars, 1 uppercase, 1 number, 1 symbol');
  try {
    await apiStudentRegister({
      regNo,
      academic: {
        name: document.getElementById('stuName').value.trim(),
        department: document.getElementById('stuDept').value.trim().toUpperCase(),
        semester: document.getElementById('stuSem').value.trim().toUpperCase(),
        batch: document.getElementById('stuBatch').value.trim().toUpperCase(),
        qualification: document.getElementById('stuQualification').value.trim()
      },
      personal: {
        father: document.getElementById('stuFather').value,
        mother: document.getElementById('stuMother').value,
      	notes: document.getElementById('stuNotes')?.value || ""
      },
      address: {
        district: document.getElementById('stuDistrict').value,
        address: document.getElementById('stuAddress').value,
        state: document.getElementById('stuState').value,
        pin: document.getElementById('stuPin').value
      },
      emergency: {
        contact: document.getElementById('stuEmergency').value,
        blood: document.getElementById('stuBlood').value,
        medical: document.getElementById('stuMedical')?.value || ""
      },
      password
    });
    alert('✅ Student registered');
    document.getElementById('studentRegisterBox').style.display = 'none';
  } catch (e) { alert('❌ ' + e.message); }
}

async function studentLogin() {
  const regNo = document.getElementById('loginRegNo').value.trim();
  const pass = document.getElementById('loginPassword').value.trim();
  if (!regNo || !pass) return alert('Enter register number and password');
  try {
    const res = await apiStudentLogin(regNo, pass);
    setToken(res.token);
    _studentSession = res.user;
    sessionStorage.setItem('ROLE', 'Student');
    renderStudentIdCard();
    loadStudentDashboard();
    loadStudentDashboardStats();
  } catch (e) { alert('❌ ' + e.message); }
}

async function resetStudentPassword() {
  const regNo = prompt('Register Number:');
  const name = prompt('Name:');
  if (!regNo || !name) return;
  const newPassword = prompt('New password:');
  if (!newPassword) return;
  if (!isValidPassword(newPassword)) return alert('Password must have 8+ chars, 1 uppercase, 1 number, 1 symbol');
  try {
    await apiStudentReset(regNo, name, newPassword);
    alert('✅ Password reset successful');
  } catch (e) { alert('❌ ' + e.message); }
}

function renderStudentIdCard() {
const s = getStudentSession() || {}
  if (!s) return;
  document.getElementById('studentIdCard').innerHTML =
    `🎓 <b>${s.academic.name}</b> | ${s.academic.department} | ${s.academic.semester}${s.academic.batch} | ${s.regNo}`;
}

function showStudentProfile(type) {

  const s = getStudentSession();
  if (!s) {
    alert("Student not logged in");
    return;
  }

  const box = document.getElementById("studentProfileBox");

  let html = "";

 if (type === "academic") {
html = `
<div class="bg-white/10 backdrop-blur-md p-6 rounded-2xl">

<b>🎓 Academic Details</b><br>
Name: ${s.academic.name}<br>
Register No: ${s.regNo}<br>
Department: ${s.academic.department}<br>
Semester: ${s.academic.semester}<br>
Batch: ${s.academic.batch}<br>
Qualification: ${s.academic.qualification || "-"}

<br><br>



</div>
`;
}

  
if (type === "personal") {
html = `
<div class="bg-white/10 backdrop-blur-md p-6 rounded-2xl">

<b>👤 Personal Details</b><br>
Father: ${s.personal.father || "-"}<br>
Mother: ${s.personal.mother || "-"}<br>
Address: ${s.address.address || "-"}<br>
District: ${s.address.district || "-"}<br>
State: ${s.address.state || "-"}<br>
PIN: ${s.address.pin || "-"}

<br><br>



</div>
`;
}if (type === "emergency") {
html = `
<div class="bg-white/10 backdrop-blur-md p-6 rounded-2xl">

<b>🚑 Emergency Details</b><br>
Contact: ${s.emergency.contact}<br>
Blood Group: ${s.emergency.blood}<br>
Medical Notes: ${s.emergency.medical || "-"}

<br><br>



</div>
`;
}
  box.innerHTML = html;
}
let activeProfile = null;

function toggleStudentProfile(type){

const box = document.getElementById("studentProfileBox");

if(activeProfile === type){
    box.classList.add("hidden");
    activeProfile = null;
    return;
}

showStudentProfile(type);

box.classList.remove("hidden");

activeProfile = type;
}


function loadStudentDashboard() {

  const stu = getStudentSession();
  if (!stu) return;

  document.getElementById('studentLoginBox').style.display = 'none';
  document.getElementById('studentRegisterBox').style.display = 'none';
  document.getElementById('studentDashboard').style.display = 'block';

}
/* =========================================================
   TEACHER REGISTRATION & LOGIN
========================================================= */
async function registerTeacher() {
  const teacherId = document.getElementById('teacherId').value.trim();
  const password = document.getElementById('teacherPassword').value.trim();
  if (!teacherId) return alert('Teacher ID required');
  if (!isValidPassword(password)) return alert('Password must have 8+ chars, 1 uppercase, 1 number, 1 symbol');
  try {
    await apiTeacherRegister({
      teacherId,
      basic: {
        name: document.getElementById('teacherName').value.trim(),
        dept: document.getElementById('teacherDept').value.trim(),
        role: document.getElementById('teacherRole').value.trim(),
        qualification: document.getElementById('teacherQual').value.trim()
      },
      emergency: {
        contact: document.getElementById('teacherEmergency').value,
        blood: document.getElementById('teacherBlood').value
      },
      password
    });
    alert('✅ Teacher registered');
    document.getElementById('teacherRegisterBox').style.display = 'none';
  } catch (e) { alert('❌ ' + e.message); }
}

async function teacherLogin(event) {
  if (event) event.preventDefault();
  const id = document.getElementById('teacherLoginId').value.trim();
  const pass = document.getElementById('teacherLoginPassword').value.trim();
  if (!id || !pass) return alert('Enter Teacher ID and Password');
  try {
    const res = await apiTeacherLogin(id, pass);
    setToken(res.token);
    _teacherSession = res.user;
    localStorage.setItem("role", res.user.role)
    sessionStorage.setItem('ROLE', 'Teacher');
    loadTeacherDashboard();
  } catch (e) { alert('❌ ' + e.message); }
}

async function resetTeacherPassword() {
  const id = prompt('Teacher ID:');
  const name = prompt('Name:');
  const dept = prompt('Department:');
  if (!id || !name || !dept) return;
  const newPassword = prompt('New password:');
  if (!newPassword) return;
  if (!isValidPassword(newPassword)) return alert('Password strength insufficient');
  try {
    await apiTeacherReset(id, name, dept, newPassword);
    alert('✅ Password reset successful');
  } catch (e) { alert('❌ ' + e.message); }
}

function renderTeacherIdCard() {
 const t = getTeacherSession() || {}
  if (!t) return;
  document.getElementById('teacherIdCard').innerHTML =
    `<div class="flex items-center gap-2 font-semibold whitespace-nowrap">
👨‍🏫 ${t.name} | ${t.dept} | ${t.role} | ID: ${t.teacherId}
</div>
`;
}

function showTeacherProfile(type){

const t = getTeacherSession()
if(!t){
alert("Teacher not logged in")
return
}

const box = document.getElementById("teacherProfileBox")

let html=""

if(type==="academic"){

html=`
<div class="bg-white/10 backdrop-blur-md p-6 rounded-2xl">

<b>👨‍🏫 Academic Details</b><br>
Name: ${t.name}<br>
Teacher ID: ${t.teacherId}<br>
Department: ${t.dept}<br>
Role: ${t.role}<br>
Qualification: ${t.qualification || "-"}

<br><br>



</div>
`

}

if(type==="emergency"){

html=`
<div class="bg-white/10 backdrop-blur-md p-6 rounded-2xl">

<b>🚑 Emergency Details</b><br>
Contact: ${t.contact || "-"}<br>
Blood Group: ${t.blood || "-"}

<br><br>



</div>
`

}

box.innerHTML=html

}

let activeTeacherProfile=null

function toggleTeacherProfile(type){

const box=document.getElementById("teacherProfileBox")

if(activeTeacherProfile===type){
box.classList.add("hidden")
activeTeacherProfile=null
return
}

showTeacherProfile(type)
box.classList.remove("hidden")
activeTeacherProfile=type

}
function loadTeacherDashboard() {
  const teacher = getTeacherSession();
  if (!teacher) return;
  const loginBox = document.getElementById('teacherLoginBox');
  const registerBox = document.getElementById('teacherRegisterBox');
  const dashboard = document.getElementById('teacherDashboard');
  if (loginBox) loginBox.style.display = 'none';
  if (registerBox) registerBox.style.display = 'none';
  if (dashboard) dashboard.style.display = 'block';
  renderTeacherIdCard();
  loadNoticeBoard();
}

/* =========================================================
   ADMIN PANEL
========================================================= */
async function adminLogin() {

const id = document.getElementById('adminId').value.trim();
const pass = document.getElementById('adminPass').value.trim();

if (!id || !pass)
return alert('Enter Teacher ID and Admin Password');

if (!_teacherSession || _teacherSession.teacherId !== id)
return alert('Access denied. HoD privileges required');

try {

await apiAdminLogin(pass);

document.getElementById('adminPanel').style.display = 'block';

const [stuRes, tchRes] = await Promise.all([
apiAdminStudents(pass),
apiAdminTeachers(pass)
]);

renderAdminStudents(stuRes.data);
renderAdminTeachers(tchRes.data);

}
catch (e) {

alert('❌ ' + e.message);

}

}

function renderAdminStudents(data){

const box = document.getElementById("adminStudents")

if(!data || !data.length){
box.innerHTML="No students"
return
}

const role = (localStorage.getItem("role") || "").toLowerCase()

let html = `
<table class="data-table">

<tr>
<th>Reg No</th>
<th>Name</th>
<th>Department</th>
<th>Semester</th>
<th>Actions</th>
</tr>
`

data.forEach(s=>{

let approvalButtons = ""

if(role === "hod" && s.status === "pending"){

approvalButtons = `
<button onclick="approveStudent('${s._id}')">✔</button>
<button onclick="rejectStudent('${s._id}')">❌</button>
`

}

html += `
<tr>

<td>${s.regNo}</td>
<td>${s.academic?.name || ""}</td>
<td>${s.academic?.department || ""}</td>
<td>${s.academic?.semester || ""}${s.academic?.batch || ""}</td>

<td>

<button onclick="editStudent('${s._id}')">✏️</button>
<button onclick="deleteStudent('${s._id}',this)">🗑</button>

${approvalButtons}

</td>

</tr>
`

})

html += "</table>"

box.innerHTML = html

}
async function editStudent(id){

const name = prompt("New Name")
const dept = prompt("Department")
const sem = prompt("Semester")

if(!name || !dept || !sem) return

try{

await apiUpdateStudent(id,{
academic:{
name:name,
department:dept,
semester:sem
}
})

alert("Student updated")

renderAdminStudents()

}
catch(e){

alert("❌ "+e.message)

}

}

async function deleteStudent(id,btn){

if(!confirm("Delete this student?")) return

try{

await apiDeleteStudent(id)

btn.closest("tr").remove()

alert("Student deleted")

}
catch(e){

alert("❌ "+e.message)

}

}
function renderAdminTeachers(data){

const box = document.getElementById("adminTeachers")

if(!data || !data.length){
box.innerHTML = "No teachers"
return
}

const role = (localStorage.getItem("role") || "").toLowerCase()

let html = `
<table class="data-table">

<tr>
<th>ID</th>
<th>Name</th>
<th>Department</th>
<th>Actions</th>
</tr>
`

data.forEach(t=>{

/* hide rejected teachers */
if(t.status === "rejected") return

let deleteBtn = `<button onclick="deleteTeacher('${t._id}',this)">🗑</button>`

/* prevent deleting HOD */
if((t.role || "").toLowerCase() === "hod"){
deleteBtn = ""
}

let approvalButtons = ""

/* approval buttons only for HOD */
if(role === "hod" && t.status === "pending"){
approvalButtons = `
<button onclick="approveTeacher('${t._id}')">✔</button>
<button onclick="rejectTeacher('${t._id}')">❌</button>
`
}

html += `
<tr>

<td>${t.teacherId}</td>
<td>${t.basic?.name || ""}</td>
<td>${t.basic?.dept || ""}</td>

<td>

<button onclick="editTeacher('${t._id}')">✏️</button>

${deleteBtn}

${approvalButtons}

</td>

</tr>
`

})

html += "</table>"

box.innerHTML = html

}
async function saveTeacher(id){

try{

const name = document.getElementById(`tname-${id}`).value
const dept = document.getElementById(`tdept-${id}`).value

const token = sessionStorage.getItem("CAMPAXIS_TOKEN")

const res = await fetch(`http://localhost:5000/api/teachers/${id}`,{
method:"PUT",
headers:{
"Content-Type":"application/json",
"Authorization":"Bearer "+token
},
body:JSON.stringify({
name,
dept
})
})

const data = await res.json()

if(!data.success){
alert("❌ Failed to update teacher")
return
}

alert("✅ Teacher updated")

loadAdminTeachers()

}catch(e){

alert("❌ "+e.message)

}

}
async function editTeacher(id){

const name = prompt("Teacher name")
const dept = prompt("Department")
const role = prompt("Role")

if(!name || !dept || !role) return

try{

await apiUpdateTeacher(id,{
basic:{
name:name,
dept:dept,
}
})

alert("Teacher updated")

renderAdminTeachers()

}
catch(e){

alert("❌ "+e.message)

}

}
async function deleteTeacher(id,btn){

if(!confirm("Delete this teacher?")) return

try{

await apiDeleteTeacher(id)

btn.closest("tr").remove()

alert("Teacher deleted")

}
catch(e){

alert("❌ "+e.message)

}

}
function filterStudents(){

const search = document
.getElementById("searchStudent")
.value
.toLowerCase()

const rows = document.querySelectorAll("#adminStudents table tr")

rows.forEach(row=>{

if(row.innerText.toLowerCase().includes(search)){
row.style.display=""
}else{
row.style.display="none"
}

})

}
function resetStudentSearch(){

const input = document.getElementById("searchStudent")
input.value = ""

const rows = document.querySelectorAll("#adminStudents table tr")

rows.forEach((row,index)=>{

if(index === 0) return   // skip header

row.style.display = ""

})

}

/* =========================================================
   STUDENT ATTENDANCE (VIEW)
========================================================= */
async function viewMyAttendance() {

  const typeEl = document.getElementById("attViewType");
  const dateEl = document.getElementById("attViewDate");

  const viewType = typeEl ? typeEl.value : "overall";
  const selectedDate = dateEl ? dateEl.value : "";

  try {

    const res = await apiGetMyAttendance();
    let data = res.data;

    if (!data.length) {
      attendanceOutput.innerHTML = "No attendance records";
      return;
    }

    // DAILY
    if (viewType === "daily" && selectedDate) {
      data = data.filter(a => a.date === selectedDate);
    }

    // MONTHLY
    if (viewType === "monthly" && selectedDate) {
      const month = selectedDate.substring(0,7);
      data = data.filter(a => a.date.startsWith(month));
    }

    const total = data.length;
    const present = data.filter(a => a.status === "Present").length;
    const absent = total - present;

    const percent = total ? ((present / total) * 100).toFixed(2) : 0;

    attendanceOutput.innerHTML = `
      <div class="p-4 border rounded-xl bg-slate-50">
        <p><b>Total Classes:</b> ${total}</p>
        <p><b>Present:</b> ${present}</p>
        <p><b>Absent:</b> ${absent}</p>
        <p><b>Attendance:</b> ${percent}%</p>
      </div>
    `;

  } catch (e) {

    alert("❌ " + e.message);

  }

}

async function filterMyAttendance() {

  const date = document.getElementById("attDateFilter").value;
  const period = document.getElementById("attPeriodFilter").value.trim().toLowerCase();
  const subject = document.getElementById("attSubjectFilter").value.trim().toLowerCase();

  try {

    const res = await apiGetMyAttendance();
    let data = res.data;

    if (date)
      data = data.filter(r => r.date === date);

    if (period)
      data = data.filter(r => r.period?.toLowerCase().includes(period));

    if (subject)
      data = data.filter(r => r.subject?.toLowerCase().includes(subject));

    renderTable(
      "attendanceOutput",
      [
        { label: "Date", key: "date" },
        { label: "Subject", key: "subject" },
        { label: "Period", key: "period" },
        { label: "Status", key: "status" }
      ],
      data
    );

  } catch (e) {
    alert("❌ " + e.message);
  }
}

function exportAttendancePDF() {
  const box = document.getElementById('attendanceOutput');
  const text = box.innerText;
  if (!text || text === 'No records found') return alert('Load attendance first');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text('Attendance Report', 10, 15);
  doc.setFontSize(10);
  doc.text(text, 10, 25);
  doc.save('attendance_report.pdf');
}

/* =========================================================
   STUDENT ACTIVITY (VIEW)
========================================================= */
async function viewMyActivity() {

  try {

    const res = await apiGetMyActivity();
    const data = res.data;

    if(!data.length){

      activityOutput.innerHTML = "No activity records";
      return;

    }

    const totalActivities = data.length;

    const totalPoints = data.reduce((sum,a)=> sum + a.points ,0);

    const avgPoints = (totalPoints / totalActivities).toFixed(2);

    const maxPoints = Math.max(...data.map(a=>a.points));

    activityOutput.innerHTML = `
      <div class="p-4 bg-slate-50 rounded-xl border">
        <b>Total Activities:</b> ${totalActivities}<br>
        <b>Total Points:</b> ${totalPoints}<br>
        <b>Average Points:</b> ${avgPoints}<br>
        <b>Highest Points:</b> ${maxPoints}
      </div>
    `;

  } catch(e){

    alert("❌ "+e.message);

  }

}

async function filterMyActivity() {

  const typeEl = document.getElementById("activityTypeFilter");
  const dateEl = document.getElementById("activityDateFilter");

  const type = typeEl ? typeEl.value.trim().toLowerCase() : "";
  const date = dateEl ? dateEl.value : "";

  try {

    const res = await apiGetMyActivity();
    let data = res.data;

    if (type)
      data = data.filter(a => a.type?.toLowerCase().includes(type));

    if (date)
      data = data.filter(a => a.date === date);

    renderTable(
      "activityOutput",
      [
        { label: "Activity", key: "type" },
        { label: "Points", key: "points" },
        { label: "Date", key: "date" }
      ],
      data
    );

  } catch (e) {
    alert("❌ " + e.message);
  }
}

function exportActivityPDF() {
  const box = document.getElementById('activityOutput');
  const text = box.innerText;
  if (!text || text === 'No records found') return alert('Load activity first');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text('CampAxis – Activity Points', 10, 15);
  doc.setFontSize(10);
  doc.text(text, 10, 25);
  doc.save('campaxis_activity.pdf');
}

/* =========================================================
   STUDENT MARKS (VIEW)
========================================================= */
async function viewMyMarks(){

  try{

    const res = await apiGetMyMarks();
    const data = res.data;

    if(!data.length){

      marksOutput.innerHTML = "No marks available";
      return;

    }

    const totalSubjects = data.length;

    const totals = data.map(m=>m.total);

    const avg = (totals.reduce((a,b)=>a+b,0)/totalSubjects).toFixed(2);

    const highest = Math.max(...totals);
    const lowest = Math.min(...totals);

    marksOutput.innerHTML = `
      <div class="p-4 bg-slate-50 rounded-xl border">
        <b>Total Subjects:</b> ${totalSubjects}<br>
        <b>Average Marks:</b> ${avg}<br>
        <b>Highest Marks:</b> ${highest}<br>
        <b>Lowest Marks:</b> ${lowest}
      </div>
    `;

  }catch(e){

    alert("❌ "+e.message);

  }

}

async function filterMyMarks() {

  const subjectEl = document.getElementById("marksSubjectFilter");

  const subject = subjectEl ? subjectEl.value.trim().toLowerCase() : "";

  try {

    const res = await apiGetMyMarks();
    let data = res.data;

    if (subject)
      data = data.filter(m => m.subject?.toLowerCase().includes(subject));

    renderTable(
      "marksOutput",
      [
        { label: "Subject", key: "subject" },
        { label: "Internal", key: "internal" },
        { label: "Lab", key: "lab" },
        { label: "Total", key: "total" }
      ],
      data
    );

  } catch (e) {
    alert("❌ " + e.message);
  }
}
function exportMarksPDF() {
  const box = document.getElementById('marksOutput');
  const text = box.innerText;
  if (!text || text === 'No marks available') return alert('Load marks first');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text('CampAxis – Marks Report', 10, 15);
  doc.setFontSize(10);
  doc.text(text, 10, 25);
  doc.save('campaxis_marks.pdf');
}

/* =========================================================
   SKILL MANAGER (STUDENT)
========================================================= */
async function addSkill() {
  const skill = document.getElementById('skillInput').value.trim();
  if (!skill) return alert('Skill empty');
  try {
    if (editingSkillIndex !== null) {
      await apiUpdateSkill(editingSkillIndex, { name: skill });
      editingSkillIndex = null;
    } else {
      await apiAddSkill(skill);
    }
    document.getElementById('skillInput').value = '';
    loadSkills();
  } catch (e) { alert('❌ ' + e.message); }
}

async function loadSkills() {
  const box = document.getElementById('skillsList');
  try {
    const res = await apiGetSkills();
    box.innerHTML = '';
    if (!res.data.length) { box.innerHTML = "<p style='opacity:0.7'>No skills added</p>"; return; }
    res.data.forEach((s, i) => {
      const div = document.createElement('div');
      div.innerHTML = `<strong>${s.name}</strong><p>${s.usage}</p><button onclick="editSkill(${i})">Edit</button> <button onclick="deleteSkill(${i})">Delete</button>`;
      box.appendChild(div);
    });
  } catch (e) { box.innerHTML = '<p>Error loading skills</p>'; }
}

function editSkill(index) {
  editingSkillIndex = index;
  apiGetSkills().then(res => {
    document.getElementById('skillInput').value = res.data[index]?.name || '';
  });
}

async function deleteSkill(index) {
  try { await apiDeleteSkill(index); loadSkills(); } catch (e) { alert('❌ ' + e.message); }
}

async function exportSkillsPDF() {
  try {
    const res = await apiGetSkills();
    if (!res.data.length) return alert('No skills to export');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let y = 15;
    doc.text('CampAxis Skills Profile', 10, y); y += 10;
    res.data.forEach((s, i) => { doc.text(`${i + 1}. ${s.name}`, 10, y); y += 8; });
    doc.save('campaxis_skills.pdf');
  } catch (e) { alert('❌ ' + e.message); }
}

/* =========================================================
   ACADEMIC NOTES (STUDENT)
========================================================= */
async function addNote() {
  const text = document.getElementById('noteText').value.trim();
  const category = document.getElementById('noteCategory').value;
  if (!text) return alert('Note is empty');
  try {
    if (editingNoteIndex !== null) {
      await apiUpdateNote(editingNoteIndex, { text, category });
      editingNoteIndex = null;
      alert('✅ Note updated');
    } else {
      await apiAddNote(category, text);
      alert('✅ Note saved');
    }
    document.getElementById('noteText').value = '';
    loadNotes();
  } catch (e) { alert('❌ ' + e.message); }
}

async function loadNotes() {
  const box = document.getElementById('notesList');
  try {
    const res = await apiGetNotes();
    box.innerHTML = '';
    if (!res.data.length) { box.innerHTML = '<p>No notes available</p>'; return; }
    res.data.forEach(note => {
      box.innerHTML += `<div class="note-card"><small>${new Date(note.date).toLocaleString()}</small><p><strong>${note.category}</strong></p><p>${note.text}</p><button onclick="editNote('${note._id}','${encodeURIComponent(note.category)}','${encodeURIComponent(note.text)}')">✏️ Edit</button> <button onclick="deleteNote('${note._id}')">🗑 Delete</button></div>`;
    });
  } catch (e) { box.innerHTML = '<p>Error loading notes</p>'; }
}

function editNote(id, category, text) {
  document.getElementById('noteText').value = decodeURIComponent(text);
  document.getElementById('noteCategory').value = decodeURIComponent(category);
  editingNoteIndex = id;
}

async function deleteNote(id) {
  try { await apiDeleteNote(id); alert('🗑 Note deleted'); loadNotes(); } catch (e) { alert('❌ ' + e.message); }
}

async function exportNotesPDF() {
  try {
    const res = await apiGetNotes();
    if (!res.data.length) return alert('No notes to export');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let y = 15;
    doc.setFontSize(14); doc.text('CampAxis – Academic Notes', 10, y); y += 10; doc.setFontSize(10);
    res.data.forEach((note, i) => {
      const lines = doc.splitTextToSize(`${i + 1}. [${note.category}] ${note.text}`, 180);
      if (y > 270) { doc.addPage(); y = 15; }
      lines.forEach(l => { doc.text(l, 10, y); y += 5; });
      y += 4;
    });
    doc.save('campaxis_notes.pdf');
  } catch (e) { alert('❌ ' + e.message); }
}

/* =========================================================
   PATTERN FOCUS STRESS BUSTER (unchanged \96 no backend needed)
========================================================= */
let patternGame = { pattern: [], input: [], level: 3 };

function startPatternGame() {
  patternGame.pattern = Array.from({ length: patternGame.level }, () => Math.floor(Math.random() * 9) + 1);
  patternGame.input = [];
  document.getElementById('focusStatus').innerText = 'Observe the pattern';
  let i = 0;
  const interval = setInterval(() => {
    document.getElementById('focusTarget').innerText = patternGame.pattern[i] || '';
    i++;
    if (i > patternGame.pattern.length) {
      clearInterval(interval);
      document.getElementById('focusTarget').innerText = 'Repeat';
      document.getElementById('focusStatus').innerText = 'Repeat the pattern';
    }
  }, 800);
}

function inputPattern(num) {
  patternGame.input.push(num);
  if (patternGame.input.length === patternGame.pattern.length) {
    if (JSON.stringify(patternGame.input) === JSON.stringify(patternGame.pattern)) { alert('Well done. Focus reset.'); patternGame.level++; }
    else { alert('Calm. Try again.'); }
    patternGame.input = [];
  }
}

/* =========================================================
   TEACHER: BULK ATTENDANCE
========================================================= */

async function saveBulkAttendance() {
  const dept = bulkAttDept.value, sem = bulkAttSem.value, batch = bulkAttBatch.value;
  const subject = bulkAttSubject.value.trim(), date = bulkAttDate.value, period = bulkAttPeriod.value.trim();
  if (!dept || !sem || !batch || !subject || !date || !period) return alert(' Fill all attendance details');
  const checks = document.querySelectorAll('#bulkAttendanceTable input[type=checkbox]');
  if (!checks.length) return alert('No students loaded');
  const records = [];
  checks.forEach(cb => records.push({ regNo: cb.dataset.reg, department: dept, semester: sem, batch, subject, date, period, status: cb.checked ? 'Present' : 'Absent' }));
  try { await apiBulkAttendance(records); alert(' Bulk attendance saved'); } catch (e) { alert(' ' + e.message); }
}

async function loadEditableAttendance() {
  const dept = editAttDept.value, sem = editAttSem.value, batch = editAttBatch.value, date = editAttDate.value, period = editAttPeriod.value;
  if (!dept || !sem || !batch || !date || !period) return alert('Select all filters');
  const box = document.getElementById('editAttendanceTable');
  try {
    const res = await apiGetAttendance({ dept, sem, batch, date, period });
    editableAttendanceCache = res.data;
    box.innerHTML = '';
    if (!res.data.length) { box.innerHTML = '<p>No records found</p>'; return; }
    let html = '<table class="data-table"><tr><th>Reg No</th><th>Status</th></tr>';
    res.data.forEach((a, i) => { html += `<tr><td>${a.regNo}</td><td><select data-index="${i}" data-id="${a._id}"><option ${a.status==='Present'?'selected':''}>Present</option><option ${a.status==='Absent'?'selected':''}>Absent</option></select></td></tr>`; });
    box.innerHTML = html + '</table>';
  } catch (e) { alert(' ' + e.message); }
}

async function saveEditedAttendance() {
  const selects = document.querySelectorAll('#editAttendanceTable select');
  if (!selects.length) return alert('No records loaded');
  try {
    await Promise.all([...selects].map(sel => apiUpdateAttendance(sel.dataset.id, sel.value)));
    alert(' Attendance updated');
  } catch (e) { alert(' ' + e.message); }
}

async function deleteFilteredAttendance() {
  if (!confirm('Delete ALL loaded attendance records?')) return;
  const ids = editableAttendanceCache.map(a => a._id);
  try {
    await apiDeleteBulkAttendance(ids);
    editableAttendanceCache = [];
    document.getElementById('editAttendanceTable').innerHTML = '';
    alert(' Attendance deleted');
  } catch (e) { alert(' ' + e.message); }
}

async function addAttendance() {
  const regNo = attRegNo.value.trim(), department = fAttDept.value, semester = fAttSem.value;
  const batch = fAttBatch.value, subject = attSubject.value.trim(), date = attDate.value;
  const period = attPeriod.value.trim(), status = attStatus.value;
  if (!regNo || !department || !semester || !batch || !subject || !date || !period || !status) return alert(' Fill all attendance fields');
  try { await apiAddAttendance({ regNo, department, semester, batch, subject, date, period, status }); alert(' Attendance added'); } catch (e) { alert(' ' + e.message); }
}
async function exportAttendanceXLSX() {
  try {
    const res = await apiGetAttendance({});
    if (!res.data.length) return alert('No data');
    const rows = [['Reg No','Subject','Date','Period','Status'], ...res.data.map(a => [a.regNo, a.subject, a.date, a.period, a.status])];
    const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
    XLSX.writeFile(wb, 'attendance.xlsx');
  } catch (e) { alert(' ' + e.message); }
}

async function exportBulkAttendanceXLSX() {
  try {
    const params = { dept: bulkAttDept.value, sem: bulkAttSem.value, batch: bulkAttBatch.value, date: bulkAttDate.value, period: bulkAttPeriod.value };
    const res = await apiGetAttendance(params);
    if (!res.data.length) return alert('No data');
    const rows = [['Register No','Department','Semester','Batch','Subject','Date','Period','Status'], ...res.data.map(a => [a.regNo,a.department,a.semester,a.batch,a.subject,a.date,a.period,a.status])];
    const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Bulk Attendance');
    XLSX.writeFile(wb, 'bulk_attendance.xlsx');
  } catch (e) { alert(' ' + e.message); }
}

/* =========================================================
   TEACHER: BULK ACTIVITY
========================================================= */
async function loadBulkAttendance() {

  const dept = bulkAttDept.value;
  const sem = bulkAttSem.value;
  const batch = bulkAttBatch.value;

  if (!dept || !sem || !batch)
    return alert('Select department, semester and batch');

  const box = document.getElementById('bulkAttendanceTable');

  try {

    const res = await apiGetStudentsByClass(dept, sem, batch);

    if (!res.data.length) {
      box.innerHTML = "<p>No students found</p>";
      return;
    }

    let html = `
    <table class="data-table">
    <thead>
      <tr>
        <th>Reg No</th>
        <th>Name</th>
        <th>Present</th>
      </tr>
    </thead>
    <tbody>
    `;

    res.data.forEach(s => {

      html += `
      <tr>
        <td>${s.regNo}</td>
        <td>${s.academic.name}</td>
        <td>
          <input 
            type="checkbox" 
            checked 
            data-reg="${s.regNo}"
            style="width:18px;height:18px"
          >
        </td>
      </tr>
      `;

    });

    html += "</tbody></table>";

    box.innerHTML = html;

  } catch (e) {

    alert("❌ " + e.message);

  }

}
async function loadBulkActivity() {

  const dept = bulkActDept.value;
  const sem = bulkActSem.value;
  const batch = bulkActBatch.value;

  if (!dept || !sem || !batch)
    return alert('Select department, semester and batch');

  const box = document.getElementById('bulkActivityTable');

  try {

    const res = await apiGetStudentsByClass(dept, sem, batch);

    if (!res.data.length) {
      box.innerHTML = "<p>No students found</p>";
      return;
    }

    let html = `
    <table class="data-table">
      <thead>
        <tr>
          <th>Reg No</th>
          <th>Name</th>
          <th>Points</th>
        </tr>
      </thead>
      <tbody>
    `;

    res.data.forEach(s => {

      html += `
      <tr>
        <td>${s.regNo}</td>
        <td>${s.academic.name}</td>
        <td>
          <input 
            type="number"
            min="1"
            placeholder="Enter Points"
            data-reg="${s.regNo}"
            style="width:80px;padding:4px;border:1px solid #cbd5f5;border-radius:6px"
          >
        </td>
      </tr>
      `;

    });

    html += "</tbody></table>";

    box.innerHTML = html;

  } catch (e) {

    alert("❌ " + e.message);

  }

}
async function saveBulkActivity() {
  const dept = bulkActDept.value, sem = bulkActSem.value, batch = bulkActBatch.value;
  const type = bulkActType.value.trim(), date = bulkActDate.value;
  if (!dept || !sem || !batch || !type || !date) return alert(' Fill all activity details');
  const inputs = document.querySelectorAll('#bulkActivityTable input[type=number]');
  if (!inputs.length) return alert('Load students first');
  const records = [];
  inputs.forEach(inp => { const pts = Number(inp.value); if (!isNaN(pts) && pts > 0) records.push({ regNo: inp.dataset.reg, department: dept, semester: sem, batch, type, points: pts, date }); });
  if (!records.length) return alert('No points entered');
  try { await apiBulkActivity(records); alert(' Bulk activity saved'); } catch (e) { alert(' ' + e.message); }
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
  } catch (e) { alert(' ' + e.message); }
}

async function saveEditedActivity() {
  if (!editableActivityCache.length) return alert('No records loaded');
  try {
    await Promise.all(editableActivityCache.map((a, i) => {
      const type = document.querySelector(`#editActivityTable input[data-type="${i}"]`).value.trim();
      const points = Number(document.querySelector(`#editActivityTable input[data-points="${i}"]`).value);
      return apiUpdateActivity(a._id, { type, points });
    }));
    alert(' Activity updated');
  } catch (e) { alert(' ' + e.message); }
}

async function deleteFilteredActivity() {
  if (!confirm('Delete ALL loaded activity records?')) return;
  const ids = editableActivityCache.map(a => a._id);
  try {
    await apiDeleteBulkActivity(ids);
    editableActivityCache = [];
    document.getElementById('editActivityTable').innerHTML = '';
    alert(' Activity deleted');
  } catch (e) { alert(' ' + e.message); }
}

async function addActivityPoint() {
  const regNo = actRegNo.value.trim(), department = fActDept.value, semester = fActSem.value;
  const batch = fActBatch.value, type = actType.value.trim(), points = Number(actPoints.value), date = actDate.value;
  if (!regNo || !department || !semester || !batch || !type || !date || isNaN(points) || points <= 0) return alert(' Invalid activity input');
  try { await apiAddActivity({ regNo, department, semester, batch, type, points, date }); alert(' Activity added'); } catch (e) { alert(' ' + e.message); }
}
async function exportActivityXLSX() {
  try {
    const res = await apiGetActivity({});
    if (!res.data.length) return alert('No data');
    const rows = [['Reg No','Activity','Points','Date'], ...res.data.map(a => [a.regNo,a.type,a.points,a.date])];
    const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Activity');
    XLSX.writeFile(wb, 'activity.xlsx');
  } catch (e) { alert(' ' + e.message); }
}

async function exportBulkActivityXLSX() {
  try {
    const res = await apiGetActivity({ dept: bulkActDept.value, sem: bulkActSem.value, batch: bulkActBatch.value, date: bulkActDate.value });
    if (!res.data.length) return alert('No data');
    const rows = [['Register No','Department','Semester','Batch','Activity','Points','Date'], ...res.data.map(a => [a.regNo,a.department,a.semester,a.batch,a.type,a.points,a.date])];
    const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Bulk Activity');
    XLSX.writeFile(wb, 'bulk_activity.xlsx');
  } catch (e) { alert(' ' + e.message); }
}

/* =========================================================
   TEACHER: BULK MARKS
========================================================= */
async function loadBulkMarks() {

  const dept = bulkMarkDept.value;
  const sem = bulkMarkSem.value;
  const batch = bulkMarkBatch.value;

  if (!dept || !sem || !batch)
    return alert('Select department, semester and batch');

  const box = document.getElementById('bulkMarksTable');

  try {

    const res = await apiGetStudentsByClass(dept, sem, batch);

    if (!res.data.length) {
      box.innerHTML = "<p>No students found</p>";
      return;
    }

    let html = `
    <table class="data-table">
      <thead>
        <tr>
          <th>Reg No</th>
          <th>Name</th>
          <th>Internal</th>
          <th>Lab</th>
        </tr>
      </thead>
      <tbody>
    `;

    res.data.forEach(s => {

      html += `
      <tr>
        <td>${s.regNo}</td>
        <td>${s.academic.name}</td>

        <td>
          <input 
            type="number"
            min="0"
            placeholder="Internal"
            data-int="${s.regNo}"
            style="width:70px;padding:4px;border:1px solid #cbd5f5;border-radius:6px"
          >
        </td>

        <td>
          <input 
            type="number"
            min="0"
            placeholder="Lab"
            data-lab="${s.regNo}"
            style="width:70px;padding:4px;border:1px solid #cbd5f5;border-radius:6px"
          >
        </td>

      </tr>
      `;

    });

    html += "</tbody></table>";

    box.innerHTML = html;

  } catch (e) {

    alert("❌ " + e.message);

  }

}

async function saveBulkMarks() {
  const dept = bulkMarkDept.value, sem = bulkMarkSem.value, batch = bulkMarkBatch.value, subject = bulkMarkSubject.value.trim();
  if (!dept || !sem || !batch || !subject) return alert(' Fill all marks details');
  const inputsInt = document.querySelectorAll('#bulkMarksTable input[data-int]');
  const inputsLab = document.querySelectorAll('#bulkMarksTable input[data-lab]');
  if (!inputsInt.length) return alert('Load students first');
  const records = [];
  inputsInt.forEach((inp, i) => {
    const internal = Number(inp.value), lab = Number(inputsLab[i].value);
    if (!isNaN(internal) && !isNaN(lab)) records.push({ regNo: inp.dataset.int, department: dept, semester: sem, batch, subject, internal, lab, total: internal + lab });
  });
  if (!records.length) return alert('No marks entered');
  try { await apiBulkMarks(records); alert(' Bulk marks saved'); } catch (e) { alert(' ' + e.message); }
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
  } catch (e) { alert(' ' + e.message); }
}

async function saveEditedBulkMarks() {
  if (!editableMarksCache.length) return alert('No records loaded');
  try {
    await Promise.all(editableMarksCache.map((m, i) => {
      const internal = Number(document.querySelector(`#editMarksTable input[data-int="${i}"]`).value);
      const lab = Number(document.querySelector(`#editMarksTable input[data-lab="${i}"]`).value);
      return apiUpdateMarks(m._id, { internal, lab });
    }));
    alert(' Marks updated');
  } catch (e) { alert(' ' + e.message); }
}

async function deleteFilteredBulkMarks() {
  if (!confirm('Delete ALL loaded marks records?')) return;
  const ids = editableMarksCache.map(m => m._id);
  try {
    await apiDeleteBulkMarks(ids);
    editableMarksCache = [];
    document.getElementById('editMarksTable').innerHTML = '';
    alert(' Marks deleted');
  } catch (e) { alert(' ' + e.message); }
}

async function addMarks() {

  const regNo = markRegNo.value.trim();
  const department = fMarkDept.value;
  const semester = fMarkSem.value;
  const batch = fMarkBatch.value;
  const subject = markSubject.value.trim();

  const internal = Number(markInternal.value);
  const lab = Number(markLab.value);
  const total = Number(markTotal.value);

  if (!regNo || !department || !semester || !batch || !subject)
    return alert("Fill all fields");

  try {

    await apiAddMarks({
      regNo,
      department,
      semester,
      batch,
      subject,
      internal,
      lab,
      total
    });

    alert("Marks saved");

  } catch (e) {

    alert(e.message);

  }

}
async function exportBulkMarksXLSX() {
  try {
    const res = await apiGetMarks({ dept: bulkMarkDept.value, sem: bulkMarkSem.value, batch: bulkMarkBatch.value, subject: bulkMarkSubject.value });
    if (!res.data.length) return alert('No data');
    const rows = [['Register No','Department','Semester','Batch','Subject','Internal','Lab','Total'], ...res.data.map(m => [m.regNo,m.department,m.semester,m.batch,m.subject,m.internal,m.lab,m.total])];
    const ws = XLSX.utils.aoa_to_sheet(rows), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Bulk Marks');
    XLSX.writeFile(wb, 'bulk_marks.xlsx');
  } catch (e) { alert(' ' + e.message); }
}
async function editAttendanceRecord(id, currentStatus) {

  const newStatus = prompt("Update status (Present / Absent)", currentStatus);

  if (!newStatus) return;

  try {

    await apiUpdateAttendance(id, newStatus);

    alert("Attendance updated");

    showFilteredAttendance();   // reload table

  } catch (e) {

    alert("❌ " + e.message);

  }

}


async function deleteAttendanceRecord(id, btn) {

  if (!confirm("Delete this attendance record?")) return;

  try {

    await apiDeleteAttendance(id);

    const row = btn.closest("tr");
    if (row) row.remove();

    alert("Attendance deleted");

  } catch (e) {

    alert("❌ " + e.message);

  }

}
async function editActivityRecord(id, type, points) {

  const newType = prompt("Activity type", type);
  const newPoints = prompt("Points", points);

  if (!newType || !newPoints) return;

  try {

    await apiUpdateActivity(id, {
      type: newType,
      points: Number(newPoints)
    });

    alert("Activity updated");

    showFilteredActivity();

  } catch (e) {

    alert("❌ " + e.message);

  }

}


async function deleteActivityRecord(id, btn) {

  if (!confirm("Delete this activity record?")) return;

  try {

    await apiDeleteActivity(id);

    const row = btn.closest("tr");
    if (row) row.remove();

    alert("Activity deleted");

  } catch (e) {

    alert("❌ " + e.message);

  }

}
async function editMarksRecord(id, internal, lab) {

  const newInternal = prompt("Internal marks", internal);
  const newLab = prompt("Lab marks", lab);

  if (!newInternal || !newLab) return;

  try {

    await apiUpdateMarks(id, {
      internal: Number(newInternal),
      lab: Number(newLab)
    });

    alert("Marks updated");

    showFilteredMarks();

  } catch (e) {

    alert("❌ " + e.message);

  }

}


async function deleteMarksRecord(id, btn) {

  if (!confirm("Delete this marks record?")) return;

  try {

    await apiDeleteMarks(id);

    const row = btn.closest("tr");
    if (row) row.remove();

    alert("Marks deleted");

  } catch (e) {

    alert("❌ " + e.message);

  }

}
async function loadStudentDashboardStats() {

try {

const attendance = await apiGetMyAttendance()
const activity = await apiGetMyActivity()
const marks = await apiGetMyMarks()

/* Attendance % */
let total = attendance.data.length
let present = attendance.data.filter(a => a.status === "Present").length
let percent = total ? ((present / total) * 100).toFixed(1) : 0

document.getElementById("dashAttendance").textContent = percent + "%"

/* Activity Points */
let points = activity.data.reduce((sum,a)=>sum + (a.points || 0),0)

document.getElementById("dashActivity").textContent = points

/* Average Marks */
let avg = 0

if(marks.data.length){
avg = marks.data.reduce((sum,m)=>sum + (m.total || 0),0) / marks.data.length
}

document.getElementById("dashMarks").textContent = avg.toFixed(1)

}
catch(e){
console.log(e)
}

}
async function approveStudent(id){

await fetch(`http://localhost:5000/api/admin/approve/student/${id}`,{
method:"PUT"
})

renderAdminStudents()

}async function rejectStudent(id){

await fetch(`http://localhost:5000/api/admin/reject/student/${id}`,{
method:"DELETE"
})

renderAdminStudents()

}async function approveTeacher(id){

await fetch(`http://localhost:5000/api/admin/approve/teacher/${id}`,{
method:"PUT"
})

renderAdminTeachers()

}async function rejectTeacher(id){

await fetch(`http://localhost:5000/api/admin/reject/teacher/${id}`,{
method:"DELETE"
})

renderAdminTeachers()

}
/* =========================================================
   NOTICE BOARD  (PUBLIC + AUTHENTICATED)
========================================================= */
async function loadNoticeBoard(filters = {}) {
  const board = document.getElementById('noticeBoard');
  if (!board) return;
  board.innerHTML = '';
  try {
    const res = await apiGetNotices(filters.department, filters.category);
    if (!res.data.length) { board.innerHTML = '<p>No notices available</p>'; return; }
    const role = getCurrentRole();
    sessionStorage.getItem("ROLE");
    const page = document.body.dataset.page || 'public';
    res.data.forEach(n => {
      const div = document.createElement('div');
      div.className = 'notice-card priority-' + n.priority;
      const actions = (page !== 'public' && (role === 'Teacher'))
        ? `<div class="notice-actions"><button onclick="startEditNotice('${n._id}','${encodeURIComponent(n.title)}','${encodeURIComponent(n.content)}','${n.category}','${n.department}',${n.priority})">Edit</button><button onclick="softDeleteNotice('${n._id}')">Delete</button></div>` : '';
    div.innerHTML = `
<h4 class="font-bold text-lg">${n.title}</h4>

<p class="mt-1 text-slate-700">${n.content}</p>

<small class="text-slate-500">
${n.category} | ${n.department} | ${new Date(n.createdAt).toLocaleDateString()}
</small>

${role && role.toLowerCase() === "teacher" ? `
<div class="flex gap-3 mt-4">

<button
onclick="startEditNotice('${n._id}','${encodeURIComponent(n.title)}','${encodeURIComponent(n.content)}','${n.category}','${n.department}',${n.priority})"
class="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">
✏ Edit
</button>

<button
onclick="softDeleteNotice('${n._id}')"
class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">
🗑 Delete
</button>

</div>
` : ''}
`;
      board.appendChild(div);
    });
  } catch (e) { board.innerHTML = '<p>Could not load notices</p>'; }
}

async function addCampusNotice(role) {
  const title = noticeTitle.value.trim(), content = noticeContent.value.trim();
  const category = noticeCategory.value, dept = noticeDept.value, priority = Number(noticePriority.value);
  if (!title || !content) return alert(' Title and content are required');
  try {
    await apiAddNotice({ title, content, category, department: dept, priority });
    clearNoticeForm();
    alert(' Notice published');
    loadNoticeBoard();
  } catch (e) { alert(' ' + e.message); }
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
  } catch (e) { alert(' ' + e.message); }
}

async function softDeleteNotice(id) {
  if (!confirm('Delete this notice?')) return;
  try { await apiDeleteNotice(id); alert('Notice deleted'); loadNoticeBoard(); } catch (e) { alert(' ' + e.message); }
}

function applyNoticeFilters() {
  loadNoticeBoard({ department: filterDept?.value, category: filterCategory?.value });
}

function clearNoticeForm() {
  noticeTitle.value = '';
  noticeContent.value = '';
  noticePriority.value = '1';
}

function checkUrgentAlerts() {
  // Called on page load; notice board loading handles urgent display
  loadNoticeBoard();
}
