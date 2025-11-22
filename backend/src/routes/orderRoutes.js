import express from 'express';
import { body } from 'express-validator';
import {
    createOrder,
    getOrdersByStore,
    getOrderById,
    updateOrderStatus,
    cancelOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Validation rules
const orderValidation = [
    body('items')
        .isArray({ min: 1 })
        .withMessage('Order must have at least one item'),
    body('items.*.productId')
        .notEmpty()
        .withMessage('Product ID is required'),
    body('items.*.quantity')
        .isInt({ min: 1 })
        .withMessage('Quantity must be at least 1'),
    body('deliveryAddress')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Delivery address cannot be empty'),
];

const statusValidation = [
    body('status')
        .isIn(['pending', 'preparing', 'ready_for_delivery', 'delivered', 'cancelled'])
        .withMessage('Invalid order status'),
];

// All routes require authentication
router.use(protect);

// Create order
router.post('/', orderValidation, createOrder);

// Get orders for current user's store
router.get('/store/me', getOrdersByStore);

// Get order by ID
router.get('/:id', getOrderById);

// Update order status
router.patch('/:id/status', statusValidation, updateOrderStatus);

// Cancel order
router.patch('/:id/cancel', cancelOrder);

export default router;
