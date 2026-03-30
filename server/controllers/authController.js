import pool from '../config/db.js' ; 
import bcrypt from 'bcrypt' ; 
import jwt from 'jsonwebtoken'  ;



export const registerUser = async (req , res ) => {
    try{
        const {name , email , password} = req.body ;

        // check if user already exists
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE email=?',
            [email]
        ) ; 

        if (existingUsers.length>0){
            return res.status(400).json({success : false  , message:'This email is belongs to already existing user'})
        }

        if (password.length < 8) {
            return  res.status(400).json({success : false  , message:'Password must be at least 8 characters long'}) ;
        }
        // Hash password 
        const password_hash = await bcrypt.hash(password,10) ; 


        // Insert user 
        const [result] = await pool.execute(
            `INSERT INTO users (first_name , email , password_hash , role) 
            VALUES (?,?,?,'customer')`,
            [name,email,password_hash]
        );

        // generate token 
        const token = jwt.sign({userId: result.insertId, email: email, role: 'customer' },
        process.env.JWT_SECRET ,
       {expiresIn:'1d'} ) ; 
        
        
        res.json({
            success: true,
            token,
            user: {
                id: result.insertId,
                email: email,
                role: 'customer',
                name: name,
            },
        });

    }catch(error){
        console.log(error.message)
        res.status(500).json(({success:false , message :  error.message})) ; 
    }
}



// User login 

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const [users] = await pool.execute(
      "SELECT * FROM users WHERE email=?",
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = users[0];

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.first_name,
      },
    });

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Get user data using token JWT
export const getUserData = async ( req , res ) => {
  try{
      const {user} = req ;
      res.json({success:true , user})
  }catch(error){
     console.log(error.message);
     res.json({success:false , message : error.message})

  }

}