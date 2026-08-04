const Product = require('../models/Product');

// @route GET /api/products
// Public: list all products (buyers/guests browse everything)
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find().populate('vendor', 'name email').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: products.length, products });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch products', error: err.message });
  }
};

// @route GET /api/products/mine
// Vendor only: list products belonging to the logged-in vendor
exports.getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ vendor: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: products.length, products });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your products', error: err.message });
  }
};

// @route GET /api/products/:id
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('vendor', 'name email');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json({ success: true, product });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch product', error: err.message });
  }
};

// @route POST /api/products
// Vendor only: create a new product
exports.createProduct = async (req, res) => {
  try {
    const { name, price, description, stockStatus } = req.body;

    if (!name || price === undefined || !description) {
      return res.status(400).json({ message: 'Name, price and description are required' });
    }

    if (stockStatus && !['In Stock', 'Out of Stock'].includes(stockStatus)) {
      return res.status(400).json({ message: "stockStatus must be 'In Stock' or 'Out of Stock'" });
    }

    const product = await Product.create({
      name,
      price,
      description,
      stockStatus: stockStatus || 'In Stock',
      vendor: req.user._id,
    });

    res.status(201).json({ success: true, product });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create product', error: err.message });
  }
};

// @route PUT /api/products/:id
// Vendor only, and only the owning vendor: edit product details / toggle stock status
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.vendor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own products' });
    }

    const { name, price, description, stockStatus } = req.body;

    if (stockStatus && !['In Stock', 'Out of Stock'].includes(stockStatus)) {
      return res.status(400).json({ message: "stockStatus must be 'In Stock' or 'Out of Stock'" });
    }

    if (name !== undefined) product.name = name;
    if (price !== undefined) product.price = price;
    if (description !== undefined) product.description = description;
    if (stockStatus !== undefined) product.stockStatus = stockStatus;

    await product.save();

    res.status(200).json({ success: true, product });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update product', error: err.message });
  }
};

// @route DELETE /api/products/:id
// Deliberately disabled: vendors cannot delete products, only mark them Out of Stock.
exports.deleteProduct = async (req, res) => {
  res.status(405).json({
    message:
      "Deleting products is not permitted. Set the product's status to 'Out of Stock' instead.",
  });
};
