const express = require('express');
const router = express.Router();
const User = require('../models/userSchema');
const productSchema = require('../models/productSchema');
const orderSchema = require('../models/orderSchema');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const slugify = require('slugify');
router.post('/create-order', async (req, res) => {
    try {
        const { userId, items, shippingAddress } = req.body;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }
        const orderNumber = `ORD-${Date.now()}`;
        let subtotal = 0;
        const processedItems = [];
        const productsToUpdate = [];

        for (const item of items) {
            const product = await productSchema.findById(item.productId);
            if (!product) {
                return res.status(400).json({ message: `Product with ID ${item.productId} not found` });
            }   
            if (product.stock < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for product ${product.name}` });
            }

            subtotal += product.price * item.quantity;
            processedItems.push({
                product: item.productId,
                quantity: item.quantity,
                price: product.price,
                discountPrice: product.discountPrice || 0,
            });
            product.stock -= item.quantity;
            productsToUpdate.push(product);
        }       

        const tax = subtotal * 0.1; // Example tax calculation
        const shippingCost = 5; // Example shipping cost
        const total = subtotal + tax + shippingCost;

        const order = await orderSchema.create({
            user: userId,
            orderNumber,
            items: processedItems,
            subtotal,
            tax,
            shippingCost,
            total,
            shippingAddress,
        });

        // Save updated product stocks
        for (const product of productsToUpdate) {
            await product.save();
        }

        res.status(201).json({ message: 'Order created successfully', order });
    }
        catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
router.get('/orders/:userId', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const orders = await orderSchema.find({ user: req.params.userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('items.product');
        const total = await orderSchema.countDocuments({ user: req.params.userId });

        res.status(200).json({ message: 'Orders retrieved successfully', orders, total, page, totalPages: Math.ceil(total / limit) });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
router.get('/orders/:userId/:orderId', async (req, res) => {
    try {
        const order = await orderSchema.findOne({ _id: req.params.orderId, user: req.params.userId }).populate('items.product');
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        res.status(200).json({ message: 'Order retrieved successfully', order });
    }
    catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});
module.exports = router;