import { Router } from 'express';
import {
  createProperty,
  deleteProperty,
  getAgentProperties,
  getProperty,
  listProperties,
  removeImage,
  updateProperty,
  uploadImages,
} from '../controllers/propertyController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { uploadPropertyImages } from '../middleware/upload.js';

const router = Router();

router.get('/', listProperties);
router.get('/agent/mine', protect, restrictTo('agent', 'admin'), getAgentProperties);
router.post('/', protect, restrictTo('agent', 'admin'), createProperty);
router.post(
  '/:id/images',
  protect,
  restrictTo('agent', 'admin'),
  uploadPropertyImages,
  uploadImages
);
router.delete('/:id/images/:imageId', protect, restrictTo('agent', 'admin'), removeImage);
router.patch('/:id', protect, restrictTo('agent', 'admin'), updateProperty);
router.delete('/:id', protect, restrictTo('agent', 'admin'), deleteProperty);
router.get('/:identifier', getProperty);

export default router;
