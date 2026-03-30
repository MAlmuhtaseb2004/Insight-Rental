import express from 'express';
import { protect } from '../middleware/authmid.js';
import { adminOnly } from '../middleware/adminOnly.js';
import { addCar, updateCar, deleteCar, getAllCars, getAllBookings, updateBooking , getAdminDashboardData, getAllBranches, addBranch, updateBranch, deleteBranch, getBranchStats } from '../controllers/adminController.js';
import upload from '../middleware/upload.js';

const adminRouter = express.Router();

// Car management routes
adminRouter.post(
  "/cars/add",
  protect,          // Token validation
  adminOnly,        // Must be admin
  upload.single("image"), // Parse multipart/form-data
  addCar            // Controller
);

adminRouter.put(
  "/cars/update/:id",
  protect,          // Token validation
  adminOnly,        // Must be admin
  upload.single("image"), // Parse multipart/form-data (optional for updates)
  updateCar         // Controller
);

adminRouter.delete(
  "/cars/delete/:id",
  protect,          // Token validation
  adminOnly,        // Must be admin
  deleteCar         // Controller
);

adminRouter.get(
  "/cars/all",
  protect,          // Token validation
  adminOnly,        // Must be admin
  getAllCars        // Controller
);

// Booking management routes
adminRouter.get(
  "/bookings/all",
  protect,          // Token validation
  adminOnly,        // Must be admin
  getAllBookings    // Controller
);

adminRouter.put(
  "/bookings/update/:id",
  protect,          // Token validation
  adminOnly,        // Must be admin
  updateBooking     // Controller
);

adminRouter.get(
  "/dashboard",
  protect,          // Token validation
  adminOnly,        // Must be admin
  getAdminDashboardData // Controller
)




// Branch management routes
adminRouter.get(
  "/branches/all",
  protect,
  adminOnly,
  getAllBranches
);

adminRouter.post(
  "/branches/add",
  protect,
  adminOnly,
  addBranch
);

adminRouter.put(
  "/branches/update/:id",
  protect,
  adminOnly,
  updateBranch
);

adminRouter.delete(
  "/branches/delete/:id",
  protect,
  adminOnly,
  deleteBranch
);

adminRouter.get(
  "/branches/:id/stats",
  protect,
  adminOnly,
  getBranchStats
);

export default adminRouter;