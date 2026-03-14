const Student = require('../models/Student');

/* Get own profile (student JWT) */
exports.getMyProfile = async (req, res, next) => {
    try {
        const student = await Student.findById(req.user.id, '-passwordHash');
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        res.json({ success: true, data: student });
    } catch (err) { next(err); }
};

/* Get students by class (teacher JWT) */
exports.getStudentsByClass = async (req, res, next) => {
    try {
        const { dept, sem, batch } = req.query;
        if (!dept || !sem || !batch) return res.status(400).json({ success: false, message: 'dept, sem, and batch required' });

        const students = await Student.find({
            'academic.department': dept.toUpperCase(),
            'academic.semester': sem.toUpperCase(),
            'academic.batch': batch.toUpperCase()
        }, '-passwordHash').sort({ 'academic.regNo': 1 });

        res.json({ success: true, data: students });
    } catch (err) { next(err); }
};
