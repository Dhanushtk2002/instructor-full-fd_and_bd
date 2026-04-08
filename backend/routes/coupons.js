const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const { protect, admin } = require('../middleware/auth');

// Get all coupons
router.get('/', protect, admin, async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        res.json(coupons);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a new coupon
router.post('/', protect, admin, async (req, res) => {
    const { code, discountValue, expiryDate, discountType, usageLimit, minOrderAmount } = req.body;

    if (!code || !discountValue || !expiryDate) {
        return res.status(400).json({ message: 'Code, Discount Value, and Expiry Date are required.' });
    }

    try {
        const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
        if (existingCoupon) {
            return res.status(400).json({ message: 'Coupon code already exists.' });
        }

        const newCoupon = new Coupon({
            code,
            discountValue,
            discountType: discountType || 'percentage',
            expiryDate,
            usageLimit: usageLimit || 0,
            minOrderAmount: minOrderAmount || 0,

        });

        await newCoupon.save();
        res.status(201).json(newCoupon);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Validate Coupon
router.post('/validate', async (req, res) => {
    const { code, orderAmount } = req.body;

    if (!code) {
        return res.status(400).json({ message: 'Coupon code is required.' });
    }

    try {
        const coupon = await Coupon.findOne({ code: code.toUpperCase() });

        if (!coupon) {
            return res.status(404).json({ message: 'Invalid coupon code.' });
        }

        if (!coupon.isActive) {
            return res.status(400).json({ message: 'This coupon is inactive.' });
        }

        if (new Date() > new Date(coupon.expiryDate)) {
            return res.status(400).json({ message: 'This coupon has expired.' });
        }

        if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
            return res.status(400).json({ message: 'This coupon usage limit has been reached.' });
        }

        if (orderAmount && orderAmount < coupon.minOrderAmount) {
            return res.status(400).json({ message: `Minimum order amount for this coupon is ${coupon.minOrderAmount}` });
        }

        // Calculate Discount
        let discountAmount = 0;
        if (coupon.discountType === 'percentage') {
            discountAmount = (orderAmount * coupon.discountValue) / 100;
            if (coupon.maxDiscountAmount > 0) {
                discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
            }
        } else {
            discountAmount = coupon.discountValue;
        }

        res.json({
            isValid: true,
            discountAmount,
            coupon
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete Coupon
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        await Coupon.findByIdAndDelete(req.params.id);
        res.json({ message: 'Coupon deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
