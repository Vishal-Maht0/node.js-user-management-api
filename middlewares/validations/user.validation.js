import Joi from "joi";
import { AppError } from "../../errors/AppError.js";

export const updateUserValidation = Joi.object({
    name: Joi.string().trim().min(2).max(30),
    email: Joi.string().trim().email().lowercase()
}).min(1);

export const validateUpdateUser = (req, res, next) => {
    const { error, value } = updateUserValidation.validate(req.body, {
        abortEarly: false,
        stripUnknown: true
    });

    if (error) {
        const message = error.details.map((err) => err.message).join(", ");
        return next(new AppError(message, 400));
    }

    req.body = value;
    next();
};

// --- NEW: Pagination, Search & Role Filter Validation ---
export const getUsersQueryValidation = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(10),
    role: Joi.string().valid("user", "admin"),
    search: Joi.string().trim().min(1).max(50)
});

export const validateGetUsersQuery = (req, res, next) => {
    const { error, value } = getUsersQueryValidation.validate(req.query, {
        abortEarly: false,
        stripUnknown: true
    });

    if (error) {
        const message = error.details.map((err) => err.message).join(", ");
        return next(new AppError(message, 400));
    }

    // Express v5 safe: req.query read-only hota hai, isliye validatedQuery use kar rahe hain
    req.validatedQuery = value;
    next();
};