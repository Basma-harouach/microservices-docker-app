const express = require("express");
const app = express();
const PORT = 4000; 
const mongoose = require("mongoose");
const Produit = require("./produit");

app.use(express.json());

mongoose.set('strictQuery', true);

async function connectDB() {
    try {
        
        await mongoose.connect("mongodb://mongodb:27017/produit-db");
        console.log("Produit-Service DB connected");
    } catch (err) {
        console.error("Database connection error:", err);
        process.exit(1);
    }
}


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


app.post("/produit/acheter", async (req, res) => {
    const { ids } = req.body;
    
    try {
    
        const produits = await Produit.find({ _id: { $in: ids } });
        res.status(200).json(produits); 
    } catch (error) {
        console.error("Erreur find produits:", error.message);
        res.status(400).json({ error: "IDs non valides ou produits introuvables" });
    }
});

connectDB().then(() => {
    app.listen(PORT, () => {
    
        console.log(`Product-Service running at ${PORT}`);
    });
});