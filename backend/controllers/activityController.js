const Activity = require('../models/Activity');

exports.addActivity = async (req, res, next) => {
    try {
        const record = await Activity.create(req.body);
        res.status(201).json({ success: true, data: record });
    } catch (err) { next(err); }
};

exports.bulkAddActivity = async (req, res, next) => {
    try {
        const { records } = req.body;
        if (!Array.isArray(records) || records.length === 0) {
            return res.status(400).json({ success: false, message: 'records array required' });
        }
        const saved = await Activity.insertMany(records);
        res.status(201).json({ success: true, count: saved.length, data: saved });
    } catch (err) { next(err); }
};

exports.getActivity = async (req, res, next) => {
    try {
        const filter = {};
        const { dept, sem, batch, regNo, date } = req.query;
        if (dept) filter.department = dept;
        if (sem) filter.semester = sem;
        if (batch) filter.batch = batch;
        if (regNo) filter.regNo = regNo;
        if (date) filter.date = date;
        const records = await Activity.find(filter).sort({ date: -1 });
        res.json({ success: true, count: records.length, data: records });
    } catch (err) { next(err); }
};

exports.getMyActivity = async (req, res, next) => {
    try {
        const student = await require('../models/Student').findById(req.user.id);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        const minPoints = Number(req.query.minPoints) || 0;
        let filter = { regNo: student.regNo };
        let records = await Activity.find(filter);
        if (minPoints > 0) records = records.filter(a => a.points >= minPoints);
        res.json({ success: true, data: records });
    } catch (err) { next(err); }
};

exports.updateActivity = async (req, res, next) => {
    try {
        const record = await Activity.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
        res.json({ success: true, data: record });
    } catch (err) { next(err); }
};

exports.deleteActivity = async (req, res, next) => {
    try {
        await Activity.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Activity deleted' });
    } catch (err) { next(err); }
};

exports.deleteBulkActivity = async (req, res, next) => {
    try {
        const { ids } = req.body;
        if (!Array.isArray(ids)) return res.status(400).json({ success: false, message: 'ids array required' });
        await Activity.deleteMany({ _id: { $in: ids } });
        res.json({ success: true, message: 'Records deleted' });
    } catch (err) { next(err); }
};
