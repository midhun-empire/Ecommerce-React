import Product from "../models/productSchema.js";

export const createProduct = async (req, res) => {
  try {
    const { name, price, description, category, stock } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: "Image is required" });
    }

    const image = req.file.path;

    const newProduct = new Product({
      name,
      price: parseFloat(price),
      description,
      category,
      stock: stock ? parseInt(stock) : 1,
      image,
      user: req.user.id,
      sold: false
    });

    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ 
      error: error.message || "Failed to create product" 
    });
  }
};

export const getProducts = async (req, res) => {
  try {
    const { category, maxPrice, minPrice } = req.query;
    
    let filter = { 
      sold: false,
      stock: { $gt: 0 }
    };
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (maxPrice || minPrice) {
      filter.price = {};
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
    }

    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'name email');
    
    res.status(200).json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('user', 'name email')
      .populate('soldTo', 'name email');
    
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    
    res.status(200).json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ error: "Failed to fetch product" });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, description, category, stock } = req.body;

    const product = await Product.findById(id);
    
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.user.toString() !== req.user.id) {
      return res.status(403).json({ 
        error: "You are not authorized to update this product" 
      });
    }

    if (product.sold) {
      return res.status(400).json({ 
        error: "Cannot update a sold product" 
      });
    }

    product.name = name || product.name;
    product.price = price ? parseFloat(price) : product.price;
    product.description = description || product.description;
    product.category = category || product.category;
    product.stock = stock !== undefined ? parseInt(stock) : product.stock;

    if (req.file) {
      product.image = req.file.path;
    }

    const updatedProduct = await product.save();
    res.status(200).json(updatedProduct);
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ 
      error: error.message || "Failed to update product" 
    });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.user.toString() !== req.user.id) {
      return res.status(403).json({ 
        error: "You are not authorized to delete this product" 
      });
    }

    if (product.sold) {
      return res.status(400).json({ 
        error: "Cannot delete a sold product" 
      });
    }

    await Product.findByIdAndDelete(id);
    
    res.status(200).json({ 
      message: "Product deleted successfully",
      id 
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ 
      error: error.message || "Failed to delete product" 
    });
  }
};

export const getUserProducts = async (req, res) => {
  try {
    const products = await Product.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate('soldTo', 'name email');
    
    res.status(200).json(products);
  } catch (error) {
    console.error("Error fetching user products:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

export const buyProductDirectly = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity = 1 } = req.body;

    const product = await Product.findById(id);
    
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    if (product.sold) {
      return res.status(400).json({ error: "Product is already sold" });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ 
        error: `Only ${product.stock} items available` 
      });
    }

    if (product.user.toString() === req.user.id) {
      return res.status(400).json({ 
        error: "You cannot buy your own product" 
      });
    }

    product.stock -= quantity;
    
    if (product.stock === 0) {
      product.sold = true;
      product.soldTo = req.user.id;
      product.soldAt = new Date();
    }

    await product.save();

    res.status(200).json({ 
      message: "Purchase successful",
      product 
    });
  } catch (error) {
    console.error("Error buying product:", error);
    res.status(500).json({ 
      error: error.message || "Failed to purchase product" 
    });
  }
};