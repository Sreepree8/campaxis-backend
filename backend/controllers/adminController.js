const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

/* Get all students - Admin only (teacher must provide admin password in header) */
exports.getAllStudents = async (req, res, next) => {
    try {
        const adminPass = req.headers['x-admin-password'];
        if (adminPass !== process.env.ADMIN_PASSWORD) {
            return res.status(403).json({ success: false, message: 'Admin password incorrect' });
        }
        const students = await Student.find({}, '-passwordHash');
        res.json({ success: true, data: students });
    } catch (err) { next(err); }
};

/* Get all teachers - Admin only */
exports.getAllTeachers = async (req, res, next) => {
    try {
        const adminPass = req.headers['x-admin-password'];
        if (adminPass !== process.env.ADMIN_PASSWORD) {
            return res.status(403).json({ success: false, message: 'Admin password incorrect' });
        }
        const teachers = await Teacher.find({}, '-passwordHash');
        res.json({ success: true, data: teachers });
    } catch (err) { next(err); }
};

/* Verify admin password */
exports.adminLogin = async (req, res, next) => {
    try {
        const { password } = req.body;
        if (password !== process.env.ADMIN_PASSWORD) {
            return res.status(403).json({ success: false, message: 'Invalid admin password' });
        }
        res.json({ success: true, message: 'Admin access granted' });
    } catch (err) { next(err); }
};
