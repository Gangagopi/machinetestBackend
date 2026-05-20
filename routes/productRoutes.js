const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.post('/', productController.addproduct);
router.get('/', productController.getAllProducts);
router.get('/:slug', productController.getProductBySlug);
router.put('/:slug', productController.updateProduct);
router.delete('/:slug', productController.deleteProduct);

module.exports = router;
