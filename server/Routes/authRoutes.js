import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from "mongoose";
import {User} from '../model/usersSchema.js'

const router = express.Router();


// REGISTER

router.post("/register", async (req, res) => {

  try {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    const user = await User.create({

      name,
      email,
      password: hashedPassword,

      // Each user gets a separate tenant
    tenantId: new mongoose.Types.ObjectId().toString()

    });

    const token = jwt.sign(

      {
        userId: user._id.toString(),
        tenantId: user.tenantId

      },

      process.env.JWT_SECRET,

      { expiresIn: "1d" }

    );

    res.status(201).json({

      message: "Registration successful",

      token,

      user: {
        name: user.name,
        email: user.email
      }

    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

});


// LOGIN

router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(

      {
        userId: user._id.toString(),
        tenantId: user.tenantId

      },

      process.env.JWT_SECRET,

      { expiresIn: "1d" }

    );

    res.json({

      message: "Login successful",

      token,

      user: {
        name: user.name,
        email: user.email
      }

    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

});

export default router