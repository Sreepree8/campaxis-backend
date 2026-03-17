const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const activityRoutes = require('./routes/activityRoutes');
const marksRoutes = require('./routes/marksRoutes');
const skillRoutes = require('./routes/skillRoutes');
const noteRoutes = require('./routes/noteRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const adminRoutes = require("./routes/adminRoutes")
const approvalRoutes = require("./routes/approvalRoutes")

// Connect to MongoDB
connectDB();

const app = express();

// ── CORS ─────────────────────────────────────────────────────────────
app.use(cors({
  origin: function(origin, callback){
    callback(null, true)   // 🔥 allow all safely (best for now)
  },
  credentials: true,
  methods: ['GET','POST','PUT','DELETE'],
  allowedHeaders: ['Content-Type','Authorization','X-Admin-Password']
}));

// ── BODY PARSING ──────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── LOGGING ───────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') {
    app.use(morgan('dev'));
}

// ── RATE LIMITING ─────────────────────────────────────────────────────
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 min
    max: 300,
    message: { success: false, message: 'Too many requests, please try again later' }
});
app.use('/api', limiter);

// ── STATIC UPLOADS ────────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── HEALTH CHECK ──────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ── API ROUTES ────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/admin', adminRoutes)
app.use("/api/admin",approvalRoutes)
// ── 404 HANDLER ───────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ── GLOBAL ERROR HANDLER ──────────────────────────────────────────────
app.use(errorHandler);

// ── START SERVER ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 CAMPAXIS server running on http://localhost:${PORT}`);
    console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
