import Inquiry from '../models/Inquiry.js';
import Property from '../models/Property.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createInquiry = asyncHandler(async (req, res) => {
  const { propertyId, name, email, phone, preferredVisitDate, message } = req.body;
  if (!propertyId || !name || !email || !phone || !message) {
    throw new AppError('Property, name, email, phone, and message are required', 400);
  }

  const property = await Property.findOne({ _id: propertyId, published: true });
  if (!property) throw new AppError('Property not found', 404);

  const inquiry = await Inquiry.create({
    property: property._id,
    agent: property.agent,
    user: req.user?._id || null,
    name,
    email,
    phone,
    preferredVisitDate: preferredVisitDate || null,
    message,
  });

  res.status(201).json({
    success: true,
    message: 'Your inquiry was sent to the agent',
    inquiry,
  });
});

export const getAgentInquiries = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { agent: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const inquiries = await Inquiry.find(filter)
    .populate('property', 'title slug images price location')
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 });

  res.json({ success: true, inquiries });
});

export const updateInquiryStatus = asyncHandler(async (req, res) => {
  const allowed = ['new', 'contacted', 'visit-scheduled', 'closed'];
  if (!allowed.includes(req.body.status)) throw new AppError('Invalid inquiry status', 400);

  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) throw new AppError('Inquiry not found', 404);

  if (req.user.role !== 'admin' && inquiry.agent.toString() !== req.user._id.toString()) {
    throw new AppError('You can only manage inquiries for your listings', 403);
  }

  inquiry.status = req.body.status;
  await inquiry.save();
  res.json({ success: true, message: 'Inquiry status updated', inquiry });
});

export const getMyInquiries = asyncHandler(async (req, res) => {
  const inquiries = await Inquiry.find({ user: req.user._id })
    .populate('property', 'title slug images price location')
    .populate('agent', 'name email phone')
    .sort({ createdAt: -1 });
  res.json({ success: true, inquiries });
});
