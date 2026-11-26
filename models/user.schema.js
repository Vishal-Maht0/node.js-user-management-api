import mongoose from "mongoose";

 const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true,
        trim : true
    },

    email : {
        type : String,
        required : true,
        unique : true,
        lowercase : true,
        trim : true
    },
    
    password : {
        type : String,
        required : true,
        select : false
        },

    role : {
        type : String,
        default : "user"
        },

    tokenVersion : {
        type : Number,
        default : 0
        },

        refreshToken: {
            type : String,
            select : false,
            default : null
        }

 },{timestamps : true})


 export default userSchema