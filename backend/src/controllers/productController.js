import Product from '../models/Product.js';
import Store from '../models/Store.js';
import { validationResult } from 'express-validator';
import { uploadToCloudinary } from '../utils/cloudinary.js';

// @desc    Create a new product
// @route   POST /api/products
// @access  Private (Store Owner)
export const createProduct = async (req, res) => {
    try {
        // Validate request
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        // Get user's store
        const store = await Store.findOne({ ownerId: req.user._id, isActive: true });
        if (!store) {
            return res.status(404).json({
                success: false,
                message: 'You do not have an active store',
            });
        }

        // Check if store is approved
        if (store.status !== 'approved') {
            return res.status(403).json({
                success: false,
                message: 'Your store must be approved before adding products',
            });
        }

        // Upload image to Cloudinary
        let imageUrl;
        if (req.file) {
            imageUrl = await uploadToCloudinary(req.file.path, 'products');
        } else if (req.body.image) {
            imageUrl = req.body.image;
        } else {
            return res.status(400).json({
                success: false,
                message: 'Product image is required',
            });
        }

        // Create product
        const product = await Product.create({
            storeId: store._id,
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            image: imageUrl,
            stock: req.body.stock,
        });

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product,
        });
    } catch (error) {
        console.error('Create product error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating product',
            error: error.message,
        });
    }
};

// @desc    Get all products for a store
// @route   GET /api/products/store/:storeId
// @access  Public
export const getProductsByStore = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;

        const products = await Product.find({
            storeId: req.params.storeId,
            isActive: true,
        })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const count = await Product.countDocuments({
            storeId: req.params.storeId,
            isActive: true,
        });

        res.status(200).json({
            success: true,
            data: products,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count,
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: error.message,
        });
    }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            isActive: true,
        }).populate('storeId', 'name image');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        res.status(200).json({
            success: true,
            data: product,
        });
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching product',
            error: error.message,
        });
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Store Owner)
export const updateProduct = async (req, res) => {
    try {
        // Validate request
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        // Get user's store
        const store = await Store.findOne({ ownerId: req.user._id, isActive: true });
        if (!store) {
            return res.status(404).json({
                success: false,
                message: 'You do not have an active store',
            });
        }

        // Check ownership
        if (product.storeId.toString() !== store._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this product',
            });
        }

        // Upload new image if provided
        let imageUrl = product.image;
        if (req.file) {
            imageUrl = await uploadToCloudinary(req.file.path, 'products');
        } else if (req.body.image) {
            imageUrl = req.body.image;
        }

        // Update product
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            {
                name: req.body.name || product.name,
                description: req.body.description || product.description,
                price: req.body.price !== undefined ? req.body.price : product.price,
                stock: req.body.stock !== undefined ? req.body.stock : product.stock,
                image: imageUrl,
            },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: updatedProduct,
        });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating product',
            error: error.message,
        });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Store Owner)
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found',
            });
        }

        // Get user's store
        const store = await Store.findOne({ ownerId: req.user._id, isActive: true });
        if (!store) {
            return res.status(404).json({
                success: false,
                message: 'You do not have an active store',
            });
        }

        // Check ownership
        if (product.storeId.toString() !== store._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to delete this product',
            });
        }

        // Soft delete
        product.isActive = false;
        await product.save();

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
        });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting product',
            error: error.message,
        });
    }
};
