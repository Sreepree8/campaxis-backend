async function filterAttendance(){

const date = document.getElementById("fAttDate")?.value
const period = document.getElementById("fAttPeriod")?.value

try{

const res = await apiGetAttendance({
date:date,
period:period
})

renderAttendanceTable(res.data)

}catch(e){

alert("❌ "+e.message)

}

}async function viewWholeClassAttendance(){

try{

const res = await apiGetAttendance({})

renderAttendanceTable(res.data)

}catch(e){

alert("❌ "+e.message)

}

}async function viewTodayAttendance(){

const today = new Date().toISOString().slice(0,10)

try{

const res = await apiGetAttendance({date:today})

renderAttendanceTable(res.data)

}catch(e){

alert("❌ "+e.message)

}

}function renderAttendanceTable(data){

const box = document.getElementById("attendanceView")

if(!box) return

if(!data.length){

box.innerHTML = "No attendance records"
return

}

let html = `
<table class="data-table">

<tr>
<th>Reg No</th>
<th>Subject</th>
<th>Date</th>
<th>Period</th>
<th>Status</th>
<th>Actions</th>
</tr>
`

data.forEach(a=>{

html += `
<tr>

<td>${a.regNo}</td>
<td>${a.subject}</td>
<td>${a.date}</td>
<td>${a.period}</td>
<td>${a.status}</td>

<td>

<button onclick="editAttendance('${a._id}','${a.status}')">✏️</button>

<button onclick="deleteAttendance('${a._id}',this)">🗑</button>

</td>

</tr>
`

})

html += "</table>"

box.innerHTML = html

}async function editAttendance(id,status){

const newStatus = prompt("Update status (Present / Absent)",status)

if(!newStatus) return

try{

await apiUpdateAttendance(id,newStatus)

alert("Attendance updated")

filterAttendance()

}catch(e){

alert("❌ "+e.message)

}

}async function deleteAttendance(id,btn){

if(!confirm("Delete this attendance?")) return

try{

await apiDeleteAttendance(id)

btn.closest("tr").remove()

}catch(e){

alert("❌ "+e.message)

}

}
async function filterActivity(){

const regNo = document.getElementById("fActRegNo")?.value
const date = document.getElementById("fActDate")?.value

try{

const res = await apiGetActivity({
regNo:regNo,
date:date
})

renderActivityTable(res.data)

}catch(e){

alert("❌ "+e.message)

}

}async function viewClassActivity(){

const res = await apiGetActivity({})

renderActivityTable(res.data)

}function renderActivityTable(data){

const box = document.getElementById("activityView")

if(!box) return

if(!data.length){

box.innerHTML = "No activity records"
return

}

let html = `
<table class="data-table">

<tr>
<th>Reg No</th>
<th>Activity</th>
<th>Points</th>
<th>Date</th>
<th>Actions</th>
</tr>
`

data.forEach(a=>{

html += `
<tr>

<td>${a.regNo}</td>
<td>${a.type}</td>
<td>${a.points}</td>
<td>${a.date}</td>

<td>

<button onclick="editActivity('${a._id}','${a.type}','${a.points}')">✏️</button>

<button onclick="deleteActivity('${a._id}',this)">🗑</button>

</td>

</tr>
`

})

html += "</table>"

box.innerHTML = html

}async function editActivity(id,type,points){

const newType = prompt("Activity Type",type)
const newPoints = prompt("Points",points)

if(!newType || !newPoints) return

try{

await apiUpdateActivity(id,{
type:newType,
points:Number(newPoints)
})

alert("Activity updated")

filterActivity()

}catch(e){

alert("❌ "+e.message)

}

}async function deleteActivity(id,btn){

if(!confirm("Delete this activity?")) return

try{

await apiDeleteActivity(id)

btn.closest("tr").remove()

}catch(e){

alert("❌ "+e.message)

}

}
async function filterMarks(){

const regNo = document.getElementById("fMarkRegNo")?.value
const subject = document.getElementById("fMarkSubject")?.value

try{

const res = await apiGetMarks({
regNo:regNo,
subject:subject
})

renderMarksTable(res.data)

}catch(e){

alert("❌ "+e.message)

}

}async function viewClassMarks(){

const res = await apiGetMarks({})

renderMarksTable(res.data)

}function renderMarksTable(data){

const box = document.getElementById("marksView")

if(!box) return

if(!data.length){

box.innerHTML = "No marks records"
return

}

let html = `
<table class="data-table">

<tr>
<th>Reg No</th>
<th>Subject</th>
<th>Internal</th>
<th>Lab</th>
<th>Total</th>
<th>Actions</th>
</tr>
`

data.forEach(m=>{

html += `
<tr>

<td>${m.regNo}</td>
<td>${m.subject}</td>
<td>${m.internal}</td>
<td>${m.lab}</td>
<td>${m.total}</td>

<td>

<button onclick="editMarks('${m._id}',${m.internal},${m.lab})">✏️</button>

<button onclick="deleteMarks('${m._id}',this)">🗑</button>

</td>

</tr>
`

})

html += "</table>"

box.innerHTML = html

}async function editMarks(id,internal,lab){

const newInternal = prompt("Internal Marks",internal)
const newLab = prompt("Lab Marks",lab)

if(!newInternal || !newLab) return

try{

await apiUpdateMarks(id,{
internal:Number(newInternal),
lab:Number(newLab)
})

alert("Marks updated")

filterMarks()

}catch(e){

alert("❌ "+e.message)

}

}async function deleteMarks(id,btn){

if(!confirm("Delete this marks record?")) return

try{

await apiDeleteMarks(id)

btn.closest("tr").remove()

}catch(e){

alert("❌ "+e.message)

}

}
async function showFilteredAttendance(){

try{

const dept = document.getElementById("fAttDept")?.value || "";
const sem = document.getElementById("fAttSem")?.value || "";
const batch = document.getElementById("fAttBatch")?.value || "";
const subject = document.getElementById("attSubject")?.value?.trim() || "";
const date = document.getElementById("attDate")?.value || "";
const period = document.getElementById("attPeriod")?.value?.trim() || "";

const res = await apiGetAttendance({dept,sem,batch,subject,date,period});

renderTable(
"attendanceTable",
[
{label:"Reg No",key:"regNo"},
{label:"Subject",key:"subject"},
{label:"Date",key:"date"},
{label:"Period",key:"period"},
{label:"Status",key:"status"}
],
res.data
);

}catch(e){

alert("❌ "+e.message)

}

}
async function showFilteredActivity(){

try{

const dept = document.getElementById("fActDept")?.value || "";
const sem = document.getElementById("fActSem")?.value || "";
const batch = document.getElementById("fActBatch")?.value || "";
const type = document.getElementById("actType")?.value?.trim() || "";
const date = document.getElementById("actDate")?.value || "";

const res = await apiGetActivity({dept,sem,batch,type,date});

renderTable(
"activityTable",
[
{label:"Reg No",key:"regNo"},
{label:"Activity",key:"type"},
{label:"Points",key:"points"},
{label:"Date",key:"date"}
],
res.data
);

}catch(e){

alert("❌ "+e.message)

}

}
async function showFilteredMarks(){

try{

const dept = document.getElementById("fMarkDept")?.value || "";
const sem = document.getElementById("fMarkSem")?.value || "";
const batch = document.getElementById("fMarkBatch")?.value || "";
const subject = document.getElementById("markSubject")?.value?.trim() || "";

const res = await apiGetMarks({dept,sem,batch,subject});

renderTable(
"marksTable",
[
{label:"Reg No",key:"regNo"},
{label:"Subject",key:"subject"},
{label:"Internal",key:"internal"},
{label:"Lab",key:"lab"},
{label:"Total",key:"total"}
],
res.data
);

}catch(e){

alert("❌ "+e.message)

}

}
async function viewPeriodAttendance(){

const period = document.getElementById("fAttPeriod")?.value;
const date = document.getElementById("fAttDate")?.value;

if(!period) return alert("Enter period");

try{

const res = await apiGetAttendance({
date: date,
period: period
});

renderAttendanceTable(res.data);

}catch(e){

alert("❌ " + e.message);

}

}
async function viewStudentActivity(){

const regNo = document.getElementById("fActRegNo")?.value?.trim();

if(!regNo) return alert("Enter Register Number");

try{

const res = await apiGetActivity({regNo:regNo});

renderActivityTable(res.data);

}catch(e){

alert("❌ "+e.message);

}

}
async function viewActivityByDate(){

const date = document.getElementById("fActDate")?.value;

if(!date) return alert("Select Date");

try{

const res = await apiGetActivity({date:date});

renderActivityTable(res.data);

}catch(e){

alert("❌ "+e.message);

}

}
async function viewStudentMarks(){

const regNo = document.getElementById("fMarkRegNo")?.value?.trim();

if(!regNo) return alert("Enter Register Number");

try{

const res = await apiGetMarks({regNo:regNo});

renderMarksTable(res.data);

}catch(e){

alert("❌ "+e.message);

}

}
async function viewSubjectMarks(){

const subject = document.getElementById("fMarkSubject")?.value?.trim();

if(!subject) return alert("Enter Subject");

try{

const res = await apiGetMarks({subject:subject});

renderMarksTable(res.data);

}catch(e){

alert("❌ "+e.message);

}

}
async function viewSubjectMarks(){

const subject = document.getElementById("fMarkSubject")?.value?.trim();

if(!subject) return alert("Enter Subject");

try{

const res = await apiGetMarks({subject:subject});

renderMarksTable(res.data);

}catch(e){

alert("❌ "+e.message);

}

}
