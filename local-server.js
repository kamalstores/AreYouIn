import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

// Import the serverless function handler directly
import handler from './api/analyze.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and configure JSON parsing with a larger limit to emulate Vercel
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from the root directory so index.html, styles.css, script.js all load
app.use(express.static(__dirname));

// Listen on the exact same endpoint Vercel provides implicitly
app.post('/api/analyze', async (req, res) => {
    try {
        // We pass the raw request and response standard Node objects right to our serverless handler.
        await handler(req, res);
    } catch (error) {
        console.error('Error in local emulator handler:', error);
        res.status(500).json({ error: 'Local server emulator error', details: error.message });
    }
});

// For any other basic GET routes, just serve index.html (fallback)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 Local Server Test Emulator is Running!`);
    console.log(`🌎 Visit: http://localhost:${PORT}`);
    console.log(`🔑 API Key Configured: ${process.env.GEMINI_API_KEY ? 'YES ✅' : 'NO ❌'}`);
    console.log(`===============================================`);
});
