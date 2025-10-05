import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Search, CreditCard as Edit, Trash2, Package } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface Product {
  id: string;
  brand: string;
  collection_name: string;
  fragrance_name: string;
  description: string;
  fragrance_family: string;
  tags: string[];
}

interface SKU {
  id: string;
  product_id: string;
  sku_code: string;
  barcode: string;
  size_ml: number;
  concentration: string;
  unit_cost: number;
  retail_price: number;
  reorder_point: number;
  reorder_quantity: number;
  is_active: boolean;
  products?: Product;
}

export function ProductsView() {
  const { profile } = useAuth();
  const [skus, setSkus] = useState<SKU[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<{ product?: Product; sku?: SKU } | null>(null);

  const canEdit = profile?.role && ['super_admin', 'warehouse_manager', 'sales_rep'].includes(profile.role);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('skus')
        .select(`
          *,
          products (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSkus(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSkus = skus.filter((sku) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      sku.sku_code.toLowerCase().includes(searchLower) ||
      sku.products?.fragrance_name.toLowerCase().includes(searchLower) ||
      sku.products?.brand.toLowerCase().includes(searchLower)
    );
  });

  const handleDelete = async (skuId: string) => {
    if (!confirm('Are you sure you want to delete this SKU?')) return;

    try {
      const { error } = await supabase.from('skus').delete().eq('id', skuId);
      if (error) throw error;
      await loadProducts();
    } catch (error: any) {
      alert('Error deleting SKU: ' + error.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products & SKUs</h1>
          <p className="text-slate-600 mt-1">Manage your product catalog and variants</p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setEditingItem(null);
              setShowModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
          >
            <Plus className="w-5 h-5" />
            Add Product
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by SKU, product name, or brand..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 outline-none text-slate-900 placeholder-slate-400"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  SKU Code
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Size
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Cost
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Margin
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Status
                </th>
                {canEdit && (
                  <th className="px-6 py-4 text-right text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredSkus.length === 0 ? (
                <tr>
                  <td colSpan={canEdit ? 8 : 7} className="px-6 py-12 text-center">
                    <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600">No products found</p>
                    {canEdit && (
                      <button
                        onClick={() => setShowModal(true)}
                        className="mt-4 text-slate-900 font-medium hover:underline"
                      >
                        Add your first product
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredSkus.map((sku) => {
                  const margin = ((sku.retail_price - sku.unit_cost) / sku.retail_price) * 100;
                  return (
                    <tr key={sku.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-slate-900">{sku.products?.fragrance_name}</p>
                          <p className="text-sm text-slate-600">{sku.products?.brand}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-slate-900">{sku.sku_code}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-900">
                        {sku.size_ml}ml {sku.concentration}
                      </td>
                      <td className="px-6 py-4 text-slate-900">${sku.unit_cost.toFixed(2)}</td>
                      <td className="px-6 py-4 text-slate-900">${sku.retail_price.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`${margin > 50 ? 'text-emerald-600' : 'text-amber-600'} font-medium`}>
                          {margin.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                            sku.is_active
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {sku.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      {canEdit && (
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditingItem({ product: sku.products, sku });
                                setShowModal(true);
                              }}
                              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(sku.id)}
                              className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <ProductModal
          item={editingItem}
          onClose={() => {
            setShowModal(false);
            setEditingItem(null);
          }}
          onSave={() => {
            loadProducts();
            setShowModal(false);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
}

interface ProductModalProps {
  item: { product?: Product; sku?: SKU } | null;
  onClose: () => void;
  onSave: () => void;
}

function ProductModal({ item, onClose, onSave }: ProductModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    brand: item?.product?.brand || '',
    collection_name: item?.product?.collection_name || '',
    fragrance_name: item?.product?.fragrance_name || '',
    description: item?.product?.description || '',
    fragrance_family: item?.product?.fragrance_family || '',
    sku_code: item?.sku?.sku_code || '',
    barcode: item?.sku?.barcode || '',
    size_ml: item?.sku?.size_ml?.toString() || '',
    concentration: item?.sku?.concentration || 'Eau de Parfum',
    unit_cost: item?.sku?.unit_cost?.toString() || '',
    retail_price: item?.sku?.retail_price?.toString() || '',
    reorder_point: item?.sku?.reorder_point?.toString() || '10',
    reorder_quantity: item?.sku?.reorder_quantity?.toString() || '50',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let productId = item?.product?.id;

      if (!productId) {
        const { data: productData, error: productError } = await supabase
          .from('products')
          .insert({
            brand: formData.brand,
            collection_name: formData.collection_name,
            fragrance_name: formData.fragrance_name,
            description: formData.description,
            fragrance_family: formData.fragrance_family,
          })
          .select()
          .single();

        if (productError) throw productError;
        productId = productData.id;
      } else {
        const { error: updateError } = await supabase
          .from('products')
          .update({
            brand: formData.brand,
            collection_name: formData.collection_name,
            fragrance_name: formData.fragrance_name,
            description: formData.description,
            fragrance_family: formData.fragrance_family,
          })
          .eq('id', productId);

        if (updateError) throw updateError;
      }

      const skuData = {
        product_id: productId,
        sku_code: formData.sku_code,
        barcode: formData.barcode,
        size_ml: parseInt(formData.size_ml),
        concentration: formData.concentration,
        unit_cost: parseFloat(formData.unit_cost),
        retail_price: parseFloat(formData.retail_price),
        reorder_point: parseInt(formData.reorder_point),
        reorder_quantity: parseInt(formData.reorder_quantity),
      };

      if (item?.sku?.id) {
        const { error } = await supabase.from('skus').update(skuData).eq('id', item.sku.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('skus').insert(skuData);
        if (error) throw error;
      }

      onSave();
    } catch (error: any) {
      alert('Error saving product: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">
            {item?.product ? 'Edit Product' : 'Add New Product'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900">Product Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Brand</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Collection</label>
                <input
                  type="text"
                  value={formData.collection_name}
                  onChange={(e) => setFormData({ ...formData, collection_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Fragrance Name</label>
              <input
                type="text"
                value={formData.fragrance_name}
                onChange={(e) => setFormData({ ...formData, fragrance_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Fragrance Family</label>
              <select
                value={formData.fragrance_family}
                onChange={(e) => setFormData({ ...formData, fragrance_family: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              >
                <option value="">Select family</option>
                <option value="Floral">Floral</option>
                <option value="Oriental">Oriental</option>
                <option value="Woody">Woody</option>
                <option value="Fresh">Fresh</option>
                <option value="Citrus">Citrus</option>
              </select>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h3 className="font-semibold text-slate-900">SKU Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">SKU Code</label>
                <input
                  type="text"
                  value={formData.sku_code}
                  onChange={(e) => setFormData({ ...formData, sku_code: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Barcode</label>
                <input
                  type="text"
                  value={formData.barcode}
                  onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Size (ml)</label>
                <input
                  type="number"
                  value={formData.size_ml}
                  onChange={(e) => setFormData({ ...formData, size_ml: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Concentration</label>
                <select
                  value={formData.concentration}
                  onChange={(e) => setFormData({ ...formData, concentration: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  required
                >
                  <option value="Eau de Cologne">Eau de Cologne</option>
                  <option value="Eau de Toilette">Eau de Toilette</option>
                  <option value="Eau de Parfum">Eau de Parfum</option>
                  <option value="Parfum">Parfum</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Unit Cost ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.unit_cost}
                  onChange={(e) => setFormData({ ...formData, unit_cost: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Retail Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.retail_price}
                  onChange={(e) => setFormData({ ...formData, retail_price: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Reorder Point</label>
                <input
                  type="number"
                  value={formData.reorder_point}
                  onChange={(e) => setFormData({ ...formData, reorder_point: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Reorder Quantity</label>
                <input
                  type="number"
                  value={formData.reorder_quantity}
                  onChange={(e) => setFormData({ ...formData, reorder_quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
