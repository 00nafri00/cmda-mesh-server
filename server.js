const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// ১. Users & Profiles Table Schema
const userSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'User' },
    status: { type: String, default: 'Active' },
    bio: { type: String, default: 'Hey there! I am using CMDA Mesh.' },
    location: { type: String, default: 'Feni, Bangladesh' },
    website: { type: String, default: '' },
    profileViews: { type: Number, default: 0 },
    roseReceived: { type: Number, default: 0 },
    shoeReceived: { type: Number, default: 0 },
    punchReceived: { type: Number, default: 0 }
});
const User = mongoose.model('User', userSchema);

// ২. Posts Table Schema
const postSchema = new mongoose.Schema({
    id: String,
    userId: String,
    author: String,
    content: String,
    language: String,
    privacy: String,
    isAdmin: Number,
    timestamp: { type: Date, default: Date.now },
    likeCount: { type: Number, default: 0 },
    loveCount: { type: Number, default: 0 },
    hahaCount: { type: Number, default: 0 },
    roseCount: { type: Number, default: 0 },
    shoeCount: { type: Number, default: 0 },
    punchCount: { type: Number, default: 0 },
    comments: [{ author: String, text: String, timestamp: { type: Date, default: Date.now } }]
});
const Post = mongoose.model('Post', postSchema);

// --- API ENDPOINTS (লিংক আপ রুটস) ---

// সাইন-আপ এপিআই
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const userId = "CMDA-" + Math.floor(10000 + Math.random() * 90000);
        const newUser = new User({ id: userId, name, email, password, role: 'User' });
        await newUser.save();
        res.status(201).json({ success: true, user: newUser });
    } catch (err) {
        res.status(400).json({ success: false, message: "Email already exists!" });
    }
});

// লগইন এপিআই
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (user) {
        if (user.status === 'Banned') return res.status(403).json({ success: false, message: "Banned!" });
        res.json({ success: true, user });
    } else {
        res.status(401).json({ success: false, message: "Invalid credentials!" });
    }
});

// সব পোস্ট ফিড তুলে আনার এপিআই
app.get('/api/posts', async (req, res) => {
    const posts = await Post.find().sort({ timestamp: -1 });
    res.json(posts);
});

// নতুন পোস্ট সাবমিট করার এপিআই
app.post('/api/posts', async (req, res) => {
    const { userId, author, content, language, privacy, isAdmin } = req.body;
    const newPost = new Post({ id: "POST-" + Date.now(), userId, author, content, language, privacy, isAdmin });
    await newPost.save();
    res.status(201).json(newPost);
});

// আপনার দেওয়া রিয়াল অনলাইন মঙ্গোডিবি ক্লাস্টার লিংক
const MONGO_URI = "mongodb+srv://00nafri00:mikfBD.com@cluster0.r0rugac.mongodb.net/cmda_mesh?appName=Cluster0";

const PORT = process.env.PORT || 5000;
mongoose.connect(MONGO_URI).then(() => {
    console.log("Database Linked Up Securely!");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}).catch(err => console.log(err));