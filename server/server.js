import express from "express" ;
import dotenv from "dotenv" ; 
import cors from "cors" ; 
import path from "path";
import { fileURLToPath } from "url";

import db from "./config/db.js" ; 
import authRouter from "./routes/auth.js";
import adminRouter from "./routes/adminRoutes.js";
import carsRouter from "./routes/cars.js";

dotenv.config() ; 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use( cors({
    origin:["http://localhost:5173"],
    credentials:true
})) ; 

app.use( express.json() ) ;
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


//Test route 
app.get("/" , (req,res) => {

    res.send("Car rental API is running.....") ; 
}) ; 

// Auth routes - for user registration and login
app.use('/api/user' , authRouter)

// Public car routes - accessible to all (users and visitors)
app.use("/api/cars", carsRouter);

// Admin routes - protected routes for admin functionalities
app.use("/api/admin",adminRouter) ; 

// Database connection test route
app.get("/test-db" , async (req ,res) => {
    try {
        const [rows] = await db.query("SELECT 1 + 1 As result") ;
        res.json({success: true, result:rows[0].result}) ; 
    }catch(err){
        console.error(err) ; 
        res.status(500).json({success:false , error: err.message}) ; 
    }
}) ; 


// start server 
const PORT = process.env.PORT || 5000 ; 
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
}); 





