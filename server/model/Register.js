import mongoose from "mongoose";

const registerSchema=new mongoose.Schema({
    name:String,
    email:{
        type:String,
        unique:true
    },
    password:String
})
export const Register = mongoose.model('Register',registerSchema)