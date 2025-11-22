import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Store from '../models/Store.js';
import { validationResult } from 'express-validator';

// @desc    Create a new order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res) => {
    try {
        // Validate request
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { storeId, items, deliveryAddress, notes } = req.body;

        // Verify store exists and is approved
        const store = await Store.findById(storeId);
        if (!store || store.status !== 'approved' || !store.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Store not found or not available',
            });
        }

        // Validate products and calculate total
        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await Product.findById(item.productId);

            if (!product || !product.isActive) {
                return res.status(404).json({
                    success: false,
                    message: `Product ${item.productId} not found`,
                });
            }

            if (product.storeId.toString() !== storeId) {
                return res.status(400).json({
                    success: false,
                    message: `Product ${product.name} does not belong to this store`,
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
                });
            }

            orderItems.push({
                productId: product._id,
                productName: product.name,
                quantity: item.quantity,
                price: product.price,
            });

            totalAmount += product.price * item.quantity;

            // Update product stock
            product.stock -= item.quantity;
            await product.save();
        }

        // Create order
        const order = await Order.create({
            storeId,
            customerId: req.user._id,
            items: orderItems,
            totalAmount,
            deliveryAddress,
            customerPhone: req.user.phone,
            notes,
        });

        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: order,
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating order',
            error: error.message,
        });
    }
};

// @desc    Get orders for current user's store
// @route   GET /api/orders/store/me
// @access  Private (Store Owner)
export const getOrdersByStore = async (req, res) => {
    try {
        // Get user's store
        const store = await Store.findOne({ ownerId: req.user._id, isActive: true });
        if (!store) {
            return res.status(404).json({
                success: false,
                message: 'You do not have an active store',
            });
        }

        const { status, page = 1, limit = 10 } = req.query;

        const query = { storeId: store._id };
        if (status) {
            query.status = status;
        }

        const orders = await Order.find(query)
            .populate('customerId', 'firstName lastName phone')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const count = await Order.countDocuments(query);

        res.status(200).json({
            success: true,
            data: orders,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count,
        });
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching orders',
            error: error.message,
        });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('customerId', 'firstName lastName phone')
            .populate('storeId', 'name address image');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        // Check if user is the customer or store owner
        const store = await Store.findOne({ _id: order.storeId, ownerId: req.user._id });
        const isCustomer = order.customerId._id.toString() === req.user._id.toString();
        const isStoreOwner = store !== null;

        if (!isCustomer && !isStoreOwner) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to view this order',
            });
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching order',
            error: error.message,
        });
    }
};

// @desc    Update order status
// @route   PATCH /api/orders/:id/status
// @access  Private (Store Owner)
export const updateOrderStatus = async (req, res) => {
    try {
        // Validate request
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { status } = req.body;

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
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
        if (order.storeId.toString() !== store._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this order',
            });
        }

        // Validate status transition
        if (order.status === 'delivered' || order.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Cannot update status of completed or cancelled orders',
            });
        }

        order.status = status;
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Order status updated successfully',
            data: order,
        });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating order status',
            error: error.message,
        });
    }
};

// @desc    Cancel order
// @route   PATCH /api/orders/:id/cancel
// @access  Private (Customer or Store Owner)
export const cancelOrder = async (req, res) => {
    try {
        const { cancelReason } = req.body;

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found',
            });
        }

        // Check if user is customer or store owner
        const store = await Store.findOne({ _id: order.storeId, ownerId: req.user._id });
        const isCustomer = order.customerId.toString() === req.user._id.toString();
        const isStoreOwner = store !== null;

        if (!isCustomer && !isStoreOwner) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to cancel this order',
            });
        }

        // Check if order can be cancelled
        if (order.status === 'delivered' || order.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Cannot cancel completed or already cancelled orders',
            });
        }

        // Restore product stock
        for (const item of order.items) {
            const product = await Product.findById(item.productId);
            if (product) {
                product.stock += item.quantity;
                await product.save();
            }
        }

        order.status = 'cancelled';
        order.cancelReason = cancelReason || 'Cancelled by user';
        await order.save();

        res.status(200).json({
            success: true,
            message: 'Order cancelled successfully',
            data: order,
        });
    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({
            success: false,
            message: 'Error cancelling order',
            error: error.message,
        });
    }
};
