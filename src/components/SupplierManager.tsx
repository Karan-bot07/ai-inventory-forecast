import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Truck, 
  MapPin, 
  Mail, 
  Phone, 
  Star, 
  CheckCircle2, 
  AlertTriangle, 
  X,
  FileSpreadsheet,
  TrendingUp,
  Inbox
} from 'lucide-react';
import { Supplier, InventoryItem, InventoryTransaction } from '../types';

interface SupplierManagerProps {
  suppliers: Supplier[];
  items: InventoryItem[];
  transactions: InventoryTransaction[];
  onAddSupplier: (supplier: Omit<Supplier, 'id'>) => void;
}

export default function SupplierManager({
  suppliers,
  items,
  transactions,
  onAddSupplier
}: SupplierManagerProps) {
  // State variables
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Supplier Form State
  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCategory, setNewCategory] = useState('Industrial Feedstock');
  const [newLeadTime, setNewLeadTime] = useState<number>(5);
  const [newLocation, setNewLocation] = useState('');
  const [newDeliveryRating, setNewDeliveryRating] = useState<number>(4.5);
  const [newQualityRating, setNewQualityRating] = useState<number>(4.5);

  // Form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSupplier({
      name: newName,
      contactName: newContact,
      email: newEmail,
      phone: newPhone,
      category: newCategory,
      leadTimeDays: Number(newLeadTime),
      location: newLocation,
      deliveryRating: Number(newDeliveryRating),
      qualityRating: Number(newQualityRating),
      status: 'Active'
    });
    setIsAddModalOpen(false);
  };

  // Filter list
  const filteredSuppliers = suppliers.filter(s => {
    const term = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(term) ||
      s.contactName.toLowerCase().includes(term) ||
      s.location.toLowerCase().includes(term) ||
      s.category.toLowerCase().includes(term);
  });

  // Helper to render rating stars
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const stars = [];
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<Star key={i} size={13} className="text-amber-500 fill-amber-500" />);
      } else if (i === fullStars + 1 && halfStar) {
        stars.push(<Star key={i} size={13} className="text-amber-500 fill-amber-400 opacity-70" />);
      } else {
        stars.push(<Star key={i} size={13} className="text-gray-200" />);
      }
    }
    return <div className="flex items-center gap-0.5">{stars}</div>;
  };

  return (
    <div className="space-y-6" id="supplier-manager-container">
      {/* Directory Title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1A1A1A]/20 pb-4" id="supplier-header">
        <div>
          <h1 className="text-xl font-serif font-bold text-[#1A1A1A] tracking-tight">Enterprise Supply Chain Directory</h1>
          <p className="text-xs text-gray-550 italic">Directory profiles, operational lead times, and aggregate procurement statistics across strategic divisions.</p>
        </div>
        <button 
          id="btn-add-supplier"
          onClick={() => {
            setNewName('');
            setNewContact('');
            setNewEmail('');
            setNewPhone('');
            setNewCategory('Industrial Feedstock');
            setNewLeadTime(5);
            setNewLocation('');
            setNewDeliveryRating(4.5);
            setNewQualityRating(4.7);
            setIsAddModalOpen(true);
          }}
          className="px-4 py-2 bg-[#1A1A1A] hover:bg-zinc-850 text-white rounded-none text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer self-start sm:self-auto transition-colors"
        >
          <Plus size={13} /> Register New Supplier
        </button>
      </div>

      {/* Grid Controls */}
      <div className="bg-[#F9F8F6] border border-[#1A1A1A]/15 rounded-none p-4 flex flex-col sm:flex-row items-center gap-3" id="supplier-filter-card">
        <div className="relative flex-1 w-full" id="supplier-search-group">
          <Search className="absolute left-3 top-2.5 text-[#1A1A1A]/50" size={14} />
          <input 
            id="supplier-search-box"
            type="text"
            placeholder="Search partners by name, raw materials, clinical category, regional terminal..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-[#1A1A1A]/15 bg-white rounded-none text-xs focus:outline-none focus:border-[#1A1A1A]"
          />
        </div>
        <span className="text-[11px] text-[#1A1A1A]/75 shrink-0 font-bold font-mono uppercase" id="supplier-count-badge">
          {filteredSuppliers.length} Verified Vendors
        </span>
      </div>

      {/* Suppliers Grid cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" id="suppliers-grid">
        {filteredSuppliers.length === 0 ? (
          <div className="col-span-full bg-white p-8 text-center text-gray-400 rounded-none border border-[#1A1A1A]/15 font-serif italic" id="empty-suppliers">
            No supplier partner profile matches your description. Register a new vendor profile.
          </div>
        ) : (
          filteredSuppliers.map((supplier) => {
            // Find total catalog items supplied by this partner
            const suppliedItems = items.filter(itm => itm.supplierId === supplier.id);
            const totalValuationSupplied = suppliedItems.reduce((acc, itm) => acc + (itm.currentStock * itm.unitPrice), 0);

            return (
              <div 
                key={supplier.id} 
                className="bg-white border border-[#1A1A1A]/15 rounded-none p-5 flex flex-col justify-between hover:border-black transition-all space-y-4" 
                id={`supplier-card-${supplier.id}`}
              >
                {/* Header info */}
                <div className="flex items-start justify-between" id="supplier-card-header">
                  <div className="space-y-1 pr-6">
                    <span className="text-[10px] font-mono text-[#1A1A1A] bg-[#F9F8F6] border border-[#1A1A1A]/15 font-extrabold px-1.5 py-0.5">
                      {supplier.id}
                    </span>
                    <h4 className="text-sm font-sans uppercase font-extrabold text-[#1A1A1A] line-clamp-1 mt-1.5">{supplier.name}</h4>
                    <span className="text-[10px] text-gray-500 font-mono italic block">{supplier.category}</span>
                  </div>

                  <span className={`inline-block px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase rounded-none ${
                    supplier.status === 'Active' ? 'bg-[#1A1A1A] text-white' : 'bg-red-700 text-white'
                  }`}>
                    {supplier.status}
                  </span>
                </div>

                {/* Logistics Performance scoring row */}
                <div className="grid grid-cols-3 gap-2 bg-[#F9F8F6] p-2.5 rounded-none border border-[#1A1A1A]/10 text-center" id="supplier-metrics-bar">
                  <div className="space-y-0.5">
                    <span className="text-[8px] text-gray-500 font-mono font-extrabold uppercase block">Lead Time</span>
                    <span className="text-xs font-bold font-mono text-[#1A1A1A]">{supplier.leadTimeDays} Days</span>
                  </div>
                  <div className="space-y-0.5 border-x border-[#1A1A1A]/10">
                    <span className="text-[8px] text-gray-500 font-mono font-extrabold uppercase block">Deliv Star</span>
                    <div className="flex justify-center mt-1">{renderStars(supplier.deliveryRating)}</div>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[8px] text-gray-500 font-mono font-extrabold uppercase block">Qual Star</span>
                    <div className="flex justify-center mt-1">{renderStars(supplier.qualityRating)}</div>
                  </div>
                </div>

                {/* Sub Contact detail lists */}
                <div className="space-y-1.5 text-xs text-gray-700 font-mono text-[11px]" id="supplier-contacts">
                  <div className="flex items-center gap-2">
                    <MapPin size={11} className="text-[#1A1A1A]/60 shrink-0" />
                    <span className="line-clamp-1">{supplier.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail size={11} className="text-[#1A1A1A]/60 shrink-0" />
                    <span className="line-clamp-1 text-zinc-650">{supplier.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={11} className="text-[#1A1A1A]/60 shrink-0" />
                    <span>{supplier.phone}</span>
                  </div>
                </div>

                {/* Supplying Catalog items summary slider */}
                <div className="border-t border-[#1A1A1A]/10 pt-3" id="supplier-card-footer">
                  <div className="flex items-center justify-between text-[11px] font-mono" id="supplied-meta">
                    <span className="text-gray-500">Consigned Catalog:</span>
                    <span className="text-black font-bold uppercase">{suppliedItems.length} spec lines</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono mt-1" id="supplied-value-meta">
                    <span className="text-gray-500">Asset Valuation:</span>
                    <span className="text-[#8C1D1A] font-bold">₹{totalValuationSupplied.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Supplier Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="add-supplier-modal">
          <div className="bg-white rounded-none shadow-xl border border-[#1A1A1A]/20 max-w-lg w-full flex flex-col overflow-hidden" id="supplier-form-modal-body">
            
            <div className="p-5 border-b border-[#1A1A1A]/15 flex items-center justify-between bg-[#1A1A1A] text-white" id="supplier-form-modal-header">
              <div>
                <h3 className="text-xs font-sans uppercase font-bold tracking-wider">Register Supply Chain Partner</h3>
                <p className="text-[10px] text-gray-300 font-mono uppercase tracking-widest mt-0.5">Configure vendor profiles, contract lead times, standards criteria.</p>
              </div>
              <button 
                id="btn-close-supplier-modal"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 hover:bg-white/10 rounded-none text-white/70"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs text-left" id="supplier-creation-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="supp-grid-1">
                {/* Vendor Name */}
                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/80">Supplier Enterprise Name</label>
                  <input 
                    id="supp-input-name"
                    required
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Bharat Heavy Gas Distributors"
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-black font-semibold"
                  />
                </div>

                {/* Category classification */}
                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/80">Material Classification Category</label>
                  <select
                    id="supp-input-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none text-xs text-gray-800 font-bold font-mono focus:outline-none focus:border-black"
                  >
                    <option value="Industrial Feedstock">Industrial Feedstock (Vijay Gas)</option>
                    <option value="Cement & Binders">Cement & Binders (Vijay Infra)</option>
                    <option value="Bitumen & Fuels">Bitumen & Fuels (Vijay Infra)</option>
                    <option value="Steel & Metals">Steel & Metals (Vijay Infra)</option>
                    <option value="Dialysis & Fluids">Dialysis & Fluids (Vijay Hospital)</option>
                    <option value="Implants & Orthopedic">Implants & Orthopedic (Vijay Hospital)</option>
                    <option value="Oncology & Pharma">Oncology & Pharma (Vijay Hospital)</option>
                  </select>
                </div>
              </div>

              {/* Contact and contact title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="supp-grid-2">
                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/80">Account Contact Person Name</label>
                  <input 
                    id="supp-input-contact"
                    required
                    type="text"
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    placeholder="e.g., Sunil Varma"
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-black font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/80">Avg Shipping Lead Time (Days)</label>
                  <input 
                    id="supp-input-lead"
                    required
                    type="number"
                    min="1"
                    max="60"
                    value={newLeadTime}
                    onChange={(e) => setNewLeadTime(Number(e.target.value))}
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-black font-semibold font-mono"
                  />
                </div>
              </div>

              {/* Email and Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="supp-grid-3">
                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/80">Contact Email</label>
                  <input 
                    id="supp-input-email"
                    required
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="contact@enterprise.com"
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-black font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/80">Contact Mobile/Phone</label>
                  <input 
                    id="supp-input-phone"
                    required
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 91234 56789"
                    className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-black font-mono"
                  />
                </div>
              </div>

              {/* Regional Location Address */}
              <div className="space-y-1" id="supp-grid-4">
                <label className="font-mono text-[9px] font-bold uppercase text-[#1A1A1A]/80">Dispatch Location terminal / Regional Address</label>
                <input 
                  id="supp-input-location"
                  required
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g., Dahej Port Terminal C, Gujarat"
                  className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none focus:outline-none focus:border-black"
                />
              </div>

              {/* Performance quality rating initialization */}
              <div className="grid grid-cols-2 gap-4 bg-[#F9F8F6] p-3 rounded-none border border-[#1A1A1A]/10" id="supp-grid-5">
                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold text-[#1A1A1A] uppercase tracking-wide">Initial Delivery stars (1 - 5)</label>
                  <input 
                    id="supp-input-deliv-rate"
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={newDeliveryRating}
                    onChange={(e) => setNewDeliveryRating(Number(e.target.value))}
                    className="w-full p-1.5 border border-[#1A1A1A]/15 bg-white rounded-none text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-mono text-[9px] font-bold text-[#1A1A1A] uppercase tracking-wide">Initial Quality stars (1 - 5)</label>
                  <input 
                    id="supp-input-qual-rate"
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={newQualityRating}
                    onChange={(e) => setNewQualityRating(Number(e.target.value))}
                    className="w-full p-1.5 border border-[#1A1A1A]/15 bg-white rounded-none text-xs font-mono"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="pt-4 border-t border-[#1A1A1A]/15 flex items-center justify-end gap-3" id="supp-form-footer">
                <button 
                  id="btn-cancel-supp"
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-[#1A1A1A]/15 text-[#1A1A1A]/70 hover:text-black rounded-none text-[10px] font-bold uppercase tracking-wider bg-transparent cursor-pointer transition-colors"
                >
                  Close
                </button>
                <button 
                  id="btn-submit-supp"
                  type="submit"
                  className="px-4 py-2 bg-[#1A1A1A] hover:bg-zinc-800 text-white font-bold rounded-none text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Register Partner Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
