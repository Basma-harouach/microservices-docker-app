const express = require("express");
const app = express();
const PORT = 4000; // رديناه 4001 باش يتناسب مع طلبات Commande-Service
const mongoose = require("mongoose");
const Produit = require("./produit");

app.use(express.json());

mongoose.set('strictQuery', true);

async function connectDB() {
    try {
        // الاتصال بقاعدة بيانات المونغو داخل دوكر
        await mongoose.connect("mongodb://mongodb:27017/produit-db");
        console.log("Produit-Service DB connected");
    } catch (err) {
        console.error("Database connection error:", err);
        process.exit(1);
    }
}

// Route: إضافة منتج جديد
app.post("/produit/ajouter", (req, res) => {
    const { nom, description, prix } = req.body;
    const newProduit = new Produit({
        nom,
        description,
        prix
    });
    
    newProduit.save()
        .then(produit => res.status(201).json(produit))
        .catch(error => res.status(400).json({ error: error.message }));
});

// Route: شراء منتجات (هادي هي اللي كيعيط ليها Commande-Service)
app.post("/produit/acheter", async (req, res) => {
    const { ids } = req.body;
    
    try {
        // كنقلبو على قاع المنتجات لي الـ ID ديالهم كاين فـ القائمة
        const produits = await Produit.find({ _id: { $in: ids } });
        res.status(200).json(produits); // استعملنا 200 حيت غير قراءة ماشي إنشاء
    } catch (error) {
        console.error("Erreur find produits:", error.message);
        res.status(400).json({ error: "IDs non valides ou produits introuvables" });
    }
});

connectDB().then(() => {
    app.listen(PORT, () => {
        // استعمال Backticks باش تبان القيمة ديال PORT
        console.log(`Product-Service running at ${PORT}`);
    });
});