import express from 'express';
import { getAvailableCars, getCarById, rentCar, getMyBookings , getLocations, getCarBookedDates} from '../controllers/carsController.js';
import { protect } from '../middleware/authmid.js';
import { customerOnly } from '../middleware/customerOnly.js';

const carsRouter = express.Router();

// Public routes - no authentication required
// Accessible to both authenticated users and visitors
carsRouter.get("/available", getAvailableCars);



// Protected routes - requires authentication and customer role
// Only customers can rent cars and view their bookings
carsRouter.get("/bookings/my", protect, customerOnly, getMyBookings);
carsRouter.post("/rent", protect, customerOnly, rentCar);



// Public route - must come after specific routes
carsRouter.get("/:id", getCarById);
carsRouter.get("/:id/booked-dates", getCarBookedDates);
carsRouter.get("/locations/all", getLocations);




export default carsRouter;

