/**
 * Middleware to restrict access to admins only
 * Prevents admins from accessing customer-specific routes like booking cars
 */
export const adminOnly = (req,res,next) =>
{
    if(req.user.role !='admin'){
        return res.json({success:false , message:"Access denied . Admins only"});
    }

    next() ; 
};