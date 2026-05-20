const express = require('express');
const router = express.Router();
const User = require('../models/userSchema');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userData = {


 register: async (req, res) => {
    console.log("Register endpoint hit");
    try {
        const { name, email, password} = req.body;
        console.log("Received data:", { name, email, password });
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already in use' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });
        res.status(201).json({ message: 'User registered successfully', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
},

 login : async  (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        const token = jwt.sign({ userId: user._id }, 'your_jwt_secret', { expiresIn: '7d' });
        res.status(200).json({message:"Login successful", token, user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }   

},
getProfile: async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.status(200).json({ user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }

   
},
updateProfile: async (req, res) => {
    try {
        const { name, address } = req.body;
        const user = await User.findByIdAndUpdate(req.user._id, { name, address }, { new: true }).select('-password');
        res.status(200).json({ message: "User updated successfully", user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
},
}
module.exports = userData;