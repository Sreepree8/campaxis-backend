const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    regNo: { type: String, required: true, unique: true, trim: true },
    academic: {
        name: { type: String, required: true, trim: true },
        department: { type: String, required: true, trim: true },
        semester: { type: String, required: true, trim: true },
        batch: { type: String, required: true, trim: true },
        qualification: { type: String, default: '', trim: true }
    },
    personal: {
        father: { type: String, default: '' },
        mother: { type: String, default: '' },
        notes: { type: String, default: '' }
    },
    address: {
        district: { type: String, default: '' },
        address: { type: String, default: '' },
        state: { type: String, default: '' },
        pin: { type: String, default: '' }
    },
    emergency: {
        contact: { type: String, default: '' },
        blood: { type: String, default: '' },
        medical: { type: String, default: '' }
    },
    passwordHash: { type: String, required: true },
    status:{
 type:String,
 default:"pending"
}
}, { timestamps: true });

module.exports = mongoose.model('Student', StudentSchema);
