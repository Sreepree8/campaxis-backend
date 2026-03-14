const Teacher = require('../models/Teacher');

/* Get own profile (teacher JWT) */
exports.getMyProfile = async (req, res, next) => {
    try {
        const teacher = await Teacher.findById(req.user.id, '-passwordHash');
        if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });
        res.json({ success: true, data: teacher });
    } catch (err) { next(err); }
};
