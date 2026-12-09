import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    Name: {
        type: String,
        required: true
    },

    courses: {
        type: [String],
        default: []
    },

    age: {
        type: Number,
        min: 10,
        required: true
    },

    phone: {
        type: String,
        unique: true,
        index: true
    }
});

export const User = mongoose.model("User", userSchema);