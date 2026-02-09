import {createProduct, getProducts, getProductById, updateProduct, deleteProduct,buyProductDirectly,getUserProducts} from '../controllers/productController.js'
import uploads from '../middleware/uploads.js'
import { Router } from "express";
import { authenticateToken } from '../middleware/auth.js';

const router = Router();


router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/",authenticateToken,uploads.single("image"),createProduct);
router.get('/user/my-products',authenticateToken,getUserProducts)
router.put("/:id",authenticateToken,uploads.single("image"),updateProduct);
router.delete("/:id",authenticateToken,deleteProduct);
router.post("/:id/buy",authenticateToken, buyProductDirectly);
export default router;