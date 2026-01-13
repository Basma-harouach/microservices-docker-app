const express = require("express");
const app = express();
const PORT = 4001; 
const mongoose = require("mongoose");
const Commande = require("./commande");
const axios = require('axios');
const isAuthenticated = require("./isAuthenticated");

app.use(express.json());
mongoose.set('strictQuery', true);

async function connectDB() {
    try {
        
        await mongoose.connect("mongodb://mongodb:27017/commande-db");
        console.log("Commande-Service DB Connected");
    } catch (err) {
        console.error("Database connection error:", err);
        process.exit(1);
    }
}

function prixTotal(produits) {
    let total = 0;
    
    if (Array.isArray(produits)) {
        for (let t = 0; t < produits.length; ++t) {
            total += produits[t].prix;
        }
    }
    console.log("Prix total calculé : " + total);
    return total;
}

async function httpRequest(ids) {
    try {

        const URL = "http://produit-service:4000/produit/acheter"; 
        const response = await axios.post(URL, { ids: ids }, {
            headers: { 'Content-Type': 'application/json' }
        });
        return prixTotal(response.data);
    } catch (error) {
        console.error("Erreur axios : ", error.message);
        throw error;
    }
}

app.post("/commande/ajouter", isAuthenticated, async (req, res) => {
    const { ids } = req.body;
    console.log("IDs reçus : " + ids);

    try {
        const total = await httpRequest(ids);
        
        const newCommande = new Commande({
            produits: ids,
            email_utilisateur: req.user.email,
            prix_total: total,
        });

        const commandeSauvegardee = await newCommande.save();
        console.log("Commande enregistrée avec succès");
        res.status(201).json(commandeSauvegardee);

    } catch (error) {
        console.error("Erreur lors de l'ajout :", error);
        res.status(400).json({ error: error.message || "Erreur interne" });
    }
});

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Commande-Service running at ${PORT}`);
    });
});
