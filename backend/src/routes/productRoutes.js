import express from 'express';
import { body } from 'express-validator';
import {
    createProduct,
    getProductsByStore,
    getProductById,
    updateProduct,
    deleteProduct,
} from '../controllers/productController.js';
import { protect } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = express.Router();

// Validation rules
const productValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Product name is required')
        .isLength({ max: 200 })
        .withMessage('Product name cannot exceed 200 characters'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Product description is required')
        .isLength({ max: 1000 })
        .withMessage('Description cannot exceed 1000 characters'),
    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be a positive number'),
    body('stock')
        .isInt({ min: 0 })
        .withMessage('Stock must be a non-negative integer'),
];

// Public routes
router.get('/store/:storeId', getProductsByStore); // Get all products for a store
router.get('/:id', getProductById); // Get product by ID

// Protected routes (require authentication)
router.use(protect);

router.post('/', uploadImage.single('image'), productValidation, createProduct); // Create product
router.put('/:id', uploadImage.single('image'), productValidation, updateProduct); // Update product
router.delete('/:id', deleteProduct); // Delete product

export default router;
