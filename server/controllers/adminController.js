import { json } from "express";
import pool from "../config/db.js"
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper function to get the uploads directory path
const getUploadsDir = () => {
    return path.join(__dirname, "..", "uploads");
};

// Helper function to ensure uploads directory exists
const ensureUploadsDir = () => {
    const uploadsDir = getUploadsDir();
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }
};

// Helper function to safely delete an image file
const deleteImageFile = (imageName) => {
    if (!imageName) return;
    
    try {
        // Remove any leading paths 
        const filename = imageName.replace(/^.*[\\\/]/, '');
        const imagePath = path.join(getUploadsDir(), filename);
        
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
            console.log(`Successfully deleted image: ${filename}`);
        }
    } catch (err) {
        console.log(`Error deleting image file ${imageName}:`, err.message);
    }
};


export const addCar = async (req , res) => {
    try{
        // ensure admin exist 
        const{_id} = req.user ;  

        // extract car data 

        if (!req.body.carData){
            return res.json({success:false ,message : "carData is required"})
        }

        const car = JSON.parse(req.body.carData) ; 
        
        const   {
        location,
        insurance_id,
        brand,
        model,
        year,
        plate_number,
        color,
        category,
        seating_capacity,
        fuel_type,
        transmission,
        mileage,
        description,
        price_per_day,
        status
        } = car ; 

    // Ensure uploads directory exists
        ensureUploadsDir();
    
    // Handle uploaded image
        const image = req.file ? req.file.filename : null; 



    // Get branch ID from branch name (location)
    const [branchRows] = await pool.execute(
    "SELECT id FROM branches WHERE name = ?",
    [location]
    );

    if (branchRows.length === 0) {
     return res.status(400).json({
        success: false,
        message: "Invalid branch location"
      });
    }
    const branch_id = branchRows[0].id;

    // Validate required fields
    const requiredFields = [
    branch_id,
    insurance_id,
    brand,
    model,
    year,
    plate_number,
    category,
    seating_capacity,
    fuel_type,
    transmission,
    price_per_day
     ];

    if (requiredFields.includes(undefined) || requiredFields.includes(null)) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }


    // Insert to database 
    const [result] = await pool.execute(
            `
            INSERT INTO cars (
        branch_id, insurance_id, brand, model, year, plate_number, color,
        category, seating_capacity, fuel_type, transmission, mileage, image,
        description, price_per_day, status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        branch_id,
        insurance_id,
        brand,
        model,
        year,
        plate_number,
        color || null,
        category,
        seating_capacity,
        fuel_type,
        transmission,
        mileage || 0,
        image || null,
        description || null,
        price_per_day,
        status || "available"
      ]
    );

    return res.json({
        success:true,
        message:"Car added successfully",
        carId : result.intertId,
    });


    }catch(error){
        console.log(error) ; 
        return res.json({success:false , message: error.message})
    }
}

export const updateCar = async (req, res) => {
    try {
        // Ensure admin exists
        const { _id } = req.user; // admin is logged in

        // Get car ID from route params
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Car ID is required"
            });
        }

        // Check if car exists
        const [cars] = await pool.execute(
            "SELECT * FROM cars WHERE id = ?",
            [id]
        );

        if (cars.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Car not found"
            });
        }

        const existingCar = cars[0];

        // Extract car data (can be partial update)
        let car = {};
        if (req.body.carData) {
            car = JSON.parse(req.body.carData);
        }

        // Build update query dynamically based on provided fields
        const updateFields = [];
        const updateValues = [];

        // Handle each field if provided
        if (car.branch_id !== undefined) {
            updateFields.push("branch_id = ?");
            updateValues.push(car.branch_id);
        }
        if (car.insurance_id !== undefined) {
            updateFields.push("insurance_id = ?");
            updateValues.push(car.insurance_id);
        }
        if (car.brand !== undefined) {
            updateFields.push("brand = ?");
            updateValues.push(car.brand);
        }
        if (car.model !== undefined) {
            updateFields.push("model = ?");
            updateValues.push(car.model);
        }
        if (car.year !== undefined) {
            updateFields.push("year = ?");
            updateValues.push(car.year);
        }
        if (car.plate_number !== undefined) {
            updateFields.push("plate_number = ?");
            updateValues.push(car.plate_number);
        }
        if (car.color !== undefined) {
            updateFields.push("color = ?");
            updateValues.push(car.color);
        }
        if (car.category !== undefined) {
            updateFields.push("category = ?");
            updateValues.push(car.category);
        }
        if (car.seating_capacity !== undefined) {
            updateFields.push("seating_capacity = ?");
            updateValues.push(car.seating_capacity);
        }
        if (car.fuel_type !== undefined) {
            updateFields.push("fuel_type = ?");
            updateValues.push(car.fuel_type);
        }
        if (car.transmission !== undefined) {
            updateFields.push("transmission = ?");
            updateValues.push(car.transmission);
        }
        if (car.mileage !== undefined) {
            updateFields.push("mileage = ?");
            updateValues.push(car.mileage);
        }
        if (car.description !== undefined) {
            updateFields.push("description = ?");
            updateValues.push(car.description);
        }
        if (car.price_per_day !== undefined) {
            updateFields.push("price_per_day = ?");
            updateValues.push(car.price_per_day);
        }
        if (car.status !== undefined) {
            updateFields.push("status = ?");
            updateValues.push(car.status);
        }

        // Handle uploaded image
        if (req.file) {
            // Ensure uploads directory exists
            ensureUploadsDir();
            
            // Delete old image if it exists
            if (existingCar.image) {
                deleteImageFile(existingCar.image);
            }
            updateFields.push("image = ?");
            updateValues.push(req.file.filename);
        }

        // If no fields to update
        if (updateFields.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided for update"
            });
        }

        // Add car ID to update values
        updateValues.push(id);

        // Update car in database
        const [result] = await pool.execute(
            `UPDATE cars SET ${updateFields.join(", ")} WHERE id = ?`,
            updateValues
        );

        return res.json({
            success: true,
            message: "Car updated successfully",
            affectedRows: result.affectedRows
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export const deleteCar = async (req, res) => {
    try {
        // Ensure admin exists
        const { _id } = req.user; 

        // Get car ID from route params
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Car ID is required"
            });
        }

        // Check if car exists
        const [cars] = await pool.execute(
            "SELECT * FROM cars WHERE id = ?",
            [id]
        );

        if (cars.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Car not found"
            });
        }

        const car = cars[0];

        // Delete car image if it exists
        deleteImageFile(car.image);

        // Delete car from database
        const [result] = await pool.execute(
            "DELETE FROM cars WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Car not found or already deleted"
            });
        }

        return res.json({
            success: true,
            message: "Car deleted successfully"
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

export const getAllCars = async (req, res) => {
    try {
        // Ensure admin exists
        const { _id } = req.user; // admin is logged in

        // Get all cars with branch info (regardless of status)
        const [cars] = await pool.execute(
            `SELECT c.*, br.name AS branch_name, br.id AS branch_id
             FROM cars c
             LEFT JOIN branches br ON c.branch_id = br.id
             ORDER BY c.id DESC`
        );

        // Format image URLs if needed
        const formattedCars = cars.map(car => ({
            ...car,
            image: car.image ? `/uploads/${car.image}` : null,
            branch_id: car.branch_id || null,
            branch_name: car.branch_name || "Unassigned"
        }));

        return res.json({
            success: true,
            message: "Cars retrieved successfully",
            cars: formattedCars,
            count: formattedCars.length
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

/**
 * Get all bookings
 * Admin only - retrieves all bookings with car and user details
 */

export const getAllBookings = async (req, res) => {
    try {
        // Ensure admin exists
        const { id } = req.user; // admin is logged in

        // Get all bookings with car and user details
        const [bookings] = await pool.execute(
            `SELECT 
                b.*,
                c.brand, c.model, c.year, c.category, c.image, c.price_per_day,
                u.first_name as user_first_name, u.last_name as user_last_name, u.email as user_email, u.phone as user_phone,
                br.name as branch_name, br.city as branch_city, br.address as branch_address
             FROM bookings b
             JOIN cars c ON b.car_id = c.id
             JOIN users u ON b.user_id = u.id
             LEFT JOIN branches br ON b.branch_id = br.id
             ORDER BY b.created_at DESC`
        );


        // Format bookings response
        const baseUrl = 'http://localhost:5000';
        const formattedBookings = bookings.map(booking => {
            // Format image URL
            let imageUrl = null;
            if (booking.image) {
                const filename = booking.image.replace(/^\/?uploads\//, '');
                imageUrl = `${baseUrl}/uploads/${filename}`;
            }

            // Format dates as YYYY-MM-DD strings - solves timezone issues
            const formatDate = (dateObj) => {
                const d = new Date(dateObj);
                const year = d.getFullYear();
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const day = String(d.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            };

            return {
                id: booking.id,
                car: {
                    id: booking.car_id,
                    brand: booking.brand,
                    model: booking.model,
                    year: booking.year,
                    category: booking.category,
                    image: imageUrl,
                    pricePerDay: parseFloat(booking.price_per_day)
                },
                user: {
                    id: booking.user_id,
                    firstName: booking.user_first_name,
                    lastName: booking.user_last_name,
                    email: booking.user_email,
                    phone: booking.user_phone
                },
                branch: {
                    id: booking.branch_id,
                    name: booking.branch_name,
                    city: booking.branch_city,
                    address: booking.branch_address
                },
                pickupDate: formatDate(booking.pickup_date),
                returnDate: formatDate(booking.return_date),
                totalDays: booking.total_days,
                pricePerDay: parseFloat(booking.price_per_day),
                totalPrice: parseFloat(booking.total_price),
                status: booking.status,
                createdAt: booking.created_at,
                updatedAt: booking.updated_at
            };
        });

        return res.json({
            success: true,
            message: "Bookings retrieved successfully",
            bookings: formattedBookings,
            count: formattedBookings.length
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

/**
 * Update booking status
 * Admin only - allows updating booking status (pending, confirmed, cancelled, completed)
 */

export const updateBooking = async (req, res) => {
    try {
        // Ensure admin exists
        const { id } = req.user; // admin is logged in

        // Get booking ID from route params
        const { id: bookingId } = req.params;

        if (!bookingId) {
            return res.status(400).json({
                success: false,
                message: "Booking ID is required"
            });
        }

        // Check if booking exists
        const [bookings] = await pool.execute(
            "SELECT * FROM bookings WHERE id = ?",
            [bookingId]
        );

        if (bookings.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const existingBooking = bookings[0];

        // Extract update data from request body
        const { status } = req.body;

        // Validate status if provided
        if (status !== undefined) {
            const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
                });
            }
        }

        // Build update query
        const updateFields = [];
        const updateValues = [];

        if (status !== undefined) {
            updateFields.push("status = ?");
            updateValues.push(status);
        }

        // If no fields to update
        if (updateFields.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided for update"
            });
        }

        // Add booking ID to update values
        updateValues.push(bookingId);

        // Update booking in database
        const [result] = await pool.execute(
            `UPDATE bookings SET ${updateFields.join(", ")} WHERE id = ?`,
            updateValues
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Booking not found or already updated"
            });
        }

        // Get updated booking with details
        const [updatedBookings] = await pool.execute(
            `SELECT 
                b.*,
                c.brand, c.model, c.year, c.category, c.image, c.price_per_day,
                u.first_name as user_first_name, u.last_name as user_last_name, u.email as user_email, u.phone as user_phone,
                br.name as branch_name, br.city as branch_city, br.address as branch_address
             FROM bookings b
             JOIN cars c ON b.car_id = c.id
             JOIN users u ON b.user_id = u.id
             LEFT JOIN branches br ON b.branch_id = br.id
             WHERE b.id = ?`,
            [bookingId]
        );

        const updatedBooking = updatedBookings[0];

        // Format image URL
        const baseUrl = 'http://localhost:5000';
        let imageUrl = null;
        if (updatedBooking.image) {
            const filename = updatedBooking.image.replace(/^\/?uploads\//, '');
            imageUrl = `${baseUrl}/uploads/${filename}`;
        }

        // Format response
        const formattedBooking = {
            id: updatedBooking.id,
            car: {
                id: updatedBooking.car_id,
                brand: updatedBooking.brand,
                model: updatedBooking.model,
                year: updatedBooking.year,
                category: updatedBooking.category,
                image: imageUrl,
                pricePerDay: parseFloat(updatedBooking.price_per_day)
            },
            user: {
                id: updatedBooking.user_id,
                firstName: updatedBooking.user_first_name,
                lastName: updatedBooking.user_last_name,
                email: updatedBooking.user_email,
                phone: updatedBooking.user_phone
            },
            branch: {
                id: updatedBooking.branch_id,
                name: updatedBooking.branch_name,
                city: updatedBooking.branch_city,
                address: updatedBooking.branch_address
            },
            pickupDate: updatedBooking.pickup_date,
            returnDate: updatedBooking.return_date,
            totalDays: updatedBooking.total_days,
            pricePerDay: parseFloat(updatedBooking.price_per_day),
            totalPrice: parseFloat(updatedBooking.total_price),
            status: updatedBooking.status,
            createdAt: updatedBooking.created_at,
            updatedAt: updatedBooking.updated_at
        };

        return res.json({
            success: true,
            message: "Booking updated successfully",
            booking: formattedBooking
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
} 

export const  getAdminDashboardData = async (req, res) => {
    try {
        // Ensure admin exists
        const { id } = req.user; // admin is logged in
        // Total Cars
        const [carRows] = await pool.execute(
            "SELECT COUNT(*) AS totalCars FROM cars"
        );
        const totalCars = carRows[0].totalCars;


        // Total Bookings
        const [bookingRows] = await pool.execute(
            "SELECT COUNT(*) AS totalBookings FROM bookings"
        );
        const totalBookings = bookingRows[0].totalBookings;


        // Pending Bookings
        const [pendingRows] = await pool.execute(
            "SELECT COUNT(*) AS pendingBookings FROM bookings WHERE status = 'pending'"
        );
        const pendingBookings = pendingRows[0].pendingBookings;


        // Completed Bookings
        const [confirmedRows] = await pool.execute(
            "SELECT COUNT(*) AS completedBookings FROM bookings WHERE status = 'completed'"
        );
        const completedBookings = confirmedRows[0].completedBookings;


        // Recent Bookings (last 5) CAR , DATE , PRICE , STATUS
        const [recentBookings] = await pool.execute(
            `SELECT b.id, b.created_at, b.total_price, b.status,
                    c.brand, c.model
                FROM bookings b
                JOIN cars c ON b.car_id = c.id
                ORDER BY b.created_at DESC
                LIMIT 5`
        );
        const formattedRecentBookings = recentBookings.map(booking => ({
            id: booking.id,
            car: {
                brand: booking.brand,
                model: booking.model
            },
            createdAt: booking.created_at,
            price: parseFloat(booking.total_price),
            status: booking.status
        }));
        
        
        // Monthly Revenue (sum of completed bookings in current month)
        const [monthlyRevenueRows] = await pool.execute(
            `SELECT SUM(total_price) AS monthlyRevenue
                FROM bookings
                WHERE status = 'completed' OR status = 'confirmed'
                AND YEAR(created_at) = YEAR(CURDATE())
                AND MONTH(created_at) = MONTH(CURDATE())`
            );
             const monthlyRevenue = monthlyRevenueRows[0].monthlyRevenue || 0;

        return res.json({
            success: true,
            data: {
                totalCars,
                totalBookings,
                pendingBookings,
                completedBookings,
                recentBookings: formattedRecentBookings,
                monthlyRevenue: parseFloat(monthlyRevenue)
            }
        });
         } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

// ============ BRANCH MANAGEMENT ============

/**
 * Get all branches
 */
export const getAllBranches = async (req, res) => {
    try {
        const [branches] = await pool.execute(
            `SELECT * FROM branches ORDER BY name ASC`
        );

        return res.json({
            success: true,
            message: "Branches retrieved successfully",
            branches: branches,
            count: branches.length
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Add a new branch
 */
export const addBranch = async (req, res) => {
    try {
        const { name, city, address, phone, email } = req.body;

        // Validate required fields
        if (!name || !name.trim() || !city || !city.trim() || !address || !address.trim()) {
            return res.status(400).json({
                success: false,
                message: "Branch name, city, and address are required"
            });
        }

        // Check if branch with same name already exists
        const [existingBranch] = await pool.execute(
            "SELECT id FROM branches WHERE name = ?",
            [name.trim()]
        );

        if (existingBranch.length > 0) {
            return res.status(400).json({
                success: false,
                message: "A branch with this name already exists"
            });
        }

        // Insert new branch
        const [result] = await pool.execute(
            `INSERT INTO branches (name, city, address, phone, email) 
             VALUES (?, ?, ?, ?, ?)`,
            [
                name.trim(),
                city.trim(),
                address.trim(),
                phone && phone.trim() ? phone.trim() : null,
                email && email.trim() ? email.trim() : null
            ]
        );

        return res.json({
            success: true,
            message: "Branch added successfully",
            branchId: result.insertId
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Update a branch
 */
export const updateBranch = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, city, address, phone, email } = req.body;

        // Check if branch exists
        const [existingBranch] = await pool.execute(
            "SELECT * FROM branches WHERE id = ?",
            [id]
        );

        if (existingBranch.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        }

        // Validate required fields
        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Branch name is required"
            });
        }

        if (!city || !city.trim()) {
            return res.status(400).json({
                success: false,
                message: "City is required"
            });
        }

        if (!address || !address.trim()) {
            return res.status(400).json({
                success: false,
                message: "Address is required"
            });
        }

        // Check if new name conflicts with another branch
        if (name !== existingBranch[0].name) {
            const [nameCheck] = await pool.execute(
                "SELECT id FROM branches WHERE name = ? AND id != ?",
                [name, id]
            );

            if (nameCheck.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: "A branch with this name already exists"
                });
            }
        }

        // Update branch 
        // phone and email can be NULL or empty string
        await pool.execute(
            `UPDATE branches 
             SET name = ?, city = ?, address = ?, phone = ?, email = ?
             WHERE id = ?`,
            [
                name.trim(),
                city.trim(),
                address.trim(),
                phone && phone.trim() ? phone.trim() : null,
                email && email.trim() ? email.trim() : null,
                id
            ]
        );

        return res.json({
            success: true,
            message: "Branch updated successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Delete a branch
 */
export const deleteBranch = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if branch exists
        const [branch] = await pool.execute(
            "SELECT * FROM branches WHERE id = ?",
            [id]
        );

        if (branch.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        }

        // Check if branch has associated cars
        const [cars] = await pool.execute(
            "SELECT COUNT(*) as count FROM cars WHERE branch_id = ?",
            [id]
        );

        if (cars[0].count > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete branch with associated cars. Please reassign or delete the cars first."
            });
        }

        // Delete branch
        await pool.execute("DELETE FROM branches WHERE id = ?", [id]);

        return res.json({
            success: true,
            message: "Branch deleted successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/**
 * Get branch statistics (cars, bookings, revenue)
 */
export const getBranchStats = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if branch exists
        const [branch] = await pool.execute(
            "SELECT * FROM branches WHERE id = ?",
            [id]
        );

        if (branch.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        }

        // Total cars in branch
        const [carsData] = await pool.execute(
            "SELECT COUNT(*) as totalCars FROM cars WHERE branch_id = ?",
            [id]
        );
        const totalCars = carsData[0].totalCars || 0;

        // Active bookings (pending or confirmed)
        const [activeBookingsData] = await pool.execute(
            `SELECT COUNT(*) as activeBookings FROM bookings 
             WHERE branch_id = ? AND status IN ('pending', 'confirmed')`,
            [id]
        );
        const activeBookings = activeBookingsData[0].activeBookings || 0;

        // Completed bookings
        const [completedBookingsData] = await pool.execute(
            `SELECT COUNT(*) as completedBookings FROM bookings 
             WHERE branch_id = ? AND status = 'completed'`,
            [id]
        );
        const completedBookings = completedBookingsData[0].completedBookings || 0;

        // Total revenue from completed bookings
        const [revenueData] = await pool.execute(
            `SELECT SUM(total_price) as totalRevenue FROM bookings 
             WHERE branch_id = ? AND (status = 'completed' OR status = 'confirmed')`,
            [id]
        );
        const totalRevenue = revenueData[0].totalRevenue ? parseFloat(revenueData[0].totalRevenue) : 0;

        return res.json({
            success: true,
            stats: {
                totalCars,
                activeBookings,
                completedBookings,
                totalRevenue
            }
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
