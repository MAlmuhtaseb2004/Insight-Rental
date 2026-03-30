import express from "express" ;
import { getUserData, loginUser, registerUser } from "../controllers/authController.js";
import { protect } from "../middleware/authmid.js";


const authRouter = express.Router() ;

authRouter.post('/register',registerUser) ;
authRouter.post('/login',loginUser) ; 
authRouter.get('/data' , protect , getUserData)

export default authRouter ; 