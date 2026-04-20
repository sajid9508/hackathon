import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection (Mocked connection string for hackathon out of the box)
// Replace with real URI in .env (MONGO_URI)
const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-city-lighting';

mongoose.connect(mongoURI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// MongoDB Schemas
const EnergyLogSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  simulatedTime: String,
  energyConsumed: Number,
  energySaved: Number,
  aiModeActive: Boolean
});

const EnergyLog = mongoose.model('EnergyLog', EnergyLogSchema);

// API Routes

// 1. Get AI Traffic Prediction
app.get('/api/prediction/:hour', (req, res) => {
  const { hour } = req.params;
  const h = parseInt(hour, 10);
  
  let prediction = 'LOW';
  if (h >= 7 && h <= 9) prediction = 'HIGH';
  else if (h >= 17 && h <= 20) prediction = 'HIGH';
  else if ((h >= 6 && h < 7) || (h >= 15 && h < 17) || (h >= 21 && h <= 22)) prediction = 'MED';
  
  res.json({ hour: h, predictedTraffic: prediction });
});

// 2. Log Energy Data
app.post('/api/energy-log', async (req, res) => {
  try {
    const { simulatedTime, energyConsumed, energySaved, aiModeActive } = req.body;
    
    const newLog = new EnergyLog({
      simulatedTime,
      energyConsumed,
      energySaved,
      aiModeActive
    });
    
    await newLog.save();
    res.status(201).json({ message: 'Log saved successfully', log: newLog });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save log' });
  }
});

// 3. Get Dashboard Stats
app.get('/api/stats', async (req, res) => {
  try {
    const logs = await EnergyLog.find().sort({ timestamp: -1 }).limit(100);
    
    const totalConsumed = logs.reduce((acc, log) => acc + log.energyConsumed, 0);
    const totalSaved = logs.reduce((acc, log) => acc + log.energySaved, 0);
    
    res.json({
      totalLogs: logs.length,
      totalConsumed,
      totalSaved,
      efficiency: totalConsumed > 0 ? ((totalSaved / (totalConsumed + totalSaved)) * 100).toFixed(2) + '%' : '0%',
      recentLogs: logs
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Smart City Backend Simulator running on http://localhost:${PORT}`);
  console.log(`MongoDB URI: ${mongoURI}`);
});
