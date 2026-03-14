const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

const isValidPassword = (pw) => /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(pw);

const signToken = (id, role) =>
    jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

/* ========== STUDENT ========== */
exports.registerStudent = async (req, res, next) => {
    try {
        const { regNo, academic, personal, address, emergency, password } = req.body;
        if (!regNo || !password) return res.status(400).json({ success: false, message: 'regNo and password required' });
        if (!isValidPassword(password)) return res.status(400).json({ success: false, message: 'Password must have 8+ chars, 1 uppercase, 1 number, 1 symbol' });

        const exists = await Student.findOne({ regNo });
        if (exists) return res.status(409).json({ success: false, message: 'Student already registered' });

        const passwordHash = await bcrypt.hash(password, 12);
        const student = await Student.create({ regNo, academic, personal, address, emergency, passwordHash });

        res.status(201).json({ success: true, message: 'Student registered successfully', data: { regNo: student.regNo } });
    } catch (err) { next(err); }
};

exports.loginStudent = async (req, res, next) => {
    try {
        const { regNo, password } = req.body;
        if (!regNo || !password) return res.status(400).json({ success: false, message: 'regNo and password required' });

        const student = await Student.findOne({ regNo });
        if (!student) return res.status(401).json({ success: false, message: 'Invalid credentials' });
        if(student.status !== "approved"){
 return res.status(403).json({
  success:false,
  message:"Account waiting for approval"
 })
}

        const match = await bcrypt.compare(password, student.passwordHash);
        if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const token = signToken(student._id.toString(), 'student');
        const profile = {
            regNo: student.regNo,
            academic: student.academic,
            personal: student.personal,
            address: student.address,
            emergency: student.emergency
        };

        res.json({ success: true, token, user: profile });
    } catch (err) { next(err); }
};

exports.resetStudentPassword = async (req, res, next) => {
    try {
        const { regNo, name, newPassword } = req.body;
        const student = await Student.findOne({ regNo });
        if (!student || student.academic.name.toLowerCase() !== name.toLowerCase()) {
            return res.status(400).json({ success: false, message: 'Verification failed' });
        }
        if (!isValidPassword(newPassword)) return res.status(400).json({ success: false, message: 'Password strength insufficient' });
        student.passwordHash = await bcrypt.hash(newPassword, 12);
        await student.save();
        res.json({ success: true, message: 'Password reset successful' });
    } catch (err) { next(err); }
};

/* ========== TEACHER ========== */
exports.registerTeacher = async (req, res, next) => {
    try {
        const { teacherId, basic, emergency, password } = req.body;
        if (!teacherId || !password) return res.status(400).json({ success: false, message: 'teacherId and password required' });
        if (!isValidPassword(password)) return res.status(400).json({ success: false, message: 'Password must have 8+ chars, 1 uppercase, 1 number, 1 symbol' });

        const exists = await Teacher.findOne({ teacherId });
        if (exists) return res.status(409).json({ success: false, message: 'Teacher ID already registered' });

        const passwordHash = await bcrypt.hash(password, 12);
        await Teacher.create({ teacherId, basic, emergency, passwordHash });

        res.status(201).json({ success: true, message: 'Teacher registered successfully' });
    } catch (err) { next(err); }
};

exports.loginTeacher = async (req, res, next) => {
    try {
        const { teacherId, password } = req.body;
        if (!teacherId || !password) return res.status(400).json({ success: false, message: 'teacherId and password required' });

        const teacher = await Teacher.findOne({ teacherId });
        if (!teacher) return res.status(401).json({ success: false, message: 'Invalid credentials' });
	if(teacher.status !== "approved"){
 return res.status(403).json({
  success:false,
  message:"Account waiting for approval"
 })
}
        const match = await bcrypt.compare(password, teacher.passwordHash);
        if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const token = signToken(teacher._id.toString(), 'teacher');
        const profile = {
            teacherId: teacher.teacherId,
            ...teacher.basic.toObject(),
            ...teacher.emergency.toObject()
        };

        res.json({ success: true, token, user: profile });
    } catch (err) { next(err); }
};

exports.resetTeacherPassword = async (req, res, next) => {
    try {
        const { teacherId, name, dept, newPassword } = req.body;
        const teacher = await Teacher.findOne({ teacherId });
        if (!teacher || teacher.basic.name.toLowerCase() !== name.toLowerCase() || teacher.basic.dept !== dept) {
            return res.status(400).json({ success: false, message: 'Verification failed' });
        }
        if (!isValidPassword(newPassword)) return res.status(400).json({ success: false, message: 'Password strength insufficient' });
        teacher.passwordHash = await bcrypt.hash(newPassword, 12);
        await teacher.save();
        res.json({ success: true, message: 'Password reset successful' });
    } catch (err) { next(err); }
};
