const express = require("express");
const app = express();
const PORT = 4002; // تأكد أن هاد البور هو لي محدد فـ docker-compose
const mongoose = require("mongoose");
const Utilisateur = require("./Utilisateur");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// Middleware لقراءة JSON
app.use(express.json());

mongoose.set('strictQuery', true);

async function connectDB() {
    try {
        await mongoose.connect("mongodb://mongodb:27017/auth-db");
        console.log("Auth-Service DB Connected");
    } catch (err) {
        console.error("Database connection error:", err);
        process.exit(1);
    }
}

// Route: Register
app.post('/auth/register', async (req, res) => {
    const { nom, email, mot_passe } = req.body;

    try {
        const userExists = await Utilisateur.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "Cet utilisateur existe déjà" });
        }

        // تشفير كلمة المرور بـ await
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(mot_passe, salt);

        const newUtilisateur = new Utilisateur({
            nom,
            email,
            mot_passe: hashedPassword
        });

        const userSaved = await newUtilisateur.save();
        res.status(201).json(userSaved);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Route: Login
app.post("/auth/login", async (req, res) => {
    const { email, mot_passe } = req.body;

    try {
        const utilisateur = await Utilisateur.findOne({ email });
        if (!utilisateur) {
            return res.status(404).json({ message: "Utilisateur introuvable" });
        }

        const isMatch = await bcrypt.compare(mot_passe, utilisateur.mot_passe);
        if (!isMatch) {
            return res.status(401).json({ message: "Mot de passe incorrect" });
        }

        const payload = { 
            email: utilisateur.email, 
            nom: utilisateur.nom 
        };

        // توقيع الـ Token
        jwt.sign(payload, "secret", { expiresIn: "1h" }, (err, token) => {
            if (err) throw err;
            res.json({ token: token });
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// تشغيل السيرفر بعد الاتصال بالقاعدة
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Auth-service running at ${PORT}`); // ✅ تم تصحيح الـ Backticks
    });
});