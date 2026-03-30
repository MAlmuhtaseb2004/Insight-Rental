/**
 * Middleware to restrict access to customers only
 * Prevents admins from accessing customer-specific routes like booking cars
 */

export const customerOnly = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    if (req.user.role !== 'customer') {
        return res.status(403).json({
            success: false,
            message: "Access denied. This feature is only available for customers."
        });
    }

    next();
};

