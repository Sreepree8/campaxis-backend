const mongoose = require('mongoose');

const SkillItemSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    usage: { type: String, default: 'Used in real engineering systems' },
    projects: { type: String, default: 'Mini / Major project potential' },
    career: { type: String, default: 'Relevant in industry roles' }
}, { _id: false });

const SkillSchema = new mongoose.Schema({
    regNo: { type: String, required: true, unique: true, trim: true },
    skills: [SkillItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('Skill', SkillSchema);
