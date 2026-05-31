const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const jwt = require('jsonwebtoken');

//----------------------------------------//
//       Register a new user account.
//-----------------------------------------//
const register = async (req, res) => {
    try{
        //step 1 - get email, password, role from req.body
        const {email, password, role} = req.body;

        //Step 2 - Check if user already exists
        const existing = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (existing.rows.length > 0) {
            return res.status(400).json({message: 'User already exists'});
        }

        //step 3- hash the password
        const hashedpassword = await bcrypt.hash(password, 10);

        //step 4 insert into database
        await pool.query(
            'INSERT INTO users (email, role, password_hash) VALUES ($1, $2, $3)', 
            [email , role, hashedpassword]
        );

        //step 5- return sucess response
        res.status(201).json({message:'User registered successfully'});

    } catch(error){
        console.error(error);
        res.status(500).json({message: 'Server error'});
    }
};

//----------------------------------------------------------//
//       Authenticate a user and generate a JWT token.
//-----------------------------------------------------------//

const login = async(req, res) =>{
    try {
        const { email, password } = req.body;

        //find user by email
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1', 
            [email]
        );

        if (result.rows.length === 0){
            return res.status(400).json({ message: 'User not found' });
        }

        const user = result.rows[0];

        // Compare password with stored hash 
        const isMatch = await bcrypt.compare(
            password, user.password_hash
        );

        if (!isMatch){
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        //Generate JWT token
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({ token});

    } catch(error){
        console .error(error);
        res.status(500).json({message: 'Server error'});
    }
};

module.exports = { 
    register,
    login
 };
