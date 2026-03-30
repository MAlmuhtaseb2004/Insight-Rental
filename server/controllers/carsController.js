import pool from "../config/db.js";


const toDateOnly = (date) => {
    if (!date) return null;
    return new Date(date).toISOString().slice(0, 10);
};


export const getAvailableCars = async (req, res) => {
    try {
        const { pickupDate, returnDate, location } = req.query;
        
        // Build the base query
        let query = `SELECT DISTINCT c.*, 
                    br.city as location, br.name as branch_name
             FROM cars c
             LEFT JOIN branches br ON c.branch_id = br.id
             WHERE c.status = 'available'`;
        
        let params = [];

        // Filter by location if provided
        if (location) {
            query += ` AND (br.name = ? OR br.city = ?)`;
            params.push(location, location);
        }

        // If both dates are provided, check for date collision (Hero search)
        // Otherwise, show only cars with NO bookings at all (default Cars page)
        if (pickupDate && returnDate) {
            query += ` AND c.id NOT IN (
                SELECT DISTINCT b.car_id
                FROM bookings b
                WHERE b.status IN ('pending', 'confirmed')
                AND b.pickup_date <= ? AND b.return_date >= ?
            )`;
            params.push(returnDate, pickupDate);
        } else {
            // Default behavior: show only cars with no bookings at all
            query += ` AND c.id NOT IN (
                SELECT DISTINCT b.car_id
                FROM bookings b
                WHERE b.status IN ('pending', 'confirmed')
            )`;
        }

        query += ` ORDER BY c.id DESC`;

        const [cars] = await pool.execute(query, params);

        const baseUrl = 'http://localhost:5000'; 
        
        const formattedCars = cars.map(car => {
            // Image is stored as just filename in DB
            let imageUrl = null;
            if (car.image) {
                // Remove any existing /uploads/ prefix to avoid duplication
                const filename = car.image.replace(/^\/?uploads\//, '');
                imageUrl = `${baseUrl}/uploads/${filename}`;
            }
            
            return {
                ...car,
                image: imageUrl,
                // Format for frontend compatibility
                location: car.location || 'Not specified'
            };
        });

        return res.json({ 
            success: true,
            message: "Available cars retrieved successfully",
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
};


/**
 * Get a single car by ID
 * Public endpoint - accessible to both authenticated users and visitors
 */
export const getCarById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Car ID is required"
            });
        }

        // Get car with branch information
        const [cars] = await pool.execute(
            `SELECT c.*, 
                    br.city as location, br.name as branch_name, br.address as branch_address
             FROM cars c
             LEFT JOIN branches br ON c.branch_id = br.id
             WHERE c.id = ?`,
            [id]
        );

        if (cars.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Car not found"
            });
        }

        const car = cars[0];

        // Format image URL
        const baseUrl = 'http://localhost:5000';
        let imageUrl = null;
        if (car.image) {
            const filename = car.image.replace(/^\/?uploads\//, '');
            imageUrl = `${baseUrl}/uploads/${filename}`;
        }

        // Format car response
        const formattedCar = {
            ...car,
            image: imageUrl,
            location: car.location || 'Not specified'
        };

        return res.json({
            success: true,
            message: "Car retrieved successfully",
            car: formattedCar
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
 * Rent a car
 * Requires authentication - only logged-in users can rent cars
 */
export const rentCar = async (req, res) => {
    try {
        // Get authenticated user
        const { id: userId } = req.user;

        // Extract booking data from request body
        const { carId, pickupDate, returnDate } = req.body;

        // Validate required fields
        if (!carId || !pickupDate || !returnDate) {
            return res.status(400).json({
                success: false,
                message: "Car ID, pickup date, and return date are required"
            });
        }

        // Validate dates
        const today = new Date().toISOString().split('T')[0]; // Get today as string YYYY-MM-DD

        if (pickupDate < today) {
            return res.status(400).json({
                success: false,
                message: "Pickup date cannot be in the past"
            });
        }

        if (returnDate <= pickupDate) {
            return res.status(400).json({
                success: false,
                message: "Return date must be after pickup date"
            });
        }

        // Check if car exists and is available
        const [cars] = await pool.execute(
            "SELECT * FROM cars WHERE id = ? AND status = 'available'",
            [carId]
        );

        if (cars.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Car not found or not available for rental"
            });
        }

        const car = cars[0];

        // Check for overlapping bookings 
        const [existingBookings] = await pool.execute(
            `SELECT * FROM bookings 
             WHERE car_id = ? 
             AND status IN ('pending', 'confirmed') 
             AND pickup_date <= ? AND return_date >= ?`,
            [carId, returnDate, pickupDate]
        );

        if (existingBookings.length > 0) {
            return res.status(400).json({
                success: false,
                message: "Car is already booked for the selected dates"
            });
        }


        
       
        // Calculate total days (return day not included in charge)
        const pickup = new Date(pickupDate + 'T00:00:00');
        const return_d = new Date(returnDate + 'T00:00:00');
        const timeDiff = return_d - pickup;
        // Calculate days difference (return date - pickup date)
        // Return day is NOT counted in rental days
        // For example: pickup Jan 1, return Jan 2 = 1 day rental
        // For example: pickup Jan 1, return Jan 3 = 2 days rental
        const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
        
        // Ensure minimum of 1 day rental
        const rentalDays = Math.max(daysDiff, 1);

        // Calculate base price (before discount and VAT)
        const basePrice = car.price_per_day * rentalDays;
        
        // Calculate discount (10% if rental days > 29)
        const discountRate = rentalDays > 29 ? 0.10 : 0;
        const discountAmount = basePrice * discountRate;
        const priceAfterDiscount = basePrice - discountAmount;
        
        // Calculate VAT (15% on discounted price)
        const vatRate = 0.15;
        const vatAmount = priceAfterDiscount * vatRate;
        
        // Calculate total price (discounted price + VAT)
        const totalPrice = priceAfterDiscount + vatAmount;

        // Get branch_id from car 
        if (!car.branch_id) {
            return res.status(400).json({
                success: false,
                message: "Car branch information is missing"
            });
        }

        // Insert booking into database
        // Note: total_days is a generated column, so we don't insert it
        // Note: price_per_day must be stored in booking table (required field)
        // Note: Car status remains "available" - it will be hidden from available cars list
        // via the getAvailableCars query which excludes cars with pending/confirmed bookings
        const [result] = await pool.execute(
            `INSERT INTO bookings (
                car_id, 
                user_id,
                branch_id,
                pickup_date, 
                return_date,
                price_per_day,
                total_price, 
                status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [carId, userId, car.branch_id, pickupDate, returnDate, car.price_per_day, totalPrice]
        );

        // Get the created booking with car details
        const [bookingRows] = await pool.execute(
            `SELECT b.*, 
                    c.brand, c.model, c.year, c.category, c.image, c.price_per_day,
                    br.name as branch_name, br.city as branch_city, br.address as branch_address
             FROM bookings b
             JOIN cars c ON b.car_id = c.id
             LEFT JOIN branches br ON b.branch_id = br.id
             WHERE b.id = ?`,
            [result.insertId]
        );

        const booking = bookingRows[0];

        // Format image URL for booking response
        const baseUrl = 'http://localhost:5000';
        let carImageUrl = null;
        if (booking.image) {
            const filename = booking.image.replace(/^\/?uploads\//, '');
            carImageUrl = `${baseUrl}/uploads/${filename}`;
        }

        // Format the booking response
        const formattedBooking = {
            id: booking.id,
            car: {
                id: booking.car_id,
                brand: booking.brand,
                model: booking.model,
                year: booking.year,
                category: booking.category,
                image: carImageUrl,
                pricePerDay: parseFloat(booking.price_per_day)
            },
            branch: {
                id: booking.branch_id,
                name: booking.branch_name,
                city: booking.branch_city,
                address: booking.branch_address
            },
            user: userId,
            pickupDate: toDateOnly(booking.pickup_date),
            returnDate: toDateOnly(booking.return_date),
            totalDays: booking.total_days, // Computed column from database
            status: booking.status,
            price: parseFloat(booking.total_price),
            createdAt: booking.created_at || new Date().toISOString()
        };

        return res.json({
            success: true,
            message: "Car rental request submitted successfully",
            booking: formattedBooking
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
 * Get customer's bookings
 * Requires authentication - only logged-in customers can view their own bookings
 */
export const getMyBookings = async (req, res) => {
    try {
        // Get authenticated user
        const { id: userId } = req.user;

        // Get all bookings for this user with car and branch details
        const [bookings] = await pool.execute(
           `SELECT 
            b.id,
            b.car_id,
            b.user_id,
            DATE_FORMAT(b.pickup_date, '%Y-%m-%d') AS pickup_date,
            DATE_FORMAT(b.return_date, '%Y-%m-%d') AS return_date,
            b.status,
            b.total_price,
            b.created_at,
            c.brand, c.model, c.year, c.category, c.image,
            br.city as location, br.name as branch_name
            FROM bookings b
            JOIN cars c ON b.car_id = c.id
            LEFT JOIN branches br ON b.branch_id = br.id
            WHERE b.user_id = ?
            ORDER BY b.created_at DESC`,
            [userId]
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

            return {
                _id: booking.id, // Frontend uses _id
                car: {
                    id: booking.car_id,
                    brand: booking.brand,
                    model: booking.model,
                    year: booking.year,
                    category: booking.category,
                    image: imageUrl,
                    location: booking.location || 'Not specified'
                },
                user: userId,
                pickupDate: toDateOnly(booking.pickup_date),
                returnDate: toDateOnly(booking.return_date),
                status: booking.status,
                price: parseFloat(booking.total_price),
                createdAt: booking.created_at || new Date().toISOString()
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
};

export const getLocations = async (req, res) => {
    try {
        const [locations] = await pool.execute(
            `SELECT DISTINCT name FROM branches ORDER BY name ASC`
        );
        return res.json({
            success: true,
            message: "Locations retrieved successfully",
            locations: locations.map(loc => loc.name),
            count: locations.length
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
 * Get booked dates for a specific car
 * Public endpoint - helps users see which dates are unavailable
 */
export const getCarBookedDates = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Car ID is required"
            });
        }

        // Get all confirmed and pending bookings for this car
        const [bookings] = await pool.execute(
            `SELECT DATE_FORMAT(pickup_date, '%Y-%m-%d') AS pickup_date,
                    DATE_FORMAT(return_date, '%Y-%m-%d') AS return_date
             FROM bookings 
             WHERE car_id = ? 
             AND status IN ('pending', 'confirmed')
             ORDER BY pickup_date ASC`,
            [id]
        );

        // Dates are already formatted as strings by DATE_FORMAT
        const bookedDates = bookings.map(booking => ({
            pickupDate: booking.pickup_date,
            returnDate: booking.return_date
        }));

        return res.json({
            success: true,
            message: "Booked dates retrieved successfully",
            bookedDates: bookedDates
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
