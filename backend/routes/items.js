const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/items
// @desc    Add new item
// @access  Private
router.post('/items', protect, async (req, res) => {
    try {
        const { itemName, description, type, location, date, contactInfo } = req.body;

        if (!itemName || !description || !type || !location || !contactInfo) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const item = await Item.create({
            userId: req.user.id,
            itemName,
            description,
            type,
            location,
            date: date ? new Date(date) : Date.now(),
            contactInfo
        });

        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/items/search
// @desc    Search items by name or type
// @access  Private
router.get('/items/search', protect, async (req, res) => {
    try {
        const { name } = req.query;
        let query = {};
        
        if (name) {
            query = {
                $or: [
                    { itemName: { $regex: name, $options: 'i' } },
                    { type: { $regex: name, $options: 'i' } }
                ]
            };
        }

        const items = await Item.find(query).sort({ date: -1 });
        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/items
// @desc    Get all items
// @access  Private
router.get('/items', protect, async (req, res) => {
    try {
        const items = await Item.find().sort({ date: -1 });
        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   GET /api/items/:id
// @desc    Get item by ID
// @access  Private
router.get('/items/:id', protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }
        res.status(200).json(item);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   PUT /api/items/:id
// @desc    Update item
// @access  Private
router.put('/items/:id', protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        // Make sure the logged in user matches the item user
        if (item.userId.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized to update this item' });
        }

        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.status(200).json(updatedItem);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// @route   DELETE /api/items/:id
// @desc    Delete item
// @access  Private
router.delete('/items/:id', protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        // Make sure the logged in user matches the item user
        if (item.userId.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized to delete this item' });
        }

        await item.deleteOne();

        res.status(200).json({ id: req.params.id, message: 'Item removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;
