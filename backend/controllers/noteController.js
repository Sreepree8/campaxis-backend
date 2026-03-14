const Note = require('../models/Note');
const Student = require('../models/Student');

const getRegNo = async (userId) => {
    const s = await Student.findById(userId);
    return s ? s.regNo : null;
};

exports.getNotes = async (req, res, next) => {
    try {
        const regNo = await getRegNo(req.user.id);
        if (!regNo) return res.status(404).json({ success: false, message: 'Student not found' });
        const notes = await Note.find({ regNo }).sort({ date: -1 });
        res.json({ success: true, data: notes });
    } catch (err) { next(err); }
};

exports.addNote = async (req, res, next) => {
    try {
        const regNo = await getRegNo(req.user.id);
        if (!regNo) return res.status(404).json({ success: false, message: 'Student not found' });
        const { category, text } = req.body;
        if (!text) return res.status(400).json({ success: false, message: 'Note text required' });
        const note = await Note.create({ regNo, category, text });
        res.status(201).json({ success: true, data: note });
    } catch (err) { next(err); }
};

exports.updateNote = async (req, res, next) => {
    try {
        const regNo = await getRegNo(req.user.id);
        if (!regNo) return res.status(404).json({ success: false, message: 'Student not found' });
        const note = await Note.findOneAndUpdate(
            { _id: req.params.id, regNo },
            { ...req.body, date: Date.now() },
            { new: true }
        );
        if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
        res.json({ success: true, data: note });
    } catch (err) { next(err); }
};

exports.deleteNote = async (req, res, next) => {
    try {
        const regNo = await getRegNo(req.user.id);
        if (!regNo) return res.status(404).json({ success: false, message: 'Student not found' });
        await Note.findOneAndDelete({ _id: req.params.id, regNo });
        res.json({ success: true, message: 'Note deleted' });
    } catch (err) { next(err); }
};
