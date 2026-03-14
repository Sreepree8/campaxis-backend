const mongoose = require('mongoose');

const TeacherSchema = new mongoose.Schema({
    teacherId: { type: String, required: true, unique: true, trim: true },
    basic: {
        name: { type: String, required: true, trim: true },
        dept: { type: String, required: true, trim: true },
        role: { type: String, default: '' },
        qualification: { type: String, default: '' }
    },
    emergency: {
        contact: { type: String, default: '' },
        blood: { type: String, default: '' }
    },
    passwordHash: { type: String, required: true },
    role:{
 type:String,
 default:"teacher"
},
status:{
 type:String,
 default:"pending"
}
}, { timestamps: true });

module.exports = mongoose.model('Teacher', TeacherSchema);
