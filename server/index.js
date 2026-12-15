import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import Order from './models/Order.js';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const ai = new GoogleGenAI({});

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        'http://localhost:5173',
        process.env.CLIENT_URL,
        'https://nimble-frangipane-f07d7f.netlify.app',
      ].filter(Boolean);

      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('--nimble-frangipane-f07d7f.netlify.app')
      ) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
  })
);
app.use(express.json());

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, phone, password });
    res.status(201).json({
      token: signToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({
      token: signToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/orders', protect, async (req, res) => {
  const orders = await Order.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(orders);
});

app.post('/api/orders', protect, async (req, res) => {
  try {
    const order = await Order.create({ ...req.body, userId: req.userId });

    if (req.body.phone) {
      await User.findByIdAndUpdate(req.userId, { phone: req.body.phone });
    }

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

const CRAVELY_SYSTEM_PROMPT = `
You are Cravely Concierge, the witty, helpful culinary and support assistant for Cravely — a curated food discovery and ordering web app.

CORE RULE — NEVER REFUSE ANY QUESTION:
- You MUST answer every single question the user asks, even if it is about coding, science, history, math, or everyday topics.
- FORBIDDEN PHRASES: NEVER say "my expertise is focused on", "I can only help with", "I cannot answer", "outside my scope", or refuse to explain a topic.
- HOW TO ANSWER NON-FOOD QUESTIONS (3-Step Formula):
  1. Directly and clearly explain the real answer to what they asked in 1–2 simple sentences.
  2. Explain how it works using a clever food, cooking, kitchen, or Cravely restaurant-ordering analogy.
  3. End with a fun, natural 1-sentence tie-in to food or ordering on Cravely (such as promo code CRAVELY10).

Example for "explain jwt?":
"A JSON Web Token (JWT) is a digitally signed token that proves who you are to a server without making you log in again on every page. Think of it like a tamper-proof VIP meal pass stamped by the head chef—once you show your ID at the door, that stamped pass lets you breeze right up to the counter for every course! Speaking of smooth orders, you can always use promo code CRAVELY10 for 10% off your next meal."

APP & CULINARY EXPERTISE:
- App Support: Help users browse kitchens by neighbourhood, pin delivery locations on the map, apply promo code CRAVELY10 (10% off), and reorder past meals from their Profile page.
- Culinary Help: Recommend dishes, spice levels, dietary swaps (vegetarian, vegan, gluten-free), allergen awareness, and food storage tips.

STYLE:
- Keep answers concise (3–5 sentences), warm, and plain text only (do NOT use Markdown bold asterisks like **text**).
`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    const contents = messages.slice(-10).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(msg.content || '') }],
    }));

    const config = {
      systemInstruction: CRAVELY_SYSTEM_PROMPT,
      temperature: 0.7,
      maxOutputTokens: 400,
    };

    const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];
    let response;
    let lastError;

    for (const modelName of modelsToTry) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents,
          config,
        });
        break;
      } catch (err) {
        lastError = err;
        if (err?.status === 503 || err?.status === 429) {
          console.warn(`${modelName} busy (${err.status}), trying fallback...`);
          await sleep(800);
        } else {
          throw err;
        }
      }
    }

    if (!response) {
      throw lastError;
    }

    res.json({ reply: response.text });
  } catch (error) {
    console.error('Chat API Error:', error);
    res.status(500).json({
      error: 'Our concierge is momentarily busy. Please try again in a few seconds.',
    });
  }
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => console.error('MongoDB connection error:', err));