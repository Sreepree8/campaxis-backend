const mongoose = require('mongoose');

const MarksSchema = new mongoose.Schema({
    regNo: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    batch: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    internal: { type: Number, required: true, default: 0 },
    lab: { type: Number, required: true, default: 0 },
    total: { type: Number }
}, { timestamps: true });

// Auto-compute total before save
MarksSchema.pre('save', function () {
    this.total = (this.internal || 0) + (this.lab || 0);
});

module.exports = mongoose.model('Marks', MarksSchema);
