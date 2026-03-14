const Notice = require('../models/Notice');

/* Public: get all notices with optional filter */
exports.getNotices = async (req, res, next) => {
    try {
        const filter = { deleted: false };
        const { dept, category } = req.query;
        if (dept) filter.$or = [{ department: dept }, { department: 'All' }];
        if (category) filter.category = category;

        const notices = await Notice.find(filter).sort({ priority: -1, createdAt: -1 });
        res.json({ success: true, data: notices });
    } catch (err) { next(err); }
};

/* Publish a notice (teacher or student JWT) */
exports.addNotice = async (req, res, next) => {
    try {
        const { title, content, category, department, priority } = req.body;
        if (!title || !content) return res.status(400).json({ success: false, message: 'Title and content required' });
        const role = req.user.role === 'teacher' ? 'Teacher' : 'Student';
        const notice = await Notice.create({ title, content, category, department, priority, postedByRole: role });
        res.status(201).json({ success: true, data: notice });
    } catch (err) { next(err); }
};

/* Edit notice */
exports.updateNotice = async (req, res, next) => {
    try {
        const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
        res.json({ success: true, data: notice });
    } catch (err) { next(err); }
};

/* Soft delete */
exports.deleteNotice = async (req, res, next) => {
    try {
        await Notice.findByIdAndUpdate(req.params.id, { deleted: true });
        res.json({ success: true, message: 'Notice deleted' });
    } catch (err) { next(err); }
};
