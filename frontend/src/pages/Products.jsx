import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Boxes, 
  Shirt, 
  AlertCircle,
  TrendingUp,
  X
} from 'lucide-react';
import api from '../services/api';
import { toast } from '../components/Toast';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

const Products = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSize, setSelectedSize] = useState('all');

  // Form Modal States
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    barcode: '',
    name: '',
    category_id: '',
    brand: '',
    size: '',
    color: '',
    price: '',
    quantity: '0',
    description: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Category Quick Create Modal
  const [showCatModal, setShowCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Stock Adjust Modal
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustingProduct, setAdjustingProduct] = useState(null);
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustType, setAdjustType] = useState('stock-in');
  const [adjustNote, setAdjustNote] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products'),
        api.get('/products/categories')
      ]);

      if (prodRes.data.success) setProducts(prodRes.data.data);
      if (catRes.data.success) setCategories(catRes.data.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load catalog inventory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const currency = settings.currency || 'Rs.';

  // Open Form Modal
  const handleOpenForm = (prod = null) => {
    if (prod) {
      setEditingProduct(prod);
      setFormData({
        barcode: prod.barcode,
        name: prod.name,
        category_id: prod.category_id || '',
        brand: prod.brand || '',
        size: prod.size || '',
        color: prod.color || '',
        price: prod.price.toString(),
        quantity: prod.quantity.toString(),
        description: prod.description || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({
        barcode: '',
        name: '',
        category_id: categories[0]?.id || '',
        brand: '',
        size: '',
        color: '',
        price: '',
        quantity: '0',
        description: ''
      });
    }
    setSelectedFile(null);
    setShowModal(true);
  };

  // Submit Product Form (Create / Edit)
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.barcode || !formData.name || !formData.price) {
      toast.error('Barcode, Name and Price are mandatory.');
      return;
    }

    setFormLoading(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });
      if (selectedFile) {
        data.append('image', selectedFile);
      }

      let res;
      if (editingProduct) {
        res = await api.put(`/products/${editingProduct.id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        res = await api.post('/products', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (res.data.success) {
        toast.success(res.data.message);
        setShowModal(false);
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to persist product.');
    } finally {
      setFormLoading(false);
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you absolute certain you want to purge this product from inventory?')) return;

    try {
      const res = await api.delete(`/products/${id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        loadData();
      }
    } catch (err) {
      toast.error('Failed to purge product.');
    }
  };

  // Create Category Form
  const handleCatSubmit = async (e) => {
    e.preventDefault();
    if (!newCatName) return;

    try {
      const res = await api.post('/products/categories', { name: newCatName, description: newCatDesc });
      if (res.data.success) {
        toast.success('Category registered!');
        setCategories([...categories, res.data.data]);
        setFormData(prev => ({ ...prev, category_id: res.data.data.id }));
        setShowCatModal(false);
        setNewCatName('');
        setNewCatDesc('');
      }
    } catch (err) {
      toast.error('Failed to create category.');
    }
  };

  // Manual Stock Adjustment Submit
  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    const qtyVal = parseInt(adjustQty);
    if (isNaN(qtyVal) || qtyVal <= 0) {
      toast.error('Please input a valid quantity larger than 0.');
      return;
    }

    try {
      const res = await api.post(`/products/${adjustingProduct.id}/adjust-stock`, {
        quantity: qtyVal,
        type: adjustType,
        note: adjustNote
      });

      if (res.data.success) {
        toast.success(res.data.message);
        setShowAdjustModal(false);
        setAdjustQty('');
        setAdjustNote('');
        loadData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Adjustment failed.');
    }
  };

  // Filter Calculations
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.barcode.includes(searchQuery);
    const matchesCategory = selectedCategory === 'all' || p.category_id === parseInt(selectedCategory);
    const matchesSize = selectedSize === 'all' || p.size === selectedSize;
    return matchesSearch && matchesCategory && matchesSize;
  });

  const sizes = ['all', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '32', '34', '36', '38', 'Regular'];

  return (
    <div class="space-y-6">
      {/* Title Header with Action Buttons */}
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Clothing Catalogue
          </h2>
          <p class="text-sm text-slate-400 dark:text-slate-500 font-medium">
            Manage your clothing inventory, category tags, color variants and barcode allocations.
          </p>
        </div>

        <div class="flex space-x-3">
          <button
            onClick={() => handleOpenForm()}
            class="flex items-center space-x-2 px-4 py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-2xl shadow-lg shadow-brand-500/10 font-bold text-xs transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Apparel Product</span>
          </button>
        </div>
      </div>

      {/* FILTER PANEL */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-premium grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search Bar */}
        <div class="relative md:col-span-2">
          <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clothes by name or barcode tag..."
            class="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-brand-500 focus:outline-none text-xs dark:text-white font-medium"
          />
        </div>

        {/* Category Filter */}
        <div class="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            class="w-full pl-3 pr-8 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-brand-500 focus:outline-none text-xs dark:text-white font-semibold appearance-none"
          >
            <option value="all">All Category Tags</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <span class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 pointer-events-none">
            <Filter className="w-3.5 h-3.5" />
          </span>
        </div>

        {/* Size Filter */}
        <div class="relative">
          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            class="w-full pl-3 pr-8 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:border-brand-500 focus:outline-none text-xs dark:text-white font-semibold appearance-none"
          >
            <option value="all">All Size Layouts</option>
            {sizes.slice(1).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <span class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 pointer-events-none">
            <Shirt className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>

      {/* CLOTHES DATA TABLE */}
      <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-premium overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                <th class="py-4 pl-6">Apparel Product</th>
                <th class="py-4">Barcode</th>
                <th class="py-4">Category</th>
                <th class="py-4">Size/Color</th>
                <th class="py-4 text-center">Stock Level</th>
                <th class="py-4">Unit Price</th>
                <th class="py-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {loading ? (
                <tr>
                  <td colSpan="7" class="py-12 text-center text-slate-400">
                    <div class="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <span>Loading clothing index...</span>
                  </td>
                </tr>
              ) : filteredProducts.length > 0 ? (
                filteredProducts.map((p) => (
                  <tr key={p.id} class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                    {/* Identity & thumbnail photo */}
                    <td class="py-4 pl-6">
                      <div class="flex items-center space-x-3.5">
                        <div class="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 font-bold overflow-hidden flex-shrink-0">
                          {p.image_url ? (
                            <img src={p.image_url} alt="" class="w-full h-full object-cover" />
                          ) : (
                            <Shirt className="w-5 h-5 text-brand-500/80" />
                          )}
                        </div>
                        <div>
                          <h4 class="font-extrabold text-slate-800 dark:text-slate-200 leading-snug">{p.name}</h4>
                          <span class="text-[10px] font-semibold text-slate-400 mt-0.5 block">{p.brand || 'No Brand'}</span>
                        </div>
                      </div>
                    </td>

                    {/* Barcode */}
                    <td class="py-4 font-mono font-bold text-slate-500 dark:text-slate-400">{p.barcode}</td>

                    {/* Category tag */}
                    <td class="py-4 font-semibold text-slate-700 dark:text-slate-300">
                      {p.category_name || <span class="text-slate-400 font-normal">Uncategorized</span>}
                    </td>

                    {/* Size and Color tags */}
                    <td class="py-4 font-semibold text-slate-600 dark:text-slate-400">
                      <div class="flex items-center space-x-2">
                        {p.size && <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">S: {p.size}</span>}
                        {p.color && <span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px]">C: {p.color}</span>}
                      </div>
                    </td>

                    {/* Stock quantities with triggers */}
                    <td class="py-4 text-center">
                      <div class="flex items-center justify-center space-x-2">
                        <span class={`inline-block font-black px-2.5 py-1 rounded-xl text-[10px] min-w-10
                          ${p.quantity <= 0 
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400' 
                            : p.quantity <= 5
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 animate-pulse'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                          }
                        `}>
                          {p.quantity} qty
                        </span>
                        
                        {/* Adjust Stock Button */}
                        <button
                          onClick={() => {
                            setAdjustingProduct(p);
                            setShowAdjustModal(true);
                          }}
                          class="p-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500"
                          title="Adjust stock levels"
                        >
                          <Boxes className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    {/* Cost */}
                    <td class="py-4 font-black text-slate-800 dark:text-white">
                      {currency} {parseFloat(p.price).toFixed(2)}
                    </td>

                    {/* Actions */}
                    <td class="py-4 pr-6 text-right">
                      <div class="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleOpenForm(p)}
                          class="p-2 border border-slate-200 dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:text-blue-600 rounded-xl transition-all"
                          title="Edit Details"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        
                        {user?.role === 'admin' && (
                          <button
                            onClick={() => handleDeleteProduct(p.id)}
                            class="p-2 border border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 rounded-xl transition-all"
                            title="Purge Item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" class="py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
                    No matching apparel items registered in store catalog.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: ADD / EDIT PRODUCT FORM */}
      {showModal && (
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 max-w-2xl w-full shadow-2xl relative max-h-[90vh] overflow-y-auto animate-scale-up">
            <button
              onClick={() => setShowModal(false)}
              class="absolute top-6 right-6 p-1 bg-slate-50 hover:bg-slate-100 rounded-xl dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 class="text-base font-black text-slate-800 dark:text-white flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800/60">
              <Shirt className="w-5 h-5 text-brand-500" />
              <span>{editingProduct ? 'Modify Clothing Details' : 'Register Apparel Product'}</span>
            </h3>

            <form onSubmit={handleFormSubmit} class="space-y-4 mt-6 text-xs font-semibold text-slate-500">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Barcode */}
                <div>
                  <label class="block mb-1.5">Barcode Tag ID *</label>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    placeholder="e.g., 8801234567890"
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-mono"
                    required
                  />
                </div>

                {/* Name */}
                <div>
                  <label class="block mb-1.5">Product Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Gents Linen Long Sleeve Shirt"
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                    required
                  />
                </div>

                {/* Category ID with create trigger */}
                <div>
                  <div class="flex justify-between items-center mb-1.5">
                    <label>Category Tag *</label>
                    <button
                      type="button"
                      onClick={() => setShowCatModal(true)}
                      class="text-[10px] text-brand-600 font-bold"
                    >
                      + Create New
                    </button>
                  </div>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                    required
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Brand */}
                <div>
                  <label class="block mb-1.5">Brand / Label</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="Emerald"
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  />
                </div>

                {/* Size */}
                <div>
                  <label class="block mb-1.5">Clothing Size</label>
                  <input
                    type="text"
                    value={formData.size}
                    onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                    placeholder="L, M, S, XL, 32, Regular..."
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  />
                </div>

                {/* Color */}
                <div>
                  <label class="block mb-1.5">Color Description</label>
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="Navy Blue, Sky Blue, Floral Red..."
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  />
                </div>

                {/* Unit Price */}
                <div>
                  <label class="block mb-1.5">Sell Unit Price *</label>
                  <div class="relative">
                    <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">{currency}</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      placeholder="0.00"
                      class="w-full pl-9 pr-3 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white font-bold"
                      required
                    />
                  </div>
                </div>

                {/* Starting Quantity */}
                <div>
                  <label class="block mb-1.5">Stock Level Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    disabled={!!editingProduct} // adjust stock modal is used instead to avoid audit errors
                    class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Upload image */}
              <div>
                <label class="block mb-1.5">Apparel Image Photo</label>
                <input
                  type="file"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  accept="image/*"
                  class="w-full p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
                />
              </div>

              {/* Description */}
              <div>
                <label class="block mb-1.5">Product Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Premium soft cotton long-sleeve gentlemen shirt..."
                  rows="3"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                />
              </div>

              {/* Form buttons */}
              <div class="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  class="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  class="flex-1 py-3.5 bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white rounded-xl font-bold shadow-lg shadow-brand-500/10 transition-all flex items-center justify-center space-x-2"
                >
                  {formLoading ? (
                    <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>{editingProduct ? 'Save Changes' : 'Add Clothes'}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK MODAL: CREATE CATEGORY */}
      {showCatModal && (
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 max-w-sm w-full shadow-2xl relative animate-scale-up">
            <h3 class="text-base font-bold text-slate-800 dark:text-white">Create Category Tag</h3>
            
            <form onSubmit={handleCatSubmit} class="space-y-4 mt-4 text-xs font-semibold text-slate-500">
              <div>
                <label class="block mb-1.5">Category Name *</label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Mens Wear"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  required
                />
              </div>

              <div>
                <label class="block mb-1.5">Description (Optional)</label>
                <input
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Brief summary..."
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                />
              </div>

              <div class="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCatModal(false)}
                  class="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="flex-1 py-3 bg-brand-500 text-white rounded-xl font-bold shadow-md shadow-brand-500/10"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: STOCK ADJUSTMENTS AND MOVEMENTS */}
      {showAdjustModal && (
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[32px] p-6 max-w-sm w-full shadow-2xl relative animate-scale-up">
            <button
              onClick={() => setShowAdjustModal(false)}
              class="absolute top-6 right-6 p-1 bg-slate-50 hover:bg-slate-100 rounded-xl dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-500"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 class="text-base font-black text-slate-800 dark:text-white flex items-center space-x-2">
              <Boxes className="w-5 h-5 text-brand-500" />
              <span>Modify Stock Level</span>
            </h3>
            
            {adjustingProduct && (
              <div class="my-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800/80 text-[11px] font-semibold text-slate-500 leading-normal">
                <span class="font-bold text-slate-800 dark:text-white block truncate mb-1">Item: {adjustingProduct.name}</span>
                <span>Active Stock Level: </span>
                <span class="text-brand-600 dark:text-brand-400 font-extrabold">{adjustingProduct.quantity} units</span>
              </div>
            )}

            <form onSubmit={handleAdjustSubmit} class="space-y-4 text-xs font-semibold text-slate-500">
              {/* Adjustment type */}
              <div>
                <label class="block mb-1.5 font-bold uppercase tracking-wider text-[9px] text-slate-400">Adjustment Type</label>
                <div class="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAdjustType('stock-in')}
                    class={`py-2 px-3 rounded-lg border font-bold text-center transition-all
                      ${adjustType === 'stock-in' 
                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                        : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300 hover:bg-slate-50'
                      }
                    `}
                  >
                    Stock In (+ qty)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType('stock-out')}
                    class={`py-2 px-3 rounded-lg border font-bold text-center transition-all
                      ${adjustType === 'stock-out' 
                        ? 'bg-rose-500 border-rose-500 text-white' 
                        : 'border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300 hover:bg-slate-50'
                      }
                    `}
                  >
                    Stock Out (- qty)
                  </button>
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label class="block mb-1.5 font-bold">Adjustment Quantity *</label>
                <input
                  type="number"
                  min="1"
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(e.target.value)}
                  placeholder="Enter positive number"
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                  required
                />
              </div>

              {/* Note */}
              <div>
                <label class="block mb-1.5">Reason Note / Audit Reference</label>
                <input
                  type="text"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  placeholder="e.g., Weekly supplier restock, damaged tag adjust..."
                  class="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-brand-500 focus:outline-none dark:text-white"
                />
              </div>

              <div class="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAdjustModal(false)}
                  class="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="flex-1 py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold shadow-md shadow-brand-500/10"
                >
                  Confirm Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
