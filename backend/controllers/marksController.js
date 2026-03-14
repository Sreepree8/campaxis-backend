const Marks = require('../models/Marks');

exports.addMarks = async (req, res, next) => {
    try {
        const record = await Marks.create(req.body);
        res.status(201).json({ success: true, data: record });
    } catch (err) { next(err); }
};

exports.bulkAddMarks = async (req, res, next) => {
    try {
        const { records } = req.body;
        if (!Array.isArray(records) || records.length === 0) {
            return res.status(400).json({ success: false, message: 'records array required' });
        }
        // Calculate total for each
        const withTotal = records.map(r => ({
            ...r,
            total: (Number(r.internal) || 0) + (Number(r.lab) || 0)
        }));
        const saved = await Marks.insertMany(withTotal);
        res.status(201).json({ success: true, count: saved.length, data: saved });
    } catch (err) { next(err); }
};

exports.getMarks = async (req, res, next) => {
    try {
        const filter = {};
        const { dept, sem, batch, regNo, subject } = req.query;
        if (dept) filter.department = dept;
        if (sem) filter.semester = sem;
        if (batch) filter.batch = batch;
        if (regNo) filter.regNo = regNo;
        if (subject) filter.subject = subject;
        const records = await Marks.find(filter).sort({ regNo: 1 });
        res.json({ success: true, count: records.length, data: records });
    } catch (err) { next(err); }
};

exports.getMyMarks = async (req, res, next) => {
    try {
        const student = await require('../models/Student').findById(req.user.id);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        const filter = { regNo: student.regNo };
        const subject = req.query.subject;
        if (subject) filter.subject = { $regex: subject, $options: 'i' };
        const records = await Marks.find(filter);
        res.json({ success: true, data: records });
    } catch (err) { next(err); }
};

exports.updateMarks = async (req, res, next) => {
    try {
        const { internal, lab } = req.body;
        const total = (Number(internal) || 0) + (Number(lab) || 0);
        const record = await Marks.findByIdAndUpdate(
            req.params.id,
            { internal, lab, total },
            { new: true, runValidators: true }
        );
        if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
        res.json({ success: true, data: record });
    } catch (err) { next(err); }
};

exports.deleteMarks = async (req, res, next) => {
    try {
        await Marks.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Marks deleted' });
    } catch (err) { next(err); }
};

exports.deleteBulkMarks = async (req, res, next) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids)) return res.status(400).json({ success: false, message: 'ids array required' });
        await Marks.deleteMany({ _id: { $in: ids } });
        res.json({ success: true, message: 'Records deleted' });
    } catch (err) { next(err); }
};
