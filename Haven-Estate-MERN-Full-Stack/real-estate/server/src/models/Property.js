import mongoose from 'mongoose';
import slugify from 'slugify';

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      minlength: 5,
      maxlength: 120,
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: 30,
      maxlength: 4000,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
      index: true,
    },
    listingType: {
      type: String,
      enum: ['sale', 'rent'],
      default: 'sale',
      index: true,
    },
    propertyType: {
      type: String,
      enum: ['apartment', 'villa', 'house', 'plot', 'commercial'],
      required: true,
      index: true,
    },
    location: {
      address: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true, index: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, default: '', trim: true },
      coordinates: {
        type: [Number],
        default: [72.5714, 23.0225],
        validate: {
          validator: (value) =>
            value.length === 2 &&
            value[0] >= -180 &&
            value[0] <= 180 &&
            value[1] >= -90 &&
            value[1] <= 90,
          message: 'Coordinates must be [longitude, latitude]',
        },
      },
    },
    bedrooms: { type: Number, min: 0, default: 0, index: true },
    bathrooms: { type: Number, min: 0, default: 0, index: true },
    area: { type: Number, required: true, min: 1, index: true },
    furnished: {
      type: String,
      enum: ['furnished', 'semi-furnished', 'unfurnished'],
      default: 'unfurnished',
    },
    possessionStatus: {
      type: String,
      enum: ['ready-to-move', 'under-construction'],
      default: 'ready-to-move',
    },
    amenities: [{ type: String, trim: true }],
    nearbyPlaces: [{ type: String, trim: true }],
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: 'Property image' },
      },
    ],
    featured: { type: Boolean, default: false, index: true },
    published: { type: Boolean, default: true, index: true },
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

propertySchema.index({ title: 'text', description: 'text', 'location.city': 'text' });
propertySchema.index(
  { agent: 1, title: 1, 'location.address': 1 },
  { unique: true, name: 'unique_agent_property' }
);

propertySchema.pre('save', async function makeSlug(next) {
  if (!this.isModified('title') && this.slug) return next();
  const base = slugify(this.title, { lower: true, strict: true });
  this.slug = `${base}-${this._id.toString().slice(-6)}`;
  next();
});

export default mongoose.model('Property', propertySchema);
