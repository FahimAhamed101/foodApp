import { useState } from 'react';
import {
  Search,
  Plus,
  ChevronRight,
  Edit,
  ArrowLeft,
  Flame
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Switch } from '../components/ui/Switch';
import { Dropdown } from '../components/ui/Dropdown';
import { mockCategories, mockProducts } from '../utils/mockData';
import { Category } from '../types';

export function Inventory() {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'category' | 'product'>('category');
  const [editingItem, setEditingItem] = useState<any>(null);

  // Local state simulation
  const [localCategories, setLocalCategories] = useState(mockCategories);
  const [localProducts, setLocalProducts] = useState(mockProducts);

  const FIXED_PRICE = 5.99;
  const SERVICE_FEE = 0.50;
  const TOTAL_PRICE = FIXED_PRICE + SERVICE_FEE;

  const toggleCategoryStatus = (id: string) => {
    setLocalCategories(prev => prev.map(cat =>
      cat.id === id ? { ...cat, isActive: !cat.isActive } : cat
    ));
  };

  const toggleProductAvailability = (id: string) => {
    setLocalProducts(prev => prev.map(prod =>
      prod.id === id ? { ...prod, isAvailable: !prod.isAvailable } : prod
    ));
  };

  const filteredCategories = localCategories.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && cat.isActive) ||
      (statusFilter === 'inactive' && !cat.isActive);
    return matchesSearch && matchesStatus;
  });

  const filteredProducts = localProducts.filter(prod =>
    prod.categoryId === selectedCategory?.id &&
    prod.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenModal = (type: 'category' | 'product', item: any = null) => {
    setModalType(type);
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const renderHeader = () => (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
      <div className="flex items-center gap-4">
        {selectedCategory && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedCategory(null)}
            className="hover:bg-primary/10 text-primary rounded-xl"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
        )}
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            {selectedCategory ? selectedCategory.name : 'Inventory Categories'}
          </h1>
          <p className="text-gray-500 font-medium mt-1">
            {selectedCategory ? `Manage products in ${selectedCategory.name}` : 'Organize and manage your restaurant categories'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button
          onClick={() => handleOpenModal(selectedCategory ? 'product' : 'category')}
          className="rounded-xl shadow-xl shadow-primary/20 h-12 px-6 font-black uppercase tracking-widest text-[10px]"
        >
          <Plus className="h-4 w-4 mr-2" />
          {selectedCategory ? 'Add Product' : 'Add Category'}
        </Button>
      </div>
    </div>
  );

  const renderFilters = () => (
    <div className="flex flex-col sm:flex-row gap-4 mb-8">
      <div className="relative flex-1">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder={`Search ${selectedCategory ? 'products' : 'categories'}...`}
          className="w-full pl-14 pr-6 py-4 rounded-[24px] border border-gray-100 bg-white shadow-sm focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all text-sm font-bold text-gray-700"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      {!selectedCategory && (
        <Dropdown
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' }
          ]}
          value={statusFilter}
          onChange={(val) => setStatusFilter(val as any)}
          className="w-full sm:w-[200px]"
        />
      )}
    </div>
  );

  const renderCategoryTable = () => (
    <Card className="overflow-hidden border-none shadow-2xl shadow-gray-200/50 rounded-[32px]">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50">
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Category Name</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Linked Items</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Status</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredCategories.map(cat => (
              <tr
                key={cat.id}
                className="hover:bg-orange-50/30 transition-all cursor-pointer group"
                onClick={() => setSelectedCategory(cat)}
              >
                <td className="px-8 py-8">
                  <div className="flex items-center gap-6">
                    <div className={`h-14 w-14 rounded-[20px] shadow-lg flex items-center justify-center transition-all group-hover:scale-110 ${cat.isActive ? 'bg-primary shadow-primary/20 text-white' : 'bg-gray-100 text-gray-400'}`}>
                      <Plus className="h-6 w-6" />
                    </div>
                    <div>
                      <span className={`text-xl font-black tracking-tight transition-colors ${cat.isActive ? 'text-gray-900 group-hover:text-primary' : 'text-gray-400'}`}>
                        {cat.name}
                      </span>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Category Type</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-8 text-center">
                  <div className="inline-flex items-center px-4 py-2 rounded-xl bg-gray-50 text-gray-900 text-xs font-black border border-gray-100 uppercase tracking-widest">
                    {cat.itemCount} Products
                  </div>
                </td>
                <td className="px-8 py-8" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-center">
                    <Switch
                      checked={cat.isActive}
                      onChange={() => toggleCategoryStatus(cat.id)}
                      size="md"
                    />
                  </div>
                </td>
                <td className="px-8 py-8 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-2 transition-all">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-12 w-12 rounded-2xl bg-gray-50 hover:bg-white shadow-sm text-gray-400 hover:text-primary border border-gray-100 hover:border-primary/20 transition-all"
                      onClick={() => handleOpenModal('category', cat)}
                    >
                      <Edit className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-12 w-12 rounded-2xl bg-gray-50 hover:bg-white shadow-sm text-gray-400 hover:text-primary border border-gray-100 hover:border-primary/20 transition-all"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );

  const renderProductTable = () => (
    <Card className="overflow-hidden border-none shadow-2xl shadow-gray-200/50 rounded-[32px]">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50/50">
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Product Info</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Nutrition</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Price Info</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Availability</th>
              <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredProducts.map(prod => (
              <tr key={prod.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-8 py-8">
                  <div className="flex items-center gap-5">
                    <img src={prod.image} alt="" className="h-20 w-20 rounded-[20px] object-cover shadow-lg ring-4 ring-white transition-transform group-hover:scale-105" />
                    <div>
                      <span className="font-black text-gray-900 block text-lg tracking-tight">{prod.name}</span>
                      <span className="text-gray-400 text-xs font-medium block max-w-xs truncate mt-1 leading-relaxed">{prod.description}</span>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-8">
                  <div className="flex items-center gap-2 text-orange-600 bg-orange-50 px-4 py-2 rounded-xl w-fit border border-orange-100">
                    <Flame className="h-4 w-4" />
                    <span className="font-black text-xs uppercase tracking-widest">{prod.calories} KCAL</span>
                  </div>
                </td>
                <td className="px-8 py-8">
                  <div className="flex flex-col">
                    <span className="font-black text-gray-900 text-2xl tracking-tighter">${FIXED_PRICE}</span>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">Fix Unit Price</span>
                  </div>
                </td>
                <td className="px-8 py-8">
                  <div className="flex justify-center">
                    <Switch
                      checked={prod.isAvailable}
                      onChange={() => toggleProductAvailability(prod.id)}
                      size="md"
                    />
                  </div>
                </td>
                <td className="px-8 py-8 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-12 w-12 rounded-2xl bg-gray-50 hover:bg-white shadow-sm text-gray-400 hover:text-primary border border-gray-100 hover:border-primary/20 transition-all"
                    onClick={() => handleOpenModal('product', prod)}
                  >
                    <Edit className="h-5 w-5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );

  return (
    <div className="pb-12">
      {renderHeader()}
      {renderFilters()}

      {!selectedCategory ? (
        renderCategoryTable()
      ) : (
        renderProductTable()
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? `Edit ${modalType}` : `Create New ${modalType}`}
      >
        <div className="space-y-6 py-4">
          {modalType === 'product' && (
            <div className="flex justify-center">
              <div className="relative group cursor-pointer">
                <div className="h-40 w-full rounded-[32px] bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden">
                  {editingItem?.image ? (
                    <img src={editingItem.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center">
                      <Plus className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Upload Product Visual</p>
                    </div>
                  )}
                </div>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-[32px]">
                  <Plus className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <Input label="Title" defaultValue={editingItem?.name} placeholder={`Enter ${modalType} title`} />

            {modalType === 'category' && (
              <div className="p-5 bg-gray-50/80 rounded-[24px] border border-gray-100 flex items-center justify-between">
                <div>
                  <h4 className="font-black text-gray-900 text-sm tracking-tight text-xs uppercase tracking-[0.1em] mb-1">Category Status</h4>
                  <p className="text-xs text-gray-500 font-medium">Visible to customers in the app</p>
                </div>
                <Switch checked={editingItem?.isActive ?? true} onChange={() => { }} />
              </div>
            )}

            {modalType === 'product' && (
              <>
                <div className="p-5 bg-gray-50/80 rounded-[24px] border border-gray-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-black text-gray-900 text-sm tracking-tight text-xs uppercase tracking-[0.1em] mb-1">Product Availability</h4>
                    <p className="text-xs text-gray-500 font-medium">Customers can order this item</p>
                  </div>
                  <Switch checked={editingItem?.isAvailable ?? true} onChange={() => { }} />
                </div>

                <Input
                  label="Calories (kcal)"
                  type="number"
                  defaultValue={editingItem?.calories}
                  placeholder="e.g. 500"
                />

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Product Description</label>
                  <textarea
                    defaultValue={editingItem?.description}
                    placeholder="Enter detailed product description..."
                    rows={3}
                    className="w-full bg-gray-50/50 border border-gray-100 rounded-3xl py-5 px-6 text-sm font-bold focus:bg-white focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all outline-none resize-none"
                  />
                </div>
                <div className="p-6 bg-orange-50/50 rounded-[32px] border-2 border-orange-100">
                  <p className="text-[10px] uppercase font-black text-orange-600 tracking-[0.2em] mb-4">Pricing</p>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-gray-500">Base Revenue</span>
                    <span className="font-black text-gray-900 tracking-tighter text-lg">${FIXED_PRICE}</span>
                  </div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-bold text-gray-500">Service Fee</span>
                    <span className="font-black text-gray-900 tracking-tighter text-lg">${SERVICE_FEE}</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 mt-4 border-t border-orange-200">
                    <span className="text-sm font-black text-gray-900 uppercase tracking-widest">Final Price Tag</span>
                    <span className="text-4xl font-black text-primary tracking-tighter">${TOTAL_PRICE}</span>
                  </div>
                  <p className="text-[10px] text-orange-400 mt-4 font-bold italic leading-relaxed">* Pricing is immutable to ensure fair distribution and waste reduction targets.</p>
                </div>
              </>
            )}
          </div>

          <div className="flex gap-4 pt-8 border-t border-gray-50">
            <Button variant="outline" className="flex-1 rounded-[20px] h-14 font-black uppercase tracking-widest text-[10px]" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button className="flex-1 rounded-[20px] h-14 font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/20">Save Changes</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
