const express = require('express');
const router = express.Router();
const User = require('../models/userSchema');
const productSchema = require('../models/productSchema');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const slugify = require('slugify');
const productController = {
addproduct: async (req, res) => {
    try {
        const { name, slug, description, price } = req.body;
        const existingProduct = await productSchema.findOne({ slug });
        if (existingProduct) {
            return res.status(400).json({ message: 'Product with this slug already exists' });
        }
        const product = await productSchema.create({
            name,
            slug,
            description,
            price,

        });
        res.status(201).json({ message: 'Product added successfully', product });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
},
 getAllProducts: async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search || '';
        const sortBy = req.query.sortBy || 'createdAt';
        const order = req.query.order === 'desc' ? -1 : 1;
        const minPrice = parseFloat(req.query.minPrice) || 0;
        const maxPrice = parseFloat(req.query.maxPrice) || Number.MAX_VALUE;
        const category = req.query.category || '';
       const stock = req.query.stock || '';
       let query = {
            name: { $regex: search, $options: 'i' },
            price: { $gte: minPrice, $lte: maxPrice },
        };
        if (category) {
            query.category = category;
        }
        if (stock) {
            query.stock = { $gt: 0 };
        }
        const products = await productSchema.find(query).sort({ [sortBy]: order }).skip(skip).limit(limit);
        const total = await productSchema.countDocuments(query);
        res.status(200).json({message: 'Products retrieved successfully', products, total, page, totalPages: Math.ceil(total / limit) });
        
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
},
getProductBySlug: async (req, res) => {
    try {
        const product = await productSchema.findOne({ slug: req.params.slug });
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product retrieved successfully', product });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
},
updateProduct: async (req, res) => {
    try {
        const { name, description, price, stock, category } = req.body;
        const product = await productSchema.findOneAndUpdate(
            { slug: req.params.slug },
            { name, description, price, stock, category },
            { new: true }
        );
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product updated successfully', product });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
},
// router.put('/products/:slug', async (req, res) => {
//     try {
//         const product = await productSchema.findOne({ slug: req.params.slug });
//         if (!product) {
//             return res.status(404).json({ message: 'Product not found' });
//         }
//         product.isActive = !product.isActive;
//         await product.save();
//         res.status(200).json({ message: 'Product status toggled successfully', product });
    
//     } catch (error) {
//         res.status(500).json({ message: 'Server error' });
//     }
// });
deleteProduct: async (req, res) => {
    try {   
        const product = await productSchema.findOneAndDelete({ slug: req.params.slug });
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
},
}
module.exports = productController;