const mongoose = require("mongoose");
const UtilisateurShema = mongoose.Schema({
    nom: String,
    email: String,
    mot_passe: String,
    created_at: {
        type : Date,
        default : Date.now(),
    },
});
module.exports = Utlisateur = mongoose.model("utilisateur",UtilisateurShema);