const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
    regNo: { type: String, required: true, trim: true },
    category: { type: String, default: 'Academic' },
    text: { type: String, required: true },
    date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Note', NoteSchema);
