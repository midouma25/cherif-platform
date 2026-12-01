require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const contentRoutes = require('./routes/contentRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('🚨 خطأ قاتل: تأكد من تعريف MONGO_URI و JWT_SECRET داخل ملف .env');
    process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to XERIV Database (MongoDB)'))
  .catch((err) => console.error('❌ MongoDB Error:', err.message));

app.use('/api/auth', authRoutes);
app.use('/api', contentRoutes);
app.use('/api/superadmin', superAdminRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`🚀 XERIV Sovereign Backend running on port ${PORT}`);
});