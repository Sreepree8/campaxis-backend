const mongoose = require('mongoose');

const NoticeSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    category: {
        type: String,
        enum: ['Exam', 'Event', 'Urgent', 'Circular', 'Admin'],
        default: 'Circular'
    },
    department: {
        type: String,
        enum: ['All', 'Computer', 'Civil'],
        default: 'All'
    },
    postedByRole: {
        type: String,
        enum: ['Principal', 'Office', 'ExamCell', 'Teacher', 'Student'],
        default: 'Teacher'
    },
    priority: { type: Number, min: 1, max: 3, default: 1 },
    deleted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notice', NoticeSchema);
