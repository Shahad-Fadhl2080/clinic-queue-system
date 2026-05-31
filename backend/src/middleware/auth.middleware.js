require('dotenv').config({ path: 'D:\\clinic-queue-system\\backend\\.env' });
const jwt = require('jsonwebtoken');

//Verify JWT token before allowing access
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    console.log('Token received:', token);
    console.log('JWT Secret:', process.env.JWT_SECRET);

    //Step 2: Check if token exists 
    if (!token){
        return res.status(401).json({ message: 'Access Denied. No Token provided.'}); 
    }

    try {
        // step 3: Verify Token 
        const decoded = jwt.verify(
            token, 
            process.env.JWT_SECRET
        );

        //Step 4: Store user data in request 
        req.user = decoded;

        //Step 5: Continue to next middlware/route
        next();

    } catch (error){
        //Invalied or Expired token 
        return res.status(401).json({message: 'Invalid token' });
    }
};

module.exports = authMiddleware;