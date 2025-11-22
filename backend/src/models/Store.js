import mongoose from 'mongoose';

const storeSchema = new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: [true, 'Store name is required'],
            trim: true,
            minlength: [3, 'Store name must be at least 3 characters'],
            maxlength: [100, 'Store name cannot exceed 100 characters'],
        },
        address: {
            type: String,
            required: [true, 'Store address is required'],
            trim: true,
        },
        gpsLocation: {
            lat: {
                type: Number,
                required: false,
            },
            lng: {
                type: Number,
                required: false,
            },
        },
        bio: {
            type: String,
            required: [true, 'Store bio is required'],
            trim: true,
            maxlength: [500, 'Bio cannot exceed 500 characters'],
        },
        image: {
            type: String,
            required: [true, 'Store image is required'],
        },
        category: {
            type: String,
            required: [true, 'Store category is required'],
            enum: {
                values: ['food', 'electronics', 'clothing', 'books', 'beauty', 'sports', 'home', 'other'],
                message: '{VALUE} is not a valid category',
            },
        },
        ownerIdImage: {
            type: String,
            required: [true, 'Owner ID image is required'],
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        rejectionReason: {
            type: String,
            default: null,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        totalReviews: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// Indexes for better query performance
storeSchema.index({ status: 1, createdAt: -1 });
storeSchema.index({ category: 1 });
storeSchema.index({ name: 'text', bio: 'text' });

// Virtual for products
storeSchema.virtual('products', {
    ref: 'Product',
    localField: '_id',
    foreignField: 'storeId',
});

// Instance method to check if store is approved
storeSchema.methods.isApproved = function () {
    return this.status === 'approved';
};

// Static method to find stores by owner
storeSchema.statics.findByOwner = function (ownerId) {
    return this.findOne({ ownerId, isActive: true });
};

const Store = mongoose.model('Store', storeSchema);

export default Store;
