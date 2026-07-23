import { Router } from 'express';
import {
  createInquiry,
  getAgentInquiries,
  getMyInquiries,
  updateInquiryStatus,
} from '../controllers/inquiryController.js';
import { optionalAuth, protect, restrictTo } from '../middleware/auth.js';

const router = Router();
router.post('/', optionalAuth, createInquiry);
router.get('/mine', protect, getMyInquiries);
router.get('/agent', protect, restrictTo('agent', 'admin'), getAgentInquiries);
router.patch('/:id/status', protect, restrictTo('agent', 'admin'), updateInquiryStatus);

export default router;
