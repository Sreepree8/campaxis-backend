console.log("Teacher admin script loaded");
function renderAdminStudents(data){

const box = document.getElementById("adminStudents")

if(!data.length){

box.innerHTML="No students"
return

}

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

html += `
<tr>

<td>${s.regNo}</td>
<td>${s.academic?.name}</td>
<td>${s.academic?.department}</td>
<td>${s.academic?.semester}${s.academic?.batch}</td>

<td>

<button onclick="editStudent('${s._id}')">✏️</button>

<button onclick="deleteStudent('${s._id}',this)">🗑</button>

</td>

</tr>
`

})

html += "</table>"

box.innerHTML = html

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

loadAdminStudents()

}
catch(e){

alert("❌ "+e.message)

}

}function renderAdminTeachers(data){

const box = document.getElementById("adminTeachers")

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

html += `
<tr>

<td>${t.teacherId}</td>
<td>${t.basic?.name}</td>
<td>${t.basic?.dept}</td>

<td>

<button onclick="editTeacher('${t._id}')">✏️</button>

<button onclick="deleteTeacher('${t._id}',this)">🗑</button>

</td>

</tr>
`

})

html += "</table>"

box.innerHTML = html

}async function deleteTeacher(id,btn){

if(!confirm("Delete this teacher?")) return

try{

await apiDeleteTeacher(id)

btn.closest("tr").remove()

alert("Teacher deleted")

}
catch(e){

alert("❌ "+e.message)

}

}async function editTeacher(id){

const name = prompt("Teacher name")
const dept = prompt("Department")
const role = prompt("Role")

if(!name || !dept || !role) return

try{

await apiUpdateTeacher(id,{
basic:{
name:name,
dept:dept,
role:role
}
})

alert("Teacher updated")

loadAdminTeachers()

}
catch(e){

alert("❌ "+e.message)

}

}

