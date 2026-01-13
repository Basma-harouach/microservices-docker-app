const mongoose = require("mongoose");
const ProduitSchema = mongoose.Schema({
    nom: String,
    description: String,
    prix: Number,
    created_at: {
        type: Date,
        default: Date.now(),
    },
});
// Change 'export' to 'exports' and simplify the assignment
module.exports = mongoose.model("produit", ProduitSchema);