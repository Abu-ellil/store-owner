import Store from '../models/Store.js';
import { validationResult } from 'express-validator';
import { uploadToCloudinary } from '../utils/cloudinary.js';

// @desc    Create a new store application
// @route   POST /api/stores
// @access  Private
export const createStore = async (req, res) => {
    try {
        // Validate request
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        // Check if user already has a store
        const existingStore = await Store.findOne({ ownerId: req.user._id, isActive: true });
        if (existingStore) {
            return res.status(400).json({
                success: false,
                message: 'You already have an active store application',
            });
        }

        // Upload images to Cloudinary
        let imageUrl, ownerIdImageUrl;

        if (req.files?.image) {
            imageUrl = await uploadToCloudinary(req.files.image[0].path, 'stores');
        } else if (req.body.image) {
            imageUrl = req.body.image; // If already uploaded from frontend
        }

        if (req.files?.ownerIdImage) {
            ownerIdImageUrl = await uploadToCloudinary(req.files.ownerIdImage[0].path, 'owner-ids');
        } else if (req.body.ownerIdImage) {
            ownerIdImageUrl = req.body.ownerIdImage;
        }

        // Create store
        const store = await Store.create({
            ownerId: req.user._id,
            name: req.body.name,
            address: req.body.address,
            gpsLocation: req.body.gpsLocation || null,
            bio: req.body.bio,
            image: imageUrl,
            category: req.body.category,
            ownerIdImage: ownerIdImageUrl,
            status: 'pending',
        });

        res.status(201).json({
            success: true,
            message: 'Store application submitted successfully',
            data: store,
        });
    } catch (error) {
        console.error('Create store error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating store',
            error: error.message,
        });
    }
};

// @desc    Get current user's store
// @route   GET /api/stores/owner/me
// @access  Private
export const getStoreByOwner = async (req, res) => {
    try {
        const store = await Store.findOne({ ownerId: req.user._id, isActive: true });

        if (!store) {
            return res.status(404).json({
                success: false,
                message: 'No store found for this user',
            });
        }

        res.status(200).json({
            success: true,
            data: store,
        });
    } catch (error) {
        console.error('Get store error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching store',
            error: error.message,
        });
    }
};

// @desc    Update store information
// @route   PUT /api/stores/:id
// @access  Private (Store Owner)
export const updateStore = async (req, res) => {
    try {
        // Validate request
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const store = await Store.findById(req.params.id);

        if (!store) {
            return res.status(404).json({
                success: false,
                message: 'Store not found',
            });
        }

        // Check ownership
        if (store.ownerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to update this store',
            });
        }

        // Upload new image if provided
        let imageUrl = store.image;
        if (req.file) {
            imageUrl = await uploadToCloudinary(req.file.path, 'stores');
        } else if (req.body.image) {
            imageUrl = req.body.image;
        }

        // Update fields
        const updateData = {
            name: req.body.name || store.name,
            address: req.body.address || store.address,
            bio: req.body.bio || store.bio,
            category: req.body.category || store.category,
            image: imageUrl,
        };

        if (req.body.gpsLocation) {
            updateData.gpsLocation = req.body.gpsLocation;
        }

        const updatedStore = await Store.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Store updated successfully',
            data: updatedStore,
        });
    } catch (error) {
        console.error('Update store error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating store',
            error: error.message,
        });
    }
};

// @desc    Delete/deactivate store
// @route   DELETE /api/stores/:id
// @access  Private (Store Owner)
export const deleteStore = async (req, res) => {
    try {
        const store = await Store.findById(req.params.id);

        if (!store) {
            return res.status(404).json({
                success: false,
                message: 'Store not found',
            });
        }

        // Check ownership
        if (store.ownerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to delete this store',
            });
        }

        // Soft delete
        store.isActive = false;
        await store.save();

        res.status(200).json({
            success: true,
            message: 'Store deactivated successfully',
        });
    } catch (error) {
        console.error('Delete store error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting store',
            error: error.message,
        });
    }
};

// @desc    Get all approved stores
// @route   GET /api/stores
// @access  Public
export const getAllStores = async (req, res) => {
    try {
        const { category, search, page = 1, limit = 10 } = req.query;

        const query = { status: 'approved', isActive: true };

        if (category) {
            query.category = category;
        }

        if (search) {
            query.$text = { $search: search };
        }

        const stores = await Store.find(query)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 })
            .select('-ownerIdImage');

        const count = await Store.countDocuments(query);

        res.status(200).json({
            success: true,
            data: stores,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count,
        });
    } catch (error) {
        console.error('Get stores error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching stores',
            error: error.message,
        });
    }
};

// @desc    Get store by ID
// @route   GET /api/stores/:id
// @access  Public
export const getStoreById = async (req, res) => {
    try {
        const store = await Store.findOne({
            _id: req.params.id,
            status: 'approved',
            isActive: true,
        }).select('-ownerIdImage');

        if (!store) {
            return res.status(404).json({
                success: false,
                message: 'Store not found',
            });
        }

        res.status(200).json({
            success: true,
            data: store,
        });
    } catch (error) {
        console.error('Get store error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching store',
            error: error.message,
        });
    }
};

// @desc    Update store status (approve/reject)
// @route   PATCH /api/stores/:id/status
// @access  Private (Admin only)
export const updateStoreStatus = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be "approved" or "rejected"',
            });
        }

        const updateData = { status };
        if (status === 'rejected' && rejectionReason) {
            updateData.rejectionReason = rejectionReason;
        }

        const store = await Store.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true,
        });

        if (!store) {
            return res.status(404).json({
                success: false,
                message: 'Store not found',
            });
        }

        res.status(200).json({
            success: true,
            message: `Store ${status} successfully`,
            data: store,
        });
    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating store status',
            error: error.message,
        });
    }
};
