const Skill = require('../models/Skill');
const Student = require('../models/Student');

const getRegNo = async (userId) => {
    const s = await Student.findById(userId);
    return s ? s.regNo : null;
};

exports.getSkills = async (req, res, next) => {
    try {
        const regNo = await getRegNo(req.user.id);
        if (!regNo) return res.status(404).json({ success: false, message: 'Student not found' });
        const doc = await Skill.findOne({ regNo });
        res.json({ success: true, data: doc ? doc.skills : [] });
    } catch (err) { next(err); }
};

exports.addSkill = async (req, res, next) => {
    try {
        const regNo = await getRegNo(req.user.id);
        if (!regNo) return res.status(404).json({ success: false, message: 'Student not found' });
        const { name, usage, projects, career } = req.body;
        if (!name) return res.status(400).json({ success: false, message: 'Skill name required' });
        const newSkill = {
            name,
            usage: usage || 'Used in real engineering systems',
            projects: projects || 'Mini / Major project potential',
            career: career || 'Relevant in industry roles'
        };
        const doc = await Skill.findOneAndUpdate(
            { regNo },
            { $push: { skills: newSkill } },
            { upsert: true, new: true }
        );
        res.status(201).json({ success: true, data: doc.skills });
    } catch (err) { next(err); }
};

exports.updateSkill = async (req, res, next) => {
    try {
        const regNo = await getRegNo(req.user.id);
        if (!regNo) return res.status(404).json({ success: false, message: 'Student not found' });
        const index = parseInt(req.params.index);
        const doc = await Skill.findOne({ regNo });
        if (!doc || !doc.skills[index]) return res.status(404).json({ success: false, message: 'Skill not found' });
        Object.assign(doc.skills[index], req.body);
        doc.markModified('skills');
        await doc.save();
        res.json({ success: true, data: doc.skills });
    } catch (err) { next(err); }
};

exports.deleteSkill = async (req, res, next) => {
    try {
        const regNo = await getRegNo(req.user.id);
        if (!regNo) return res.status(404).json({ success: false, message: 'Student not found' });
        const index = parseInt(req.params.index);
        const doc = await Skill.findOne({ regNo });
        if (!doc || !doc.skills[index]) return res.status(404).json({ success: false, message: 'Skill not found' });
        doc.skills.splice(index, 1);
        doc.markModified('skills');
        await doc.save();
        res.json({ success: true, data: doc.skills });
    } catch (err) { next(err); }
};
