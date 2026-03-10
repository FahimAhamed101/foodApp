import { useState } from 'react';
import { Search, Filter, Plus, Edit2, Trash2, Clock } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Rating } from '../components/ui/Rating';
import { useGetCategoriesQuery, useGetFoodsQuery } from '../services/providerApi';
import { mapCategories, mapProducts } from '../utils/apiMappers';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
export function Menu() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('');

  const { data: foodsData } = useGetFoodsQuery({ page: 1, limit: 200 });
  const { data: categoriesData } = useGetCategoriesQuery();

  const products = mapProducts(foodsData);
  const categoryNames = mapCategories(categoriesData)
    .map((cat) => cat.name)
    .filter((name) => Boolean(name));
  const categories = ['All', ...categoryNames];
  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  return <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
      {/* Filters Sidebar */}
      <Card className="w-full lg:w-64 p-6 h-fit lg:h-full lg:overflow-y-auto shrink-0">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-gray-900">Filter</h3>
          <Filter className="h-4 w-4 text-gray-400" />
        </div>

        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">
              Category
            </h4>
            <div className="space-y-2">
              {categories.map(cat => <label key={cat} className="flex items-center gap-2 cursor-pointer group">
                  <div className={`
                    w-4 h-4 rounded border flex items-center justify-center transition-colors
                    ${selectedCategory === cat ? 'bg-primary border-primary' : 'border-gray-300 group-hover:border-primary'}
                  `}>
                    {selectedCategory === cat && <div className="w-2 h-2 bg-white rounded-sm" />}
                  </div>
                  <input type="radio" name="category" className="hidden" checked={selectedCategory === cat} onChange={() => setSelectedCategory(cat)} />
                  <span className={`text-sm ${selectedCategory === cat ? 'text-primary font-medium' : 'text-gray-600'}`}>
                    {cat}
                  </span>
                </label>)}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">
              Price Range
            </h4>
            <div className="px-2">
              <input type="range" className="w-full accent-primary" />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>$0</span>
                <span>$5.99</span>
              </div>
            </div>
          </div>

          <Button className="w-full mt-4">Apply Filter</Button>
        </div>
      </Card>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search for menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <Button onClick={() => setIsAddModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add New Item
          </Button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto pb-6 pr-2 custom-scrollbar">
          {filteredProducts.length === 0 && (
            <div className="text-sm text-gray-400">No menu items available.</div>
          )}
          {filteredProducts.map(product => <Card key={product.id} className="overflow-hidden group hover:shadow-lg transition-all duration-300">
              <div className="relative h-48 overflow-hidden">
                {product.image ? (
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full bg-gray-100" />
                )}
                <div className="absolute top-3 right-3">
                  <Badge variant={product.status === 'available' ? 'success' : product.status === 'low-stock' ? 'warning' : 'destructive'}>
                    {product.status === 'available' ? 'Available' : product.status === 'low-stock' ? 'Low Stock' : 'Sold Out'}
                  </Badge>
                </div>
                {product.originalPrice && <div className="absolute bottom-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                    {Math.round((product.originalPrice - product.price) / product.originalPrice * 100)}
                    % OFF
                  </div>}
              </div>

              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-900 line-clamp-1" title={product.name}>
                    {product.name}
                  </h3>
                  <span className="font-bold text-primary text-lg">
                    ${product.price}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <Rating value={product.rating} size="sm" />
                  <span className="text-xs text-gray-500">
                    ({product.reviewsCount})
                  </span>
                </div>

                <p className="text-sm text-gray-500 line-clamp-2 mb-4 h-10">
                  {product.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="h-3 w-3 mr-1" />
                    {product.pickupTimeStart} - {product.pickupTimeEnd}
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 text-gray-400 hover:text-primary hover:bg-orange-50 rounded-lg transition-colors">
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>)}
        </div>
      </div>

      {/* Add Item Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Menu Item" size="lg" footer={<>
            <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setIsAddModalOpen(false)}>Save Item</Button>
          </>}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer">
              <div className="mx-auto h-12 w-12 text-gray-400 mb-3">
                <Plus className="h-full w-full" />
              </div>
              <p className="text-sm text-gray-500">Click to upload image</p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
            </div>
            <Input label="Item Name" placeholder="e.g. Grilled Salmon" />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Price" placeholder="0.00" type="number" max="5.99" />
              <Input label="Quantity" placeholder="0" type="number" />
            </div>
          </div>
          <div className="space-y-4">
            <Select label="Category" options={categories.filter(c => c !== 'All').map(c => ({
            label: c,
            value: c
          }))} value={newItemCategory} onChange={setNewItemCategory} />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Description
              </label>
              <textarea className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary h-32 resize-none" placeholder="Describe the dish..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Pickup Start" type="time" />
              <Input label="Pickup End" type="time" />
            </div>
          </div>
        </div>
      </Modal>
    </div>;
}
