// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');
const { Mistral } = require('@mistralai/mistralai');

const app = express();
const PORT = process.env.PORT || 5000;

// ===== CORS CONFIGURATION - FIX FOR PRODUCTION =====
const allowedOrigins = [
    'http://localhost:3000',           // Local development
    'https://kid-quiz-website.vercel.app',  // Your Vercel frontend
    'https://kid-quiz-website-git-main.vercel.app', // Vercel preview
    'https://kid-quiz-website.vercel.app' // Without trailing slash
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            console.log('Blocked origin:', origin);
            callback(null, true); // Allow all for testing - REMOVE IN PRODUCTION
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Set up file upload storage
const upload = multer({ 
    dest: 'uploads/',
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// Connect to Mistral AI
const mistral = new Mistral({
    apiKey: process.env.MISTRAL_API_KEY,
});

// ===== ROUTES =====

// Health check route
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Server is running! 🚀',
        timestamp: new Date().toISOString(),
        cors: 'enabled'
    });
});

// Root route (for testing)
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to Kid Quiz API!',
        endpoints: {
            health: '/api/health',
            generateQuiz: '/api/generate-quiz (POST)'
        }
    });
});

// Function to read text from uploaded files
async function extractTextFromFile(filePath, fileType) {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        
        if (fileType === 'application/pdf') {
            const pdfData = await pdfParse(fileBuffer);
            return pdfData.text;
        } 
        else if (fileType.startsWith('image/')) {
            const result = await Tesseract.recognize(fileBuffer);
            return result.data.text;
        }
        else {
            return fileBuffer.toString('utf-8');
        }
    } catch (error) {
        console.error('Error extracting text:', error);
        throw new Error('Could not read your file. Please try again.');
    }
}

// Function to create quiz questions using Mistral AI
async function generateQuizQuestions(text) {
    const prompt = `
    Create 5 multiple-choice quiz questions for children based on this text.
    
    Rules:
    - Each question must have 4 options (A, B, C, D)
    - Mark the correct answer
    - Use simple, child-friendly language
    - Questions should test understanding, not memorization
    
    Text: ${text.substring(0, 2000)}
    
    Respond with ONLY a JSON array in this exact format:
    [
        {
            "question": "What is the capital of France?",
            "options": ["London", "Paris", "Berlin", "Madrid"],
            "correctAnswer": "Paris",
            "explanation": "Paris is the capital of France."
        }
    ]
    `;

    try {
        const response = await mistral.chat.complete({
            model: "mistral-small-latest",
            messages: [
                { role: "system", content: "You are a helpful assistant that creates quiz questions for children." },
                { role: "user", content: prompt }
            ],
            temperature: 0.7,
        });

        const content = response.choices[0].message.content;
        const cleanJson = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleanJson);
    } catch (error) {
        console.error('Error generating questions:', error);
        throw new Error('Could not create quiz questions. Please try again.');
    }
}

// Generate Quiz Endpoint
app.post('/api/generate-quiz', upload.single('file'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ error: 'Please upload a file' });
        }

        // Read text from the uploaded file
        const text = await extractTextFromFile(file.path, file.mimetype);
        
        // Delete the temporary file
        fs.unlinkSync(file.path);

        if (!text || text.trim().length < 10) {
            return res.status(400).json({ error: 'Could not read enough text from your file. Please try a different file.' });
        }

        // Create quiz questions
        const questions = await generateQuizQuestions(text);

        res.json({
            success: true,
            questions: questions,
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ 
            error: error.message || 'Something went wrong. Please try again.' 
        });
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.url} not found`,
        availableRoutes: ['/', '/api/health', '/api/generate-quiz (POST)']
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🔗 CORS enabled for:`, allowedOrigins);
});