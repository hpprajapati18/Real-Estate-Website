import User from '../models/User.js';
import Property from '../models/Property.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getFavorites = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'favorites',
    match: { published: true },
    populate: { path: 'agent', select: 'name email phone avatar' },
  });
  res.json({ success: true, favorites: user.favorites });
});

export const addFavorite = asyncHandler(async (req, res) => {
  const property = await Property.findOne({ _id: req.params.propertyId, published: true });
  if (!property) throw new AppError('Property not found', 404);

  await User.findByIdAndUpdate(req.user._id, { $addToSet: { favorites: property._id } });
  res.status(201).json({ success: true, message: 'Property saved to favorites' });
});

export const removeFavorite = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $pull: { favorites: req.params.propertyId } });
  res.json({ success: true, message: 'Property removed from favorites' });
});
