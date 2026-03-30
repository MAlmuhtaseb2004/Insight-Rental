/**
 * Middleware to protect routes and ensure user is authenticated
*/

import jwt from 'jsonwebtoken' ; 
import pool from '../config/db.js'

 
export const protect = async (req , res , next ) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: "Not authorized" });
    }


    const token = authHeader.split(' ')[1]; // Get token after "Bearer"

    if(!token){
        return res.json({success : false , message : "not authorized"}) ; 
    }

    try {


        const decoded = jwt.verify(token,process.env.JWT_SECRET) ; 


        if (!decoded || !decoded.userId) {
            return res.status(401).json({ success: false, message: "Not authorized" });
        }

        const [users] = await pool.execute(
            `SELECT id , first_name , email , phone , role FROM users WHERE id=?`,
            [decoded.userId]
        ) ;

        if(users.length ===0 ){
            return res.json({success : false , message : "User not found"}) ; 
        }


        req.user = users[0] ;
        next() ; 


    }catch(error){
        return res.json({success : false , message : "not authorized"}) ; 
    }
}