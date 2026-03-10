import { useState, useMemo, useEffect } from 'react';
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
import { Category } from '../types';
import {
  useCreateCategoryMutation,
  useCreateFoodMutation,
  useGetCategoriesQuery,
  useGetFoodsQuery,
  useUpdateCategoryMutation,
  useUpdateFoodMutation,
} from '../services/providerApi';
import { mapCategories, mapCategory, mapProduct, mapProducts } from '../utils/apiMappers';

export function Inventory() {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'category' | 'product'>('category');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [categoryTitle, setCategoryTitle] = useState('');
  const [categoryImageFile, setCategoryImageFile] = useState<File | null>(null);
  const [categoryImagePreview, setCategoryImagePreview] = useState('');
  const [categoryIsActive, setCategoryIsActive] = useState(true);
  const [categoryError, setCategoryError] = useState('');
  const [productTitle, setProductTitle] = useState('');
  const [productImageFile, setProductImageFile] = useState<File | null>(null);
  const [productImagePreview, setProductImagePreview] = useState('');
  const [productCalories, setProductCalories] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productIsAvailable, setProductIsAvailable] = useState(true);
  const [productError, setProductError] = useState('');

  const { data: categoriesData } = useGetCategoriesQuery();
  const { data: foodsData } = useGetFoodsQuery({
    page: 1,
    limit: 200,
    categoryId: selectedCategory?.id,
  });
  const [createCategory] = useCreateCategoryMutation();
  const [createFood] = useCreateFoodMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [updateFood] = useUpdateFoodMutation();

  const categories = useMemo(() => {
    return mapCategories(categoriesData);
  }, [categoriesData]);

  const products = useMemo(() => {
    return mapProducts(foodsData);
  }, [foodsData]);

  // Local state simulation
  const [localCategories, setLocalCategories] = useState(categories);
  const [localProducts, setLocalProducts] = useState(products);

  useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

  useEffect(() => {
    setLocalProducts(products);
  }, [products]);

  useEffect(() => {
    return () => {
      if (categoryImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(categoryImagePreview);
      }
    };
  }, [categoryImagePreview]);

  useEffect(() => {
    return () => {
      if (productImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(productImagePreview);
      }
    };
  }, [productImagePreview]);

  const FIXED_PRICE = 5.99;
  const SERVICE_FEE = 0.50;
  const TOTAL_PRICE = FIXED_PRICE + SERVICE_FEE;

  const toggleCategoryStatus = (id: string) => {
    setLocalCategories(prev => prev.map(cat => {
      if (cat.id !== id) return cat;
      const next = { ...cat, isActive: !cat.isActive };
      updateCategory({ id, body: { isActive: next.isActive } });
      return next;
    }));
  };

  const toggleProductAvailability = (id: string) => {
    setLocalProducts(prev => prev.map(prod => {
      if (prod.id !== id) return prod;
      const next = { ...prod, isAvailable: !prod.isAvailable };
      updateFood({ id, body: { foodAvailability: next.isAvailable } });
      return next;
    }));
  };

  const clearCategoryImage = () => {
    if (categoryImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(categoryImagePreview);
    }
    setCategoryImageFile(null);
    setCategoryImagePreview('');
  };

  const handleCategoryImageChange = (file: File | null) => {
    if (categoryImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(categoryImagePreview);
    }
    setCategoryImageFile(file);
    setCategoryImagePreview(file ? URL.createObjectURL(file) : '');
  };

  const clearProductImage = () => {
    if (productImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(productImagePreview);
    }
    setProductImageFile(null);
    setProductImagePreview('');
  };

  const handleProductImageChange = (file: File | null) => {
    if (productImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(productImagePreview);
    }
    setProductImageFile(file);
    setProductImagePreview(file ? URL.createObjectURL(file) : '');
  };

  const filteredCategories = localCategories.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && cat.isActive) ||
      (statusFilter === 'inactive' && !cat.isActive);
    return matchesSearch && matchesStatus;
  });

  const filteredProducts = localProducts.filter(prod => {
    const matchesCategory =
      prod.categoryId === selectedCategory?.id ||
      prod.category === selectedCategory?.name;
    return matchesCategory && prod.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleOpenModal = (type: 'category' | 'product', item: any = null) => {
    setModalType(type);
    setEditingItem(item);
    setIsModalOpen(true);
    if (type === 'category') {
      setCategoryTitle(item?.name ?? '');
      clearCategoryImage();
      setCategoryImagePreview(item?.image ?? '');
      setCategoryIsActive(item?.isActive ?? true);
      setCategoryError('');
    } else {
      setProductTitle(item?.name ?? '');
      clearProductImage();
      setProductImagePreview(item?.image ?? '');
      setProductCalories(
        item?.calories !== undefined && item?.calories !== null ? String(item.calories) : ''
      );
      setProductDescription(item?.description ?? '');
      setProductIsAvailable(item?.isAvailable ?? true);
      setProductError('');
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setCategoryTitle('');
    clearCategoryImage();
    setCategoryIsActive(true);
    setCategoryError('');
    setProductTitle('');
    clearProductImage();
    setProductCalories('');
    setProductDescription('');
    setProductIsAvailable(true);
    setProductError('');
  };

  const handleSave = async () => {
    if (modalType === 'product') {
      if (!selectedCategory?.id) {
        setProductError('Select a category before adding a product.');
        return;
      }

      const title = productTitle.trim();
      if (!title) {
        setProductError('Product title is required.');
        return;
      }
      if (!editingItem && !productImageFile) {
        setProductError('Product image is required.');
        return;
      }

      const caloriesValue = Number(productCalories);
      const calories = Number.isFinite(caloriesValue) ? caloriesValue : 0;
      const description = productDescription.trim();
      const payload = new FormData();
      payload.append('categoryId', selectedCategory.id);
      payload.append('title', title);
      payload.append('calories', String(calories));
      payload.append('productDescription', description);
      payload.append('baseRevenue', String(FIXED_PRICE));
      payload.append('serviceFee', String(SERVICE_FEE));
      payload.append('foodAvailability', String(productIsAvailable));
      if (productImageFile) {
        payload.append('image', productImageFile);
      }

      try {
        if (editingItem) {
          const result = await updateFood({
            id: editingItem.id,
            body: payload,
          }).unwrap();
          const apiPayload = (result as any)?.data ?? result;
          setLocalProducts(prev =>
            prev.map(prod =>
              prod.id === editingItem.id ? {
                ...prod,
                ...(apiPayload ? mapProduct(apiPayload, 0) : {
                  name: title,
                  description,
                  calories,
                  isAvailable: productIsAvailable,
                }),
              }
                : prod
            )
          );
        } else {
          const result = await createFood(payload).unwrap();
          const apiPayload = (result as any)?.data ?? result;
          setLocalProducts(prev => {
            const mapped = apiPayload ? mapProduct(apiPayload, prev.length) : null;
            return [
              mapped ?? {
                id: `PROD-${prev.length + 1}`,
                name: title,
                description: description || 'Description unavailable.',
                price: FIXED_PRICE,
                originalPrice: 0,
                image: '',
                category: selectedCategory.name,
                categoryId: selectedCategory.id,
                calories,
                rating: 0,
                reviewsCount: 0,
                status: productIsAvailable ? 'available' : 'sold-out',
                quantity: 0,
                pickupTimeStart: '11:00',
                pickupTimeEnd: '20:00',
                soldCount: 0,
                isAvailable: productIsAvailable,
              },
              ...prev,
            ];
          });
        }
        handleCloseModal();
      } catch (error) {
        setProductError('Failed to save product. Please try again.');
      }
      return;
    }

    const title = categoryTitle.trim();
    if (!title) {
      setCategoryError('Category name is required.');
      return;
    }

    try {
      const payload = new FormData();
      payload.append('categoryName', title);
      payload.append('categoryStatus', String(categoryIsActive));
      if (categoryImageFile) {
        payload.append('image', categoryImageFile);
      }

      if (editingItem) {
        const result = await updateCategory({
          id: editingItem.id,
          body: payload,
        }).unwrap();
        const apiPayload = (result as any)?.data ?? result;
        setLocalCategories(prev =>
          prev.map((cat, index) =>
            cat.id === editingItem.id
              ? (
                apiPayload
                  ? mapCategory(apiPayload, index)
                  : {
                    ...cat,
                    name: title,
                    isActive: categoryIsActive,
                    image: categoryImageFile ? cat.image : (categoryImagePreview || cat.image),
                  }
              )
              : cat
          )
        );
      } else {
        const result = await createCategory(payload).unwrap();
        const apiPayload = (result as any)?.data ?? result;
        setLocalCategories(prev => {
          const mapped = apiPayload ? mapCategory(apiPayload, prev.length) : null;
          return [
            mapped ?? {
              id: `CAT-${prev.length + 1}`,
              name: title,
              image: '',
              description: '',
              itemCount: 0,
              isActive: categoryIsActive,
            },
            ...prev,
          ];
        });
      }
      handleCloseModal();
    } catch (error) {
      setCategoryError('Failed to save category. Please try again.');
    }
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
            {filteredCategories.length === 0 && (
              <tr>
                <td colSpan={4} className="px-8 py-16 text-center text-sm text-gray-400">
                  No categories available.
                </td>
              </tr>
            )}
            {filteredCategories.map(cat => (
              <tr
                key={cat.id}
                className="hover:bg-orange-50/30 transition-all cursor-pointer group"
                onClick={() => setSelectedCategory(cat)}
              >
                <td className="px-8 py-8">
                  <div className="flex items-center gap-6">
                    <div className={`h-14 w-14 rounded-[20px] shadow-lg flex items-center justify-center transition-all group-hover:scale-110 ${cat.isActive ? 'bg-primary shadow-primary/20 text-white' : 'bg-gray-100 text-gray-400'}`}>
                      {cat.image ? (
                        <img src={cat.image} alt="" className="h-full w-full object-cover rounded-[20px]" />
                      ) : (
                        <Plus className="h-6 w-6" />
                      )}
                    </div>
                    <div>
                      <span className={`text-xl font-black tracking-tight transition-colors ${cat.isActive ? 'text-gray-900 group-hover:text-primary' : 'text-gray-400'}`}>
                        {cat.name || '—'}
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
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-8 py-16 text-center text-sm text-gray-400">
                  No products available.
                </td>
              </tr>
            )}
            {filteredProducts.map(prod => (
              <tr key={prod.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-8 py-8">
                  <div className="flex items-center gap-5">
                    {prod.image ? (
                      <img src={prod.image} alt="" className="h-20 w-20 rounded-[20px] object-cover shadow-lg ring-4 ring-white transition-transform group-hover:scale-105" />
                    ) : (
                      <div className="h-20 w-20 rounded-[20px] bg-gray-100 ring-4 ring-white" />
                    )}
                    <div>
                      <span className="font-black text-gray-900 block text-lg tracking-tight">{prod.name || '—'}</span>
                      <span className="text-gray-400 text-xs font-medium block max-w-xs truncate mt-1 leading-relaxed">{prod.description || ''}</span>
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
        onClose={handleCloseModal}
        title={editingItem ? `Edit ${modalType}` : `Create New ${modalType}`}
      >
        <div className="space-y-6 py-4">
          {modalType === 'product' && (
            <div className="flex justify-center">
              <div className="relative group cursor-pointer w-full">
                <label htmlFor="product-image-upload" className="block">
                  <input
                    id="product-image-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleProductImageChange(e.target.files?.[0] ?? null)}
                  />
                  <div className="h-40 w-full rounded-[32px] bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden">
                    {productImagePreview || editingItem?.image ? (
                      <img src={productImagePreview || editingItem?.image} alt="" className="w-full h-full object-cover" />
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
                </label>
                {productImageFile && (
                  <div className="mt-2 text-[10px] font-black text-gray-500 uppercase tracking-widest truncate text-center">
                    {productImageFile.name}
                  </div>
                )}
                {!productImageFile && !editingItem?.image && (
                  <div className="mt-2 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
                    Supported: JPG, PNG, WEBP
                  </div>
                )}
              </div>
            </div>
          )}

          {modalType === 'category' && (
            <div className="flex justify-center">
              <div className="relative group cursor-pointer w-full">
                <label htmlFor="category-image-upload" className="block">
                  <input
                    id="category-image-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleCategoryImageChange(e.target.files?.[0] ?? null)}
                  />
                  <div className="h-40 w-full rounded-[32px] bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden">
                    {categoryImagePreview || editingItem?.image ? (
                      <img src={categoryImagePreview || editingItem?.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center">
                        <Plus className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Upload Category Visual</p>
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-[32px]">
                    <Plus className="h-6 w-6 text-white" />
                  </div>
                </label>
                {categoryImageFile && (
                  <div className="mt-2 text-[10px] font-black text-gray-500 uppercase tracking-widest truncate text-center">
                    {categoryImageFile.name}
                  </div>
                )}
                {!categoryImageFile && !editingItem?.image && (
                  <div className="mt-2 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
                    Supported: JPG, PNG, WEBP
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <Input
              label="Title"
              placeholder={`Enter ${modalType} title`}
              error={modalType === 'category' ? categoryError : productError}
              {...(modalType === 'category'
                ? {
                  value: categoryTitle,
                  onChange: (e) => {
                    if (categoryError) setCategoryError('');
                    setCategoryTitle(e.target.value);
                  },
                }
                : {
                  value: productTitle,
                  onChange: (e) => {
                    if (productError) setProductError('');
                    setProductTitle(e.target.value);
                  },
                })}
            />

            {modalType === 'category' && (
              <div className="p-5 bg-gray-50/80 rounded-[24px] border border-gray-100 flex items-center justify-between">
                <div>
                  <h4 className="font-black text-gray-900 text-sm tracking-tight text-xs uppercase tracking-[0.1em] mb-1">Category Status</h4>
                  <p className="text-xs text-gray-500 font-medium">Visible to customers in the app</p>
                </div>
                <Switch
                  checked={categoryIsActive}
                  onChange={(checked) => setCategoryIsActive(checked)}
                />
              </div>
            )}

            {modalType === 'product' && (
              <>
                <div className="p-5 bg-gray-50/80 rounded-[24px] border border-gray-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-black text-gray-900 text-sm tracking-tight text-xs uppercase tracking-[0.1em] mb-1">Product Availability</h4>
                    <p className="text-xs text-gray-500 font-medium">Customers can order this item</p>
                  </div>
                  <Switch
                    checked={productIsAvailable}
                    onChange={(checked) => setProductIsAvailable(checked)}
                  />
                </div>

                <Input
                  label="Calories (kcal)"
                  type="number"
                  value={productCalories}
                  placeholder="e.g. 500"
                  onChange={(e) => setProductCalories(e.target.value)}
                />

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Product Description</label>
                  <textarea
                    value={productDescription}
                    placeholder="Enter detailed product description..."
                    rows={3}
                    onChange={(e) => setProductDescription(e.target.value)}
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
            <Button
              variant="outline"
              className="flex-1 rounded-[20px] h-14 font-black uppercase tracking-widest text-[10px]"
              onClick={handleCloseModal}
            >
              Cancel
            </Button>
            <Button
              className="flex-1 rounded-[20px] h-14 font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/20"
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
