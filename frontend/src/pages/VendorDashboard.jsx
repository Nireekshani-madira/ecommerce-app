import { useEffect, useState } from 'react';
import api from '../api/axios';

const emptyForm = { name: '', price: '', description: '', stockStatus: 'In Stock' };

const VendorDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products/mine');
      setProducts(data.products);
    } catch (err) {
      setError('Could not load your products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      price: product.price,
      description: product.description,
      stockStatus: product.stockStatus,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price) };
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post('/products', payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save product');
    } finally {
      setSaving(false);
    }
  };

  const toggleStock = async (product) => {
    const nextStatus = product.stockStatus === 'In Stock' ? 'Out of Stock' : 'In Stock';
    try {
      await api.put(`/products/${product._id}`, { stockStatus: nextStatus });
      await loadProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update stock status');
    }
  };

  return (
    <div className="page">
      <h1>My store</h1>
      <p className="hint-text">
        Products can't be deleted here. To remove one from sale, mark it "Out of Stock" instead.
      </p>

      <form className="product-form" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Edit product' : 'Add a new product'}</h2>
        {error && <p className="form-error">{error}</p>}

        <label>
          Name
          <input type="text" name="name" value={form.name} onChange={handleChange} required />
        </label>

        <label>
          Price (USD)
          <input
            type="number"
            name="price"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            rows={3}
          />
        </label>

        <label>
          Stock status
          <select name="stockStatus" value={form.stockStatus} onChange={handleChange}>
            <option value="In Stock">In Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </label>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add product'}
          </button>
          {editingId && (
            <button type="button" className="btn-secondary" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2>Your listings</h2>
      {loading ? (
        <p>Loading...</p>
      ) : products.length === 0 ? (
        <p>You haven't listed any products yet.</p>
      ) : (
        <div className="vendor-table">
          {products.map((p) => (
            <div className="vendor-row" key={p._id}>
              <div>
                <h3>{p.name}</h3>
                <p className="product-desc">{p.description}</p>
              </div>
              <div className="vendor-row-meta">
                <span className="price">${Number(p.price).toFixed(2)}</span>
                <span className={`stock-pill ${p.stockStatus === 'Out of Stock' ? 'out' : 'in'}`}>
                  {p.stockStatus}
                </span>
              </div>
              <div className="vendor-row-actions">
                <button className="btn-secondary" onClick={() => startEdit(p)}>
                  Edit
                </button>
                <button className="btn-secondary" onClick={() => toggleStock(p)}>
                  Mark {p.stockStatus === 'In Stock' ? 'Out of Stock' : 'In Stock'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VendorDashboard;
