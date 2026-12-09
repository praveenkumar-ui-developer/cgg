import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
    name: String,
    email: String,
    image: String
});

export const Student = mongoose.model(
    "Student",
    studentSchema
);