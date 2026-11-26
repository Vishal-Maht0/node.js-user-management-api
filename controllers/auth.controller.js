import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/AppError.js";

const generateTokens = (user) => {
    const accessToken = jwt.sign(
        {
            userId: user._id,
            name: user.name,
            role: user.role,
            tokenVersion: user.tokenVersion
        },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
        {
            userId: user._id,
            tokenVersion: user.tokenVersion
        },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
};

export const registerUser = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return next(new AppError("Email Already Exists", 409));
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword
        });
        await user.save();

        return res.status(201).json({
            success: true,
            message: "User Registered Successfully!!",
            user: {
                name,
                email
            }
        });
    } catch (err) {
        console.error(err);
        if (err.code === 11000 && err.keyPattern?.email) {
            return next(new AppError("Email Already Exists", 409));
        }
        next(err);
    }
};

export const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            return next(new AppError("Invalid Email and Password", 401));
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return next(new AppError("Invalid Email and Password!", 401));
        }

        const { accessToken, refreshToken } = generateTokens(user);

        user.refreshToken = refreshToken;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Login credentials are correct",
            accessToken,
            refreshToken
        });
    } catch (err) {
        console.error(err);
        next(err);
    }
};

export const refreshAccessToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return next(new AppError("Refresh token is required", 400));
        }

        let decoded;
        try {
            decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        } catch (err) {
            return next(new AppError("Invalid or expired refresh token", 401));
        }

        const user = await User.findById(decoded.userId).select("+refreshToken");

        if (!user || user.refreshToken !== refreshToken) {
            return next(new AppError("Refresh token revoked or invalid", 401));
        }

        if (user.tokenVersion !== decoded.tokenVersion) {
            return next(new AppError("Token version mismatch. Please login again", 401));
        }

        const tokens = generateTokens(user);
        user.refreshToken = tokens.refreshToken; // Token Rotation (Extra Security)
        await user.save();

        return res.status(200).json({
            success: true,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken
        });
    } catch (err) {
        next(err);
    }
};

export const logoutUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) {
            return next(new AppError("User Not Found", 404));
        }

        user.refreshToken = null;
        user.tokenVersion = (user.tokenVersion ?? 0) + 1; // Immediately invalidates current accessToken too
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    } catch (err) {
        next(err);
    }
};

export const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (currentPassword === newPassword) {
            return next(new AppError("New Password must be different from current password", 400));
        }

        const user = await User.findById(req.user.userId).select("+password");
        if (!user) {
            return next(new AppError("User Not Found", 404));
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return next(new AppError("Current Password is incorrect", 401));
        }

        const newPasswordHash = await bcrypt.hash(newPassword, 10);
        user.password = newPasswordHash;
        user.refreshToken = null; // Also clear refresh token on password change
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password Changed Successfully!!"
        });
    } catch (err) {
        next(err);
    }
};