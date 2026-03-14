const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
    regNo: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    batch: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    period: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Present', 'Absent'], required: true }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
