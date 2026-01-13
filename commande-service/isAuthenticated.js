const jwt = require('jsonwebtoken');

module.exports = async function isAuthenticated(req, res, next) {
    // 1. Check wach l-header 'authorization' kain
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    // 2. Ila l-token makayench, rjje3 error 401
    if (!token) {
        return res.status(401).json({ message: "Token is missing. Provide 'Bearer <token>'" });
    }

    // 3. Verify l-token
    jwt.verify(token, "secret", (err, user) => {
        if (err) {
            return res.status(401).json({ message: "Invalid or expired token", error: err });
        } else {
            // FIX: hna knti dayer 'users' (b s) o l-variable smitha 'user'
            req.user = user; 
            next();
        }
    });
};