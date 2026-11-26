import mongoose from "mongoose";
import User from "../models/user.model.js";
import { AppError } from "../errors/AppError.js";





export const findAllUsers = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, role, search } = req.validatedQuery || req.query;

        const filter = {};

        // Role filter (e.g., ?role=admin or ?role=user)
        if (role) {
            filter.role = role;
        }

        // Case-insensitive search on name or email (e.g., ?search=vishal)
        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.$or = [
                { name: { $regex: escapedSearch, $options: "i" } },
                { email: { $regex: escapedSearch, $options: "i" } }
            ];
        }

        const skip = (Number(page) - 1) * Number(limit);

        const [users, totalUsers] = await Promise.all([
            User.find(filter)
                .skip(skip)
                .limit(Number(limit))
                .sort({ createdAt: -1 }),
            User.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            pagination: {
                totalUsers,
                currentPage: Number(page),
                totalPages: Math.ceil(totalUsers / Number(limit)),
                limit: Number(limit)
            },
            AllUsers: users
        });
    } catch (err) {
        console.error(err);
        next(err);
    }
};




export const findOneUserById = async (req, res, next) =>{
    try{
        if(!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success : false,
                message : "Invalid User ID!!"
            })
        }

        const singleUser = await User.findById(req.params.id)

        if(!singleUser) {
            // return res.status(404).json({
            //     success : false,
            //     message : "User not found!!"
            // })

             return next(new AppError("User not found!!", 404))
        }

        return res.status(200).json({
            success : true,
            singleUser
        })
    }
    catch(err) {
        console.error(err)

        next(err)
    }
}



export const updateUser = async(req, res, next) =>{
    try{
        if(!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success : false,
                message : "Invalid User ID!!"
            })
        }
        const {name, email} = req.body

        const updateData = {}

        if(name !== undefined) {
            updateData.name = name
        }
        if(email !== undefined){
            updateData.email = email
        }

        const user = await User.findByIdAndUpdate(req.params.id, updateData, {returnDocument : "after", runValidators : true})

        if(!user) {
            return next(new AppError("User not found!", 404))
        }

        // console.log("User updated sucessfully")

        return res.status(200).json({
            success : true,
            message: "User updated sucessfully",
            user
        })
    }

     catch(err) {
        console.error(err)

        if(err.code === 11000 && (err.keyPattern?.email || err.keyValue?.email)) {
            return next(new AppError("Email already exists", 409))
        }

        next(err)
    }
}


export const deleteUser = async (req, res, next) =>{
    // console.log("🔥 deleteUser controller executed");

    try{
        if(!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success : false,
                message : "Invalid User ID!!"
            })
        }

        const user = await User.findByIdAndDelete(req.params.id)

        if(!user) {
            return next(new AppError("User not found!", 404))
        }

        return res.status(200).json({
            success : true,
            message : "User Deleted Sucessfully!!",
            deletedUser : user
        })
    }
         catch(err) {
        console.error(err)
        next(err)
    }
}


