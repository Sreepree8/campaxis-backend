const router = require('express').Router();
const {
    registerStudent, loginStudent, resetStudentPassword,
    registerTeacher, loginTeacher, resetTeacherPassword
} = require('../controllers/authController');

// Student auth
router.post('/student/register', registerStudent);
router.post('/student/login', loginStudent);
router.post('/student/reset-password', resetStudentPassword);

// Teacher auth
router.post('/teacher/register', registerTeacher);
router.post('/teacher/login', loginTeacher);
router.post('/teacher/reset-password', resetTeacherPassword);

module.exports = router;
