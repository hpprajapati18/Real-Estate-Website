import Property from '../models/Property.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const toNumber = (value, fallback = undefined) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseList = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value !== 'string') return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const normalizePropertyPayload = (body) => {
  const payload = { ...body };

  ['price', 'bedrooms', 'bathrooms', 'area'].forEach((field) => {
    if (payload[field] !== undefined) payload[field] = toNumber(payload[field]);
  });

  if (payload.featured !== undefined) payload.featured = payload.featured === true || payload.featured === 'true';
  if (payload.published !== undefined) payload.published = payload.published === true || payload.published === 'true';
  if (payload.amenities !== undefined) payload.amenities = parseList(payload.amenities);
  if (payload.nearbyPlaces !== undefined) payload.nearbyPlaces = parseList(payload.nearbyPlaces);

  if (payload.location) {
    const location = { ...payload.location };
    if (typeof location.coordinates === 'string') {
      location.coordinates = parseList(location.coordinates).map(Number);
    }
    payload.location = location;
  }

  if (payload.images) {
    const images = Array.isArray(payload.images) ? payload.images : parseList(payload.images);
    payload.images = images
      .map((image) => (typeof image === 'string' ? { url: image, alt: payload.title || 'Property image' } : image))
      .filter((image) => image?.url);
  }

  return payload;
};

const findOwnedProperty = async (propertyId, user) => {
  const property = await Property.findById(propertyId);
  if (!property) throw new AppError('Property not found', 404);

  const ownsProperty = property.agent.toString() === user._id.toString();
  if (!ownsProperty && user.role !== 'admin') {
    throw new AppError('You can only manage your own listings', 403);
  }
  return property;
};

export const listProperties = asyncHandler(async (req, res) => {
  const {
    search,
    city,
    minPrice,
    maxPrice,
    propertyType,
    listingType,
    bedrooms,
    bathrooms,
    minArea,
    maxArea,
    furnished,
    possessionStatus,
    featured,
    sort = 'newest',
  } = req.query;

  const filter = { published: true };

  if (search) {
    const regex = new RegExp(escapeRegex(String(search).slice(0, 80)), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { 'location.city': regex }];
  }
  if (city) filter['location.city'] = new RegExp(`^${escapeRegex(String(city).slice(0, 60))}$`, 'i');
  if (propertyType) filter.propertyType = propertyType;
  if (listingType) filter.listingType = listingType;
  if (furnished) filter.furnished = furnished;
  if (possessionStatus) filter.possessionStatus = possessionStatus;
  if (featured === 'true') filter.featured = true;
  if (bedrooms) filter.bedrooms = { $gte: toNumber(bedrooms, 0) };
  if (bathrooms) filter.bathrooms = { $gte: toNumber(bathrooms, 0) };

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = toNumber(minPrice, 0);
    if (maxPrice) filter.price.$lte = toNumber(maxPrice, Number.MAX_SAFE_INTEGER);
  }

  if (minArea || maxArea) {
    filter.area = {};
    if (minArea) filter.area.$gte = toNumber(minArea, 0);
    if (maxArea) filter.area.$lte = toNumber(maxArea, Number.MAX_SAFE_INTEGER);
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    area_desc: { area: -1 },
    popular: { views: -1 },
  };
  const page = Math.max(1, toNumber(req.query.page, 1));
  const limit = Math.min(24, Math.max(1, toNumber(req.query.limit, 9)));
  const skip = (page - 1) * limit;

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .populate('agent', 'name email phone avatar bio')
      .sort(sortOptions[sort] || sortOptions.newest)
      .skip(skip)
      .limit(limit),
    Property.countDocuments(filter),
  ]);

  res.json({
    success: true,
    properties,
    pagination: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getProperty = asyncHandler(async (req, res) => {
  const lookup = /^[0-9a-fA-F]{24}$/.test(req.params.identifier)
    ? { _id: req.params.identifier }
    : { slug: req.params.identifier };

  const property = await Property.findOneAndUpdate(
    { ...lookup, published: true },
    { $inc: { views: 1 } },
    { new: true }
  ).populate('agent', 'name email phone avatar bio');

  if (!property) throw new AppError('Property not found', 404);
  res.json({ success: true, property });
});

export const getAgentProperties = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { agent: req.user._id };
  const properties = await Property.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, properties });
});

export const createProperty = asyncHandler(async (req, res) => {
  const payload = normalizePropertyPayload(req.body);
  payload.agent = req.user._id;

  if (!payload.images?.length) {
    payload.images = [
      {
        url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1400&q=80',
        alt: payload.title || 'Property placeholder',
      },
    ];
  }

  const property = await Property.create(payload);
  await property.populate('agent', 'name email phone avatar bio');
  res.status(201).json({ success: true, message: 'Property created', property });
});

export const updateProperty = asyncHandler(async (req, res) => {
  const property = await findOwnedProperty(req.params.id, req.user);
  const payload = normalizePropertyPayload(req.body);

  const protectedFields = ['agent', '_id', 'slug', 'views', 'createdAt', 'updatedAt'];
  protectedFields.forEach((field) => delete payload[field]);
  Object.assign(property, payload);
  await property.save();

  res.json({ success: true, message: 'Property updated', property });
});

export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await findOwnedProperty(req.params.id, req.user);
  await property.deleteOne();
  res.json({ success: true, message: 'Property deleted' });
});

export const uploadImages = asyncHandler(async (req, res) => {
  const property = await findOwnedProperty(req.params.id, req.user);
  if (!req.files?.length) throw new AppError('Select at least one image', 400);

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const newImages = req.files.map((file) => ({
    url: `${baseUrl}/uploads/${file.filename}`,
    alt: property.title,
  }));

  property.images.push(...newImages);
  property.images = property.images.slice(-12);
  await property.save();

  res.json({ success: true, message: 'Images uploaded', images: property.images });
});

export const removeImage = asyncHandler(async (req, res) => {
  const property = await findOwnedProperty(req.params.id, req.user);
  const originalLength = property.images.length;
  property.images = property.images.filter((image) => image._id.toString() !== req.params.imageId);

  if (property.images.length === originalLength) throw new AppError('Image not found', 404);
  if (!property.images.length) throw new AppError('A property must keep at least one image', 400);

  await property.save();
  res.json({ success: true, message: 'Image removed', images: property.images });
});
