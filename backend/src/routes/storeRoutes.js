import express from 'express';
import { body } from 'express-validator';
import {
    createStore,
    getStoreByOwner,
    updateStore,
    deleteStore,
    getAllStores,
    getStoreById,
    updateStoreStatus,
} from '../controllers/storeController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = express.Router();

// Validation rules
const storeValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Store name is required')
        .isLength({ min: 3, max: 100 })
        .withMessage('Store name must be between 3 and 100 characters'),
    body('address').trim().notEmpty().withMessage('Store address is required'),
    body('bio')
        .trim()
        .notEmpty()
        .withMessage('Store bio is required')
        .isLength({ max: 500 })
        .withMessage('Bio cannot exceed 500 characters'),
    body('category')
        .trim()
        .notEmpty()
        .withMessage('Store category is required')
        .isIn(['food', 'electronics', 'clothing', 'books', 'beauty', 'sports', 'home', 'other'])
        .withMessage('Invalid category'),
    body('gpsLocation.lat').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
    body('gpsLocation.lng').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
];

// Public routes
router.get('/', getAllStores); // Get all approved stores
router.get('/:id', getStoreById); // Get store by ID

// Protected routes (require authentication)
router.use(protect);

// Store owner routes
router.post('/', uploadImage.fields([
    { name: 'image', maxCount: 1 },
    { name: 'ownerIdImage', maxCount: 1 }
]), storeValidation, createStore); // Apply for a store

router.get('/owner/me', getStoreByOwner); // Get current user's store

router.put('/:id', uploadImage.single('image'), storeValidation, updateStore); // Update store info

router.delete('/:id', deleteStore); // Delete/deactivate store

// Admin only routes
router.patch('/:id/status', restrictTo('admin'), updateStoreStatus); // Approve/reject store

export default router;
