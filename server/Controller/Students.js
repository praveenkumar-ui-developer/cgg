import cloudinary from "../cloudinary.js";
import { Student } from "../model/Student.js";
export const createStudent = async (req, res) => {
    try {

        // 1. Get image from Multer
        const file = req.file;

        // 2. Upload image to Cloudinary
        const result = await new Promise((resolve, reject) => {

            cloudinary.uploader.upload_stream(
                { folder: "students" },

                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }

            ).end(file.buffer);

        });

        // 3. Save student in MongoDB
        const student = await Student.create({
            name: req.body.name,
            email: req.body.email,
            image: result.secure_url
        });

        // 4. Send response
        res.status(201).json({
            message: "Student created successfully",
            data: student
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};