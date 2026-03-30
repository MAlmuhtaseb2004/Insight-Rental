import dotenv from "dotenv" ;
import mysql from "mysql2/promise" ;


dotenv.config() ; 


// Create a connection pool 

const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "car_rental",
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}) ; 

// Test connection 


const testConnectio = async () => {
    try {
        const connection = await createPool.getConnection() ; 
        console.log('MySQL database connected successfully') ;
        connection.release() ; 
    }catch(error){
        console.error('Database connection failed ', error.message) ;
         process.exit(1) ; 

    }
}

export default pool ; 
