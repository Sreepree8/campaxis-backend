const router = require('express').Router();
const { protect, requireRole } = require('../middleware/authMiddleware');
const { getMyProfile } = require('../controllers/teacherController');
const { adminLogin, getAllStudents, getAllTeachers } = require('../controllers/adminController');
const Teacher = require('../models/Teacher');
// Teacher profile
router.get('/me', protect, requireRole('teacher'), getMyProfile);
router.put("/update-profile", protect, requireRole("teacher"), async (req,res)=>{
try{

const teacherId=req.user?.id||req.user?._id

const teacher=await Teacher.findByIdAndUpdate(
teacherId,
{
$set:{
name:req.body.name,
"basic.dept":req.body.dept,
role:req.body.role,
qualification:req.body.qualification,
contact:req.body.contact,
blood:req.body.blood
}
},
{new:true}
)

res.json({
success:true,
teacher
})

}catch(err){

res.status(500).json({
success:false,
message:err.message
})

}
})
// Admin panel (teacher must provide X-Admin-Password header)
router.post('/admin/login', protect, requireRole('teacher'), adminLogin);
router.get('/admin/students', protect, requireRole('teacher'), getAllStudents);
router.get('/admin/teachers', protect, requireRole('teacher'), getAllTeachers);

module.exports = router;
