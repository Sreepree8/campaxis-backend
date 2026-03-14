const Attendance = require('../models/Attendance');

/* Add single attendance record (teacher) */
exports.addAttendance = async (req, res, next) => {
    try {
        const record = await Attendance.create(req.body);
        res.status(201).json({ success: true, data: record });
    } catch (err) { next(err); }
};

/* Bulk add attendance (teacher) */
exports.bulkAddAttendance = async (req, res, next) => {
    try {
        const { records } = req.body;
        if (!Array.isArray(records) || records.length === 0) {
            return res.status(400).json({ success: false, message: 'records array required' });
        }
        const saved = await Attendance.insertMany(records);
        res.status(201).json({ success: true, count: saved.length, data: saved });
    } catch (err) { next(err); }
};

/* Get attendance with filters (teacher) */
exports.getAttendance = async (req, res, next) => {
    try {
        const filter = {};
        const { dept, sem, batch, date, period, regNo, status } = req.query;
        if (dept) filter.department = dept;
        if (sem) filter.semester = sem;
        if (batch) filter.batch = batch;
        if (date) filter.date = date;
        if (period) filter.period = period;
        if (regNo) filter.regNo = regNo;
        if (status) filter.status = status;

        const records = await Attendance.find(filter).sort({ regNo: 1 });
        res.json({ success: true, count: records.length, data: records });
    } catch (err) { next(err); }
};

/* Get own attendance (student) */
exports.getMyAttendance = async (req, res, next) => {
    try {
        const student = await require('../models/Student').findById(req.user.id);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        const status = req.query.status;
        const filter = { regNo: student.regNo };
        if (status && status !== 'All') filter.status = status;
        const records = await Attendance.find(filter);
        res.json({ success: true, data: records });
    } catch (err) { next(err); }
};

/* Update attendance status (teacher) */
exports.updateAttendance = async (req, res, next) => {
    try {
        const record = await Attendance.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true, runValidators: true }
        );
        if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
        res.json({ success: true, data: record });
    } catch (err) { next(err); }
};

/* Delete single attendance (teacher) */
exports.deleteAttendance = async (req, res, next) => {
    try {
        await Attendance.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Attendance deleted' });
    } catch (err) { next(err); }
};

/* Delete filtered bulk (teacher) */
exports.deleteBulkAttendance = async (req, res, next) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids)) return res.status(400).json({ success: false, message: 'ids array required' });
        await Attendance.deleteMany({ _id: { $in: ids } });
        res.json({ success: true, message: 'Records deleted' });
    } catch (err) { next(err); }
};
