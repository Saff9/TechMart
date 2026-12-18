import AppError from '../utils/appError.js';


export const authorize = (requiredRole) => {
  return (req, res, next) => {

    if (!req.user) {
      throw new AppError('Not authorized, no token provided', 401);
    }

    if (req.user.role !== requiredRole) {
      throw new AppError('Not authorized to perform this action', 403);
    }

    next();
  };
};
