const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
    regNo: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    batch: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    points: { type: Number, required: true, min: 1 },
    date: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Activity', ActivitySchema);
