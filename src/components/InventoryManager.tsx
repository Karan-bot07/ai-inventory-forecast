import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  RefreshCw, 
  AlertTriangle, 
  Tags, 
  SlidersHorizontal,
  ChevronDown,
  Calendar,
  X,
  PlusCircle,
  MinusCircle,
  CornerDownRight
} from 'lucide-react';
import { BusinessUnit, InventoryItem, Supplier, InventoryTransaction } from '../types';

interface InventoryManagerProps {
  items: InventoryItem[];
  suppliers: Supplier[];
  onAddItem: (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => void;
  onUpdateItem: (id: string, updates: Partial<InventoryItem>) => void;
  onDeleteItem: (id: string) => void;
  onAdjustStock: (itemId: string, adjustmentQty: number, referenceId?: string, notes?: string) => void;
}

export default function InventoryManager({
  items,
  suppliers,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onAdjustStock
}: InventoryManagerProps) {
  // State variables
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBU, setFilterBU] = useState<BusinessUnit | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'LOW' | 'OVER' | 'SAFE'>('ALL');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  
  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  
  // Stock Adjust Form State
  const [adjustTargetItem, setAdjustTargetItem] = useState<InventoryItem | null>(null);
  const [adjustQty, setAdjustQty] = useState<number>(0);
  const [adjustNotes, setAdjustNotes] = useState('');
  const [adjustRef, setAdjustRef] = useState('');
  const [adjustType, setAdjustType] = useState<'IN' | 'OUT'>('IN');

  // Add/Edit Form State
  const [formName, setFormName] = useState('');
  const [formBU, setFormBU] = useState<BusinessUnit>('GAS');
  const [formCategory, setFormCategory] = useState('');
  const [formUnit, setFormUnit] = useState('Units');
  const [formUnitPrice, setFormUnitPrice] = useState<number>(1);
  const [formCurrentStock, setFormCurrentStock] = useState<number>(0);
  const [formMinStock, setFormMinStock] = useState<number>(5);
  const [formMaxStock, setFormMaxStock] = useState<number>(100);
  const [formSafeStock, setFormSafeStock] = useState<number>(50);
  const [formSupplierId, setFormSupplierId] = useState('');
  const [formStorageLocation, setFormStorageLocation] = useState('');
  const [formExpiryDate, setFormExpiryDate] = useState('');
  const [formBatchNumber, setFormBatchNumber] = useState('');
  const [formDepartment, setFormDepartment] = useState('');
  const [formIsEmergency, setFormIsEmergency] = useState(false);

  // Categories helper based on BU selection
  const getCategoriesForBU = (bu: BusinessUnit) => {
    switch (bu) {
      case 'GAS':
        return ['Raw Materials', 'Finished Products'];
      case 'INFRA':
        return ['Construction Materials', 'Machinery', 'Consumables'];
      case 'HOSPITAL':
        return ['Dialysis Department', 'Operation Theatre', 'Orthopedic Department', 'Oncology Department', 'Maternity Department'];
      default:
        return [];
    }
  };

  // Synchronize category dropdown when BU changes in form
  const handleBUChangeInForm = (bu: BusinessUnit) => {
    setFormBU(bu);
    const cats = getCategoriesForBU(bu);
    setFormCategory(cats[0] || '');
    if (bu === 'HOSPITAL') {
      setFormDepartment(cats[0] || '');
    } else {
      setFormDepartment('');
    }
  };

  // Open Add Item modal
  const handleOpenAddModal = () => {
    setSelectedItem(null);
    setFormName('');
    setFormBU('GAS');
    setFormCategory('Raw Materials');
    setFormUnit('Tons');
    setFormUnitPrice(120);
    setFormCurrentStock(100);
    setFormMinStock(20);
    setFormMaxStock(500);
    setFormSafeStock(300);
    setFormSupplierId(suppliers.filter(s => s.category.includes('Gas') || s.id.includes('GAS'))[0]?.id || '');
    setFormStorageLocation('High Pressure Tanks');
    setFormExpiryDate('');
    setFormBatchNumber('');
    setFormDepartment('');
    setFormIsEmergency(false);
    setIsFormModalOpen(true);
  };

  // Open Edit Item modal
  const handleOpenEditModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setFormName(item.name);
    setFormBU(item.businessUnit);
    setFormCategory(item.category);
    setFormUnit(item.unit);
    setFormUnitPrice(item.unitPrice);
    setFormCurrentStock(item.currentStock);
    setFormMinStock(item.minStock);
    setFormMaxStock(item.maxStock);
    setFormSafeStock(item.safeStockLevel);
    setFormSupplierId(item.supplierId);
    setFormStorageLocation(item.storageLocation || '');
    setFormExpiryDate(item.expiryDate || '');
    setFormBatchNumber(item.batchNumber || '');
    setFormDepartment(item.department || '');
    setFormIsEmergency(item.isEmergencyStock || false);
    setIsFormModalOpen(true);
  };

  // Open Adjust Stock modal
  const handleOpenAdjustModal = (item: InventoryItem) => {
    setAdjustTargetItem(item);
    setAdjustQty(0);
    setAdjustNotes('');
    setAdjustRef('');
    setAdjustType('IN');
    setIsAdjustModalOpen(true);
  };

  // Save Add/Edit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const itemPayload = {
      name: formName,
      unit: formUnit,
      unitPrice: Number(formUnitPrice),
      businessUnit: formBU,
      category: formCategory,
      currentStock: Number(formCurrentStock),
      minStock: Number(formMinStock),
      maxStock: Number(formMaxStock),
      safeStockLevel: Number(formSafeStock),
      supplierId: formSupplierId,
      storageLocation: formStorageLocation,
      expiryDate: formExpiryDate || undefined,
      batchNumber: formBatchNumber || undefined,
      department: formBU === 'HOSPITAL' ? formCategory : undefined,
      isEmergencyStock: formBU === 'HOSPITAL' ? formIsEmergency : undefined
    };

    if (selectedItem) {
      onUpdateItem(selectedItem.id, itemPayload);
    } else {
      onAddItem(itemPayload);
    }
    setIsFormModalOpen(false);
  };

  // Save Stock Adjust
  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTargetItem || adjustQty <= 0) return;
    
    const finalQty = adjustType === 'IN' ? adjustQty : -adjustQty;
    onAdjustStock(adjustTargetItem.id, finalQty, adjustRef, adjustNotes);
    setIsAdjustModalOpen(false);
  };

  // Filter and Search logic
  const filteredItems = items.filter(item => {
    // 1. Search Query
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = item.name.toLowerCase().includes(searchLower) ||
      item.id.toLowerCase().includes(searchLower) ||
      (item.category && item.category.toLowerCase().includes(searchLower)) ||
      (item.storageLocation && item.storageLocation.toLowerCase().includes(searchLower));

    // 2. Business Unit
    const matchesBU = filterBU === 'ALL' || item.businessUnit === filterBU;

    // 3. Status
    let matchesStatus = true;
    if (filterStatus === 'LOW') {
      matchesStatus = item.currentStock <= item.minStock;
    } else if (filterStatus === 'OVER') {
      matchesStatus = item.currentStock >= item.maxStock;
    } else if (filterStatus === 'SAFE') {
      matchesStatus = item.currentStock > item.minStock && item.currentStock < item.maxStock;
    }

    return matchesSearch && matchesBU && matchesStatus;
  });

  return (
    <div className="space-y-6" id="inventory-manager-container">
      {/* Header Panel */}
      <div className="bg-white border border-[#1A1A1A]/15 rounded-none p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4" id="inventory-header">
        <div>
          <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50 font-bold block mb-0.5">VIJAY GROUP STOCK RESOLUTION LEDGER</span>
          <h1 className="text-2xl font-serif italic font-bold text-[#1A1A1A]">Enterprise Inventory Register</h1>
          <p className="text-xs text-gray-500 font-sans">Add materials, monitor real-time warehouse location grids, and trigger structural quantity refills.</p>
        </div>
        <button 
          id="btn-add-inventory-item"
          onClick={handleOpenAddModal}
          className="px-3.5 py-2.5 bg-[#1A1A1A] hover:bg-zinc-800 text-white rounded-none text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-95 transition-all self-start md:self-auto shrink-0"
        >
          <Plus size={14} /> Add Inventory Item
        </button>
      </div>

      {/* Grid Controls (Search, Filters, Quick Toggles) */}
      <div className="bg-[#F9F8F6] border border-[#1A1A1A]/15 rounded-none p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3" id="inventory-controls">
        {/* Search */}
        <div className="relative flex-1" id="search-input-group">
          <Search className="absolute left-3 top-2 text-[#1A1A1A]/50" size={14} />
          <input 
            id="inventory-search-box"
            type="text"
            placeholder="Search matching items, tag codes, warehouse rooms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 border border-[#1A1A1A]/15 bg-white focus:outline-none focus:border-[#1A1A1A] rounded-none text-xs text-[#1A1A1A]"
          />
        </div>

        {/* Business Unit Selector */}
        <div className="flex flex-wrap items-center gap-1.5" id="bu-filters">
          <span className="text-[10px] uppercase font-mono font-bold text-[#1A1A1A]/60 flex items-center gap-1">
            <Filter size={10} /> Division:
          </span>
          <div className="flex bg-white border border-[#1A1A1A]/15 p-0.5 text-xs font-bold rounded-none" id="bu-button-group">
            {(['ALL', 'GAS', 'INFRA', 'HOSPITAL'] as const).map((bu) => (
              <button
                key={bu}
                id={`btn-filter-bu-${bu}`}
                onClick={() => setFilterBU(bu)}
                className={`px-3 py-1 text-[10px] uppercase tracking-wider rounded-none transition-colors ${
                  filterBU === bu 
                    ? 'bg-[#1A1A1A] text-white' 
                    : 'text-gray-500 hover:text-[#1A1A1A]'
                }`}
              >
                {bu === 'ALL' ? 'All' : bu === 'GAS' ? 'Gas' : bu === 'INFRA' ? 'Infra' : 'Hospital'}
              </button>
            ))}
          </div>
        </div>

        {/* Status Dropdown Filter */}
        <div className="flex items-center gap-1.5" id="status-filters">
          <span className="text-[10px] uppercase font-mono font-bold text-[#1A1A1A]/60">Stock Alerts:</span>
          <select
            id="status-filter-select"
            value={filterStatus}
            onChange={(e: any) => setFilterStatus(e.target.value)}
            className="border border-[#1A1A1A]/15 focus:outline-none focus:border-[#1A1A1A] rounded-none p-1.5 text-xs bg-white font-bold text-[#1A1A1A] uppercase tracking-wider text-[10px]"
          >
            <option value="ALL">All Levels</option>
            <option value="LOW">Low Stock Alerts Only</option>
            <option value="OVER">Overstock Warnings Only</option>
            <option value="SAFE">Stable Reserves</option>
          </select>
        </div>
      </div>

      {/* Main Datagrid */}
      <div className="bg-white border border-[#1A1A1A]/15 rounded-none overflow-hidden" id="inventory-grid-card">
        <div className="p-3 border-b border-[#1A1A1A]/15 bg-[#F9F8F6] flex justify-between items-center" id="grid-meta">
          <span className="text-[10px] uppercase tracking-wider font-mono font-semibold text-[#1A1A1A]/60">
            REGISTERED PORTFOLIO CORES: ({filteredItems.length}) MATCHING ITEMS
          </span>
          <button 
            id="btn-reset-filters"
            onClick={() => { setSearchQuery(''); setFilterBU('ALL'); setFilterStatus('ALL'); }}
            className="text-[10px] uppercase tracking-wider font-bold text-[#8C1D1A] hover:underline flex items-center gap-1 cursor-pointer"
          >
            Clear Filters
          </button>
        </div>

        <div className="overflow-x-auto" id="inventory-table-scroll-container">
          <table className="w-full text-left text-xs" id="main-inventory-table">
            <thead className="bg-[#F9F8F6] text-[#1A1A1A] border-b border-[#1A1A1A]/20 uppercase font-mono text-[9px] tracking-wider" id="inventory-table-header">
              <tr>
                <th className="p-3 font-semibold">Reference Code / Material Name</th>
                <th className="p-3 font-semibold">Division</th>
                <th className="p-3 font-semibold">Sub-category / Location</th>
                <th className="p-3 text-right font-semibold">Unit Pricing</th>
                <th className="p-3 text-right font-semibold">Available Stock</th>
                <th className="p-3 font-semibold">Stock level Indicator</th>
                <th className="p-3 text-center font-semibold">Data Modification Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-[#1A1A1A]" id="inventory-table-body">
              {filteredItems.length === 0 ? (
                <tr id="empty-inventory-row">
                  <td colSpan={7} className="p-8 text-center text-gray-500 font-serif italic">
                    No catalog items match your search filters. Try selecting a different division or clearing indicators.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, idx) => {
                  const isLow = item.currentStock <= item.minStock;
                  const isOver = item.currentStock >= item.maxStock;
                  
                  // Compute stock progress percentage
                  const levelPercentage = Math.min(100, Math.round((item.currentStock / item.maxStock) * 100));

                  return (
                    <tr key={idx} className="hover:bg-[#F9F8F6]/40" id={`item-row-${item.id}`}>
                      {/* Code / Name */}
                      <td className="p-3 font-bold text-[#1A1A1A]">
                        <div className="flex flex-col">
                          <span className="font-serif italic text-sm font-bold">{item.name}</span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-gray-450 font-mono font-medium">{item.id}</span>
                            {item.isEmergencyStock && (
                              <span className="bg-red-50 text-[#8C1D1A] border border-[#8C1D1A]/30 text-[8px] font-bold px-1 rounded-none uppercase tracking-wide">Emergency</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Division */}
                      <td className="p-3">
                        <span className={`inline-flex px-2 py-0.5 border text-[9px] font-bold uppercase tracking-wider rounded-none ${
                          item.businessUnit === 'GAS' ? 'bg-[#F9F8F6] text-[#1A1A1A]/80 border-[#1A1A1A]/15' :
                          item.businessUnit === 'INFRA' ? 'bg-red-50 text-[#8C1D1A] border-[#8C1D1A]/20' :
                          'bg-zinc-900 text-white border-transparent'
                        }`}>
                          {item.businessUnit === 'GAS' ? 'Vijay Gas' : item.businessUnit === 'INFRA' ? 'Vijay Infra' : 'Vijay Hospital'}
                        </span>
                      </td>

                      {/* Sub Category Location */}
                      <td className="p-3 text-gray-500">
                        <div className="flex flex-col">
                          <span className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                            <Tags size={10} className="text-gray-400" /> {item.category}
                          </span>
                          <span className="text-[10px] text-gray-400 mt-0.5 line-clamp-1 font-mono">{item.storageLocation || 'N/A'}</span>
                        </div>
                      </td>

                      {/* Pricing */}
                      <td className="p-3 text-right font-mono font-medium text-gray-800 text-xs">
                        ₹{item.unitPrice.toLocaleString('en-IN')}/{item.unit}
                      </td>

                      {/* Current Stock */}
                      <td className="p-3 text-right">
                        <div className="flex flex-col">
                          <span className={`text-xs font-mono font-bold ${isLow ? 'text-[#8C1D1A] font-extrabold' : isOver ? 'text-amber-800' : 'text-gray-900'}`}>
                            {item.currentStock.toLocaleString()} {item.unit}
                          </span>
                          <span className="text-[9px] text-gray-400 font-semibold font-mono">Val: ₹{(item.currentStock * item.unitPrice).toLocaleString()}</span>
                        </div>
                      </td>

                      {/* Level Indicator bar */}
                      <td className="p-3">
                        <div className="space-y-1 w-32">
                          <div className="flex items-center justify-between text-[8px] font-mono text-gray-400">
                            <span>Min {item.minStock}</span>
                            <span>Max {item.maxStock}</span>
                          </div>
                          <div className="w-full bg-gray-150 h-1 rounded-none overflow-hidden relative">
                            <div 
                              className={`h-full rounded-none transition-all duration-300 ${
                                isLow ? 'bg-[#8C1D1A]' : isOver ? 'bg-amber-600' : 'bg-zinc-800'
                              }`} 
                              style={{ width: `${levelPercentage}%` }}
                            />
                          </div>
                          {isLow ? (
                            <span className="text-[8px] font-bold text-[#8C1D1A] flex items-center gap-0.5 font-sans uppercase tracking-wider">
                              <AlertTriangle size={8} /> DEFICIT EXTREME
                            </span>
                          ) : isOver ? (
                            <span className="text-[8px] font-bold text-amber-800 flex items-center gap-0.5 font-sans uppercase tracking-wider">
                              <AlertTriangle size={8} /> OVERSTOCK RISK
                            </span>
                          ) : (
                            <span className="text-[8px] font-bold text-[#7C7872] block font-sans uppercase tracking-wider">
                              ● SECURE STOCK
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Action buttons */}
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            id={`btn-adjust-stock-${item.id}`}
                            title="Quick Stock Adjust"
                            onClick={() => handleOpenAdjustModal(item)}
                            className="p-1 px-1.5 bg-[#1A1A1A] hover:bg-zinc-800 text-white rounded-none text-[8px] font-bold uppercase tracking-wider border border-transparent flex items-center gap-0.5 active:scale-95 transition-all"
                          >
                            Adjust
                          </button>
                          <button
                            id={`btn-edit-item-${item.id}`}
                            title="Edit Catalog Item"
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1 text-zinc-900 hover:bg-gray-100 rounded-none active:scale-95 transition-colors border border-gray-200"
                          >
                            <Edit size={12} />
                          </button>
                          <button
                            id={`btn-delete-item-${item.id}`}
                            title="Delete Item"
                            onClick={() => onDeleteItem(item.id)}
                            className="p-1 text-[#8C1D1A] hover:bg-red-50 rounded-none active:scale-95 transition-colors border border-gray-200"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal (Add / Edit Item) */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="inventory-form-modal">
          <div className="bg-white rounded-none shadow-xl border border-[#1A1A1A]/15 max-w-2xl w-full flex flex-col max-h-[90vh] overflow-hidden" id="form-modal-body">
            
            {/* Modal Head */}
            <div className="p-4 border-b border-[#1A1A1A]/15 flex items-center justify-between bg-[#F9F8F6]" id="form-modal-header">
              <div>
                <h3 className="text-xs font-sans font-bold text-[#1A1A1A] uppercase tracking-wider" id="form-title">
                  {selectedItem ? `Modify Catalog Record: ${selectedItem.id}` : 'Create New Inventory Catalog Block'}
                </h3>
                <p className="text-[10px] text-gray-500 font-mono">Fill standard specification, safety stock coordinates and trace IDs.</p>
              </div>
              <button 
                id="btn-close-form-modal"
                onClick={() => setIsFormModalOpen(false)}
                className="p-1 hover:bg-[#1A1A1A]/5 text-[#1A1A1A]/60 hover:text-[#1A1A1A] rounded-none transition-colors border border-[#1A1A1A]/10"
              >
                <X size={14} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs text-left" id="inventory-editor-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="form-grid-1">
                {/* Name */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Material / Component Name</label>
                  <input 
                    id="form-input-name"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g., UltraTech Grade-53 Cement"
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs"
                  />
                </div>

                {/* Division BU */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Business Unit Selection</label>
                  <select
                    id="form-input-bu"
                    value={formBU}
                    onChange={(e) => handleBUChangeInForm(e.target.value as BusinessUnit)}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs font-bold text-[#1A1A1A]"
                  >
                    <option value="GAS">Vijay Gas Industry</option>
                    <option value="INFRA">Vijay Infra</option>
                    <option value="HOSPITAL">Vijay Hospital</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="form-grid-2">
                {/* Category */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Specification Category</label>
                  <select
                    id="form-input-category"
                    value={formCategory}
                    onChange={(e) => {
                      setFormCategory(e.target.value);
                      if (formBU === 'HOSPITAL') {
                        setFormDepartment(e.target.value);
                      }
                    }}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs font-serif italic text-[#1A1A1A]"
                  >
                    {getCategoriesForBU(formBU).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Measurement Unit */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Standard Unit of Measure</label>
                  <input 
                    id="form-input-unit"
                    type="text"
                    required
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder="e.g., Bags, Tons, Liters, Units"
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A]/80 rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="form-grid-3">
                {/* Unit Price */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Unit Price (₹)</label>
                  <input 
                    id="form-input-price"
                    type="number"
                    step="any"
                    required
                    value={formUnitPrice}
                    onChange={(e) => setFormUnitPrice(Number(e.target.value))}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs font-mono font-bold text-[#1A1A1A]"
                  />
                </div>

                {/* Current Stock */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Opening Stock Quantity</label>
                  <input 
                    id="form-input-stock"
                    type="number"
                    required
                    disabled={!!selectedItem} // adjustStock tool should be utilized for changes once item is registered
                    value={formCurrentStock}
                    onChange={(e) => setFormCurrentStock(Number(e.target.value))}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-gray-50 text-[#1A1A1A]/50 rounded-none focus:outline-none text-xs font-mono disabled:opacity-60"
                  />
                </div>

                {/* Min Level */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Min Safety Level</label>
                  <input 
                    id="form-input-min"
                    type="number"
                    required
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(Number(e.target.value))}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="form-grid-4">
                {/* Max Stock */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Max Capacity Stock</label>
                  <input 
                    id="form-input-max"
                    type="number"
                    required
                    value={formMaxStock}
                    onChange={(e) => setFormMaxStock(Number(e.target.value))}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs font-mono font-bold"
                  />
                </div>

                {/* Safe Stock */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Ideal Target Stock</label>
                  <input 
                    id="form-input-safe"
                    type="number"
                    required
                    value={formSafeStock}
                    onChange={(e) => setFormSafeStock(Number(e.target.value))}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="form-grid-5">
                {/* Supplier selection */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Assigned Partner Supplier</label>
                  <select
                    id="form-input-supplier"
                    required
                    value={formSupplierId}
                    onChange={(e) => setFormSupplierId(e.target.value)}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs font-serif italic text-[#1A1A1A]"
                  >
                    <option value="">-- Choose Supplier --</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                    ))}
                  </select>
                </div>

                {/* Storage Location */}
                <div className="space-y-1">
                  <label className="font-mono text-[10px] font-bold uppercase text-[#1A1A1A]/75">Warehouse Coordinates</label>
                  <input 
                    id="form-input-location"
                    type="text"
                    value={formStorageLocation}
                    onChange={(e) => setFormStorageLocation(e.target.value)}
                    placeholder="e.g., Containment Tank T-2 or Zone-4"
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-[#1A1A1A] text-xs text-[#1A1A1A]"
                  />
                </div>
              </div>

              {/* Hospital Specific fields */}
              {formBU === 'HOSPITAL' && (
                <div className="p-4 bg-[#8C1D1A]/5 rounded-none border border-[#8C1D1A]/20 space-y-3" id="form-hospital-section">
                  <h4 className="font-serif italic font-bold text-[#8C1D1A] text-xs flex items-center gap-1">
                    <HistoryIcon className="text-[#8C1D1A]" size={13} /> Hospital Batch specifications
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Batch Number */}
                    <div className="space-y-1">
                      <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/80">Active Batch Number</label>
                      <input 
                        id="form-input-batch"
                        type="text"
                        value={formBatchNumber}
                        onChange={(e) => setFormBatchNumber(e.target.value)}
                        placeholder="e.g., BAX-ORTHO-119"
                        className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded-none focus:outline-none text-xs font-mono"
                      />
                    </div>

                    {/* Expiry Date */}
                    <div className="space-y-1">
                      <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/80">Expiry Date</label>
                      <input 
                        id="form-input-expiry"
                        type="date"
                        value={formExpiryDate}
                        onChange={(e) => setFormExpiryDate(e.target.value)}
                        className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded-none focus:outline-none text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1" id="form-input-emergency-wrapper">
                    <input 
                      id="form-input-emergency"
                      type="checkbox"
                      checked={formIsEmergency}
                      onChange={(e) => setFormIsEmergency(e.target.checked)}
                      className="w-4 h-4 text-[#8C1D1A] accent-[#8C1D1A] focus:ring-transparent rounded-none border-gray-300"
                    />
                    <label className="text-[10px] font-bold text-[#8C1D1A] font-sans uppercase tracking-wider cursor-pointer">
                      Flag as Critical Emergency Stock (Forces telemetry warnings)
                    </label>
                  </div>
                </div>
              )}

              {/* Modal footer controls */}
              <div className="pt-4 border-t border-[#1A1A1A]/15 flex items-center justify-end gap-3" id="form-footer">
                <button 
                  id="btn-cancel-form"
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 border border-[#1A1A1A]/15 text-[#1A1A1A]/70 hover:text-black hover:border-black rounded-none text-[10px] font-bold uppercase tracking-wider transition-colors bg-transparent"
                >
                  Close Edit
                </button>
                <button 
                  id="btn-submit-form"
                  type="submit"
                  className="px-4 py-2 bg-[#1A1A1A] hover:bg-zinc-800 text-white rounded-none text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Save Catalog Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Adjustment Dialog */}
      {isAdjustModalOpen && adjustTargetItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="inventory-adjust-modal">
          <div className="bg-white rounded-none shadow-xl border border-[#1A1A1A]/20 max-w-md w-full p-5 space-y-4" id="adjust-modal-body">
            
            <div className="flex items-center justify-between border-b border-[#1A1A1A]/15 pb-3" id="adjust-modal-header">
              <div>
                <h3 className="text-xs font-sans font-bold text-[#1A1A1A] uppercase tracking-wider">Fast Adjustment for Item</h3>
                <p className="text-[10px] text-gray-500 font-mono mt-0.5 italic">{adjustTargetItem.name} ({adjustTargetItem.id})</p>
              </div>
              <button 
                id="btn-close-adjust-modal"
                onClick={() => setIsAdjustModalOpen(false)}
                className="p-1 hover:bg-[#1A1A1A]/5 text-[#1A1A1A]/60 rounded-none border border-[#1A1A1A]/10"
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs text-left" id="adjust-editor-form">
              {/* Adjustment direction */}
              <div className="space-y-1">
                <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/75">Status Direction</label>
                <div className="flex rounded-none border border-[#1A1A1A]/15 p-1 bg-[#F9F8F6]" id="adjust-type-group">
                  <button
                    type="button"
                    onClick={() => setAdjustType('IN')}
                    className={`flex-1 py-1.5 rounded-none font-bold text-[10px] uppercase tracking-wider text-center flex items-center justify-center gap-1 transition-all ${
                      adjustType === 'IN' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]/50 hover:text-black bg-transparent'
                    }`}
                  >
                    <PlusCircle size={12} /> Receipt (+ Active)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType('OUT')}
                    className={`flex-1 py-1.5 rounded-none font-bold text-[10px] uppercase tracking-wider text-center flex items-center justify-center gap-1 transition-all ${
                      adjustType === 'OUT' ? 'bg-[#8C1D1A] text-white' : 'text-[#1A1A1A]/50 hover:text-black bg-transparent'
                    }`}
                  >
                    <MinusCircle size={12} /> Issue (- Deduct)
                  </button>
                </div>
              </div>

              {/* Qty and Ref */}
              <div className="grid grid-cols-2 gap-4" id="adjust-grid-qty">
                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/75">Adjustment Qty ({adjustTargetItem.unit})</label>
                  <input 
                    id="adjust-input-qty"
                    type="number"
                    required
                    min="1"
                    value={adjustQty || ''}
                    onChange={(e) => setAdjustQty(Number(e.target.value))}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded-none font-mono font-bold focus:outline-none focus:border-[#1A1A1A]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/75">Voucher / Ref Number</label>
                  <input 
                    id="adjust-input-ref"
                    type="text"
                    placeholder="e.g., PO-8891 or RELEASE-3"
                    value={adjustRef}
                    onChange={(e) => setAdjustRef(e.target.value)}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white text-[#1A1A1A] rounded-none focus:outline-none focus:border-[#1A1A1A] font-mono"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/75">Operational Notes / Reason</label>
                <textarea 
                  id="adjust-input-notes"
                  required
                  rows={2}
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                  placeholder="e.g., Cargo pipeline clearance or oncology patient ticket release."
                  className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>

              {/* Current snapshot info */}
              <div className="bg-[#F9F8F6] p-2.5 rounded-none border border-[#1A1A1A]/10 flex items-center justify-between text-[10px] font-mono" id="adjust-snapshot">
                <span className="text-gray-500">Current Stock: <span className="font-bold text-[#1A1A1A]">{adjustTargetItem.currentStock} {adjustTargetItem.unit}</span></span>
                <span className="text-[#8C1D1A] font-bold">
                  → Preview: {adjustType === 'IN' ? adjustTargetItem.currentStock + adjustQty : Math.max(0, adjustTargetItem.currentStock - adjustQty)} {adjustTargetItem.unit}
                </span>
              </div>

              {/* Footer controls */}
              <div className="border-t border-[#1A1A1A]/15 pt-3 flex justify-end gap-3" id="adjust-footer">
                <button 
                  id="btn-cancel-adjust"
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 border border-[#1A1A1A]/15 text-[#1A1A1A]/70 hover:text-black rounded-none text-[10px] font-bold uppercase tracking-wider bg-transparent cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button 
                  id="btn-submit-adjust"
                  type="submit"
                  className="px-4 py-2 bg-[#1A1A1A] hover:bg-zinc-800 text-white font-bold rounded-none text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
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
}

// Quick custom simple icons to prevent missing imports
function HistoryIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={props.size || 24}
      height={props.size || 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  );
}
