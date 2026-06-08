import { Supplier, InventoryItem, InventoryTransaction, HistoricalConsumption } from '../types';

export const INITIAL_SUPPLIERS: Supplier[] = [
  // Gas Industry Suppliers
  {
    id: 'SUP-GAS-01',
    name: 'Reliance Gas & Cryogenics',
    contactName: 'Nitin Ambani',
    email: 'nitin.a@reliancegas.com',
    phone: '+91 98221 44556',
    category: 'Industrial Feedstock',
    leadTimeDays: 5,
    deliveryRating: 4.8,
    qualityRating: 4.9,
    location: 'Hazira, Gujarat',
    status: 'Active'
  },
  {
    id: 'SUP-GAS-02',
    name: 'National Chemical Feedstocks',
    contactName: 'Ramesh Patel',
    email: 'ramesh@natchem.co.in',
    phone: '+91 79265 88990',
    category: 'Chemical Feedstock',
    leadTimeDays: 7,
    deliveryRating: 4.2,
    qualityRating: 4.5,
    location: 'Dahej, Gujarat',
    status: 'Active'
  },
  // Infra Suppliers
  {
    id: 'SUP-INF-01',
    name: 'UltraTech Cement Ltd (Industrial Sales)',
    contactName: 'Arvind Singhal',
    email: 'arvind.singhal@ultratech.adityabirla.com',
    phone: '+91 22669 11000',
    category: 'Cement & Binders',
    leadTimeDays: 4,
    deliveryRating: 4.7,
    qualityRating: 4.8,
    location: 'Mumbai, Maharashtra',
    status: 'Active'
  },
  {
    id: 'SUP-INF-02',
    name: 'Indian Oil Corporation Ltd (Bitumen Division)',
    contactName: 'Sanjay Dutt',
    email: 'sdutt@indianoil.in',
    phone: '+91 11243 63011',
    category: 'Bitumen & Fuels',
    leadTimeDays: 9,
    deliveryRating: 4.0,
    qualityRating: 4.6,
    location: 'Mathura Refinery, UP',
    status: 'Active'
  },
  {
    id: 'SUP-INF-03',
    name: 'Jindal Steel & Power Ltd',
    contactName: 'Manish Verma',
    email: 'manish.v@jindalsteel.com',
    phone: '+91 12466 12000',
    category: 'Steel & Metals',
    leadTimeDays: 12,
    deliveryRating: 4.5,
    qualityRating: 4.9,
    location: 'Angul, Odisha',
    status: 'Active'
  },
  // Hospital Suppliers
  {
    id: 'SUP-HOS-01',
    name: 'Baxter Healthcare India',
    contactName: 'Dr. Ananya Roy',
    email: 'ananya_roy@baxter.com',
    phone: '+91 80419 72000',
    category: 'Dialysis & Fluids',
    leadTimeDays: 3,
    deliveryRating: 4.9,
    qualityRating: 4.8,
    location: 'Bengaluru, Karnataka',
    status: 'Active'
  },
  {
    id: 'SUP-HOS-02',
    name: 'Medtronic Surgical & Implants Ltd',
    contactName: 'Vikram Seth',
    email: 'vikram.seth@medtronic.com',
    phone: '+91 22331 44000',
    category: 'Implants & Orthopedic',
    leadTimeDays: 6,
    deliveryRating: 4.6,
    qualityRating: 4.9,
    location: 'Chennai, Tamil Nadu',
    status: 'Active'
  },
  {
    id: 'SUP-HOS-03',
    name: 'Biocon Labs Oncology Corp',
    contactName: 'Priya Nair',
    email: 'priya.nair@biocon.com',
    phone: '+91 80280 82808',
    category: 'Oncology & Pharma',
    leadTimeDays: 2,
    deliveryRating: 4.4,
    qualityRating: 4.7,
    location: 'Bengaluru, Karnataka',
    status: 'Active'
  }
];

export const INITIAL_ITEMS: InventoryItem[] = [
  // ==================== VIJAY GAS INDUSTRY ====================
  {
    id: 'ITEM-GAS-01',
    name: 'Natural Gas Feedstock',
    unit: 'Tons',
    unitPrice: 480,
    businessUnit: 'GAS',
    category: 'Raw Materials',
    currentStock: 420,
    minStock: 150,
    maxStock: 800,
    safeStockLevel: 500,
    supplierId: 'SUP-GAS-01',
    storageLocation: 'High Pressure Sphere Tank T-101',
    lastUpdated: '2026-06-07T14:30:00Z'
  },
  {
    id: 'ITEM-GAS-02',
    name: 'High Purity Nitrogen Feed',
    unit: 'Tons',
    unitPrice: 120,
    businessUnit: 'GAS',
    category: 'Raw Materials',
    currentStock: 180,
    minStock: 80,
    maxStock: 400,
    safeStockLevel: 250,
    supplierId: 'SUP-GAS-01',
    storageLocation: 'Cryogenic Dewar Area D-03',
    lastUpdated: '2026-06-07T11:45:00Z'
  },
  {
    id: 'ITEM-GAS-03',
    name: 'Liquid Ammonia (Anhydrous)',
    unit: 'Tons',
    unitPrice: 650,
    businessUnit: 'GAS',
    category: 'Finished Products',
    currentStock: 340,
    minStock: 100,
    maxStock: 600,
    safeStockLevel: 400,
    supplierId: 'SUP-GAS-01',
    storageLocation: 'Refrigerated Tank F-201',
    lastUpdated: '2026-06-08T05:20:00Z'
  },
  {
    id: 'ITEM-GAS-04',
    name: 'Concentrated Nitric Acid (HNO₃ 68%)',
    unit: 'Liters',
    unitPrice: 8,
    businessUnit: 'GAS',
    category: 'Finished Products',
    currentStock: 12000,
    minStock: 15000, // Trigger Low Stock Alert!
    maxStock: 60000,
    safeStockLevel: 40000,
    supplierId: 'SUP-GAS-02',
    storageLocation: 'Acid Storage Containment Dykes',
    lastUpdated: '2026-06-07T09:00:00Z'
  },
  {
    id: 'ITEM-GAS-05',
    name: 'Industrial Grade Sulfur Power',
    unit: 'Tons',
    unitPrice: 210,
    businessUnit: 'GAS',
    category: 'Raw Materials',
    currentStock: 95,
    minStock: 40,
    maxStock: 200,
    safeStockLevel: 130,
    supplierId: 'SUP-GAS-02',
    storageLocation: 'Dry Warehouse Shed B',
    lastUpdated: '2026-06-06T16:15:00Z'
  },

  // ==================== VIJAY INFRA ====================
  {
    id: 'ITEM-INF-01',
    name: 'Ultra OPC-53 Cement Bags',
    unit: 'Bags',
    unitPrice: 8.5,
    businessUnit: 'INFRA',
    category: 'Construction Materials',
    currentStock: 14500,
    minStock: 5000,
    maxStock: 30000,
    safeStockLevel: 20000,
    supplierId: 'SUP-INF-01',
    storageLocation: 'Site Silo / Main Depot',
    lastUpdated: '2026-06-08T07:10:00Z'
  },
  {
    id: 'ITEM-INF-02',
    name: 'Modified Bitumen (VG-30 Grade)',
    unit: 'Tons',
    unitPrice: 420,
    businessUnit: 'INFRA',
    category: 'Construction Materials',
    currentStock: 32,
    minStock: 50, // Trigger low stock!
    maxStock: 250,
    safeStockLevel: 150,
    supplierId: 'SUP-INF-02',
    storageLocation: 'Heated Holding Tank H-5',
    lastUpdated: '2026-06-08T04:30:00Z'
  },
  {
    id: 'ITEM-INF-03',
    name: 'Fe-550 TMT Reinforcement Bars',
    unit: 'Tons',
    unitPrice: 790,
    businessUnit: 'INFRA',
    category: 'Construction Materials',
    currentStock: 185,
    minStock: 60,
    maxStock: 350,
    safeStockLevel: 220,
    supplierId: 'SUP-INF-03',
    storageLocation: 'Heavy Metal Yard Yard-A2',
    lastUpdated: '2026-06-07T08:15:00Z'
  },
  {
    id: 'ITEM-INF-04',
    name: 'High-Speed Diesel (HSD)',
    unit: 'Liters',
    unitPrice: 1.15,
    businessUnit: 'INFRA',
    category: 'Consumables',
    currentStock: 48000,
    minStock: 15000,
    maxStock: 80000,
    safeStockLevel: 50000,
    supplierId: 'SUP-INF-02',
    storageLocation: 'Underground Tank UT-02',
    lastUpdated: '2026-06-08T02:00:00Z'
  },
  {
    id: 'ITEM-INF-05',
    name: 'Safety Vest & Harness Kits',
    unit: 'Units',
    unitPrice: 32,
    businessUnit: 'INFRA',
    category: 'Consumables',
    currentStock: 85,
    minStock: 100, // Trigger low stock!
    maxStock: 500,
    safeStockLevel: 300,
    supplierId: 'SUP-INF-03',
    storageLocation: 'PPE Cabinet Locker-1',
    lastUpdated: '2026-05-30T10:00:00Z'
  },

  // ==================== VIJAY HOSPITAL ====================
  {
    id: 'ITEM-HOS-01',
    name: 'Dialyzer Filter High-Flux F16',
    unit: 'Units',
    unitPrice: 35,
    businessUnit: 'HOSPITAL',
    category: 'Dialysis Department',
    currentStock: 120,
    minStock: 150, // Trigger low stock!
    maxStock: 800,
    safeStockLevel: 450,
    supplierId: 'SUP-HOS-01',
    storageLocation: 'Dialysis Storage Cabinets',
    expiryDate: '2027-11-20',
    batchNumber: 'BAX-DIAL-998',
    lastUpdated: '2026-06-08T06:40:00Z',
    department: 'Dialysis Department',
    isEmergencyStock: false
  },
  {
    id: 'ITEM-HOS-02',
    name: 'Paclitaxel 100mg Chemotherapy Vial',
    unit: 'Units',
    unitPrice: 145,
    businessUnit: 'HOSPITAL',
    category: 'Oncology Department',
    currentStock: 85,
    minStock: 30,
    maxStock: 200,
    safeStockLevel: 120,
    supplierId: 'SUP-HOS-03',
    storageLocation: 'Cold Storage Vault - 4C',
    expiryDate: '2026-10-15', // Near expiry!
    batchNumber: 'BIO-ONCO-503',
    lastUpdated: '2026-06-07T15:20:00Z',
    department: 'Oncology Department',
    isEmergencyStock: true
  },
  {
    id: 'ITEM-HOS-03',
    name: 'Cemented Knee Joint Arthroplasty (Titanium)',
    unit: 'Units',
    unitPrice: 1950,
    businessUnit: 'HOSPITAL',
    category: 'Orthopedic Department',
    currentStock: 18,
    minStock: 10,
    maxStock: 50,
    safeStockLevel: 25,
    supplierId: 'SUP-HOS-02',
    storageLocation: 'Implants Vault Steril-3',
    expiryDate: '2030-05-01',
    batchNumber: 'MT-ORTHO-1122',
    lastUpdated: '2026-06-06T12:00:00Z',
    department: 'Orthopedic Department',
    isEmergencyStock: false
  },
  {
    id: 'ITEM-HOS-04',
    name: 'Emergency Neonatal Intubation Kit',
    unit: 'Units',
    unitPrice: 42,
    businessUnit: 'HOSPITAL',
    category: 'Maternity Department',
    currentStock: 55,
    minStock: 20,
    maxStock: 100,
    safeStockLevel: 60,
    supplierId: 'SUP-HOS-01',
    storageLocation: 'Maternity Crash Cart 1-A',
    expiryDate: '2028-03-12',
    batchNumber: 'BAX-NEO-2424',
    lastUpdated: '2026-06-08T01:10:00Z',
    department: 'Maternity Department',
    isEmergencyStock: true
  },
  {
    id: 'ITEM-HOS-05',
    name: 'Sterile Delivery Surgical Suture Kits',
    unit: 'Units',
    unitPrice: 12,
    businessUnit: 'HOSPITAL',
    category: 'Maternity Department',
    currentStock: 410,
    minStock: 150,
    maxStock: 1000,
    safeStockLevel: 600,
    supplierId: 'SUP-HOS-01',
    storageLocation: 'Maternity Depot Ward-3',
    expiryDate: '2027-02-18',
    batchNumber: 'BAX-DELV-3121',
    lastUpdated: '2026-06-07T11:00:00Z',
    department: 'Maternity Department',
    isEmergencyStock: false
  }
];

export const INITIAL_TRANSACTIONS: InventoryTransaction[] = [
  {
    id: 'TX-1001',
    itemId: 'ITEM-GAS-01',
    itemName: 'Natural Gas Feedstock',
    businessUnit: 'GAS',
    quantity: 120,
    type: 'INCOMING',
    date: '2026-06-05T08:00:00Z',
    referenceId: 'PO-GAS-2231',
    cost: 57600,
    notes: 'Bulk delivery via Pipeline Terminal 1'
  },
  {
    id: 'TX-1002',
    itemId: 'ITEM-GAS-03',
    itemName: 'Liquid Ammonia (Anhydrous)',
    businessUnit: 'GAS',
    quantity: -45,
    type: 'OUTGOING',
    date: '2026-06-06T14:30:00Z',
    referenceId: 'SO-EXPORT-424',
    cost: 29250,
    notes: 'Dispatched to Chemical Tanker Carrier "Sagar-9"'
  },
  {
    id: 'TX-1003',
    itemId: 'ITEM-INF-01',
    itemName: 'Ultra OPC-53 Cement Bags',
    businessUnit: 'INFRA',
    quantity: 5000,
    type: 'INCOMING',
    date: '2026-06-06T09:00:00Z',
    referenceId: 'PO-INF-7711',
    cost: 42500,
    notes: 'Unloaded 5 truckloads at NH-48 Project Base 2'
  },
  {
    id: 'TX-1004',
    itemId: 'ITEM-INF-02',
    itemName: 'Modified Bitumen (VG-30 Grade)',
    businessUnit: 'INFRA',
    quantity: -12,
    type: 'OUTGOING',
    date: '2026-06-07T16:00:00Z',
    referenceId: 'PROJ-CON-989',
    cost: 5040,
    notes: 'Paving mixture allocation for Flyover Section C'
  },
  {
    id: 'TX-1005',
    itemId: 'ITEM-HOS-01',
    itemName: 'Dialyzer Filter High-Flux F16',
    businessUnit: 'HOSPITAL',
    quantity: -35,
    type: 'OUTGOING',
    date: '2026-06-07T11:30:00Z',
    referenceId: 'DIAL-TKT-5541',
    cost: 1225,
    notes: 'Issued to main Outpatient Dialysis Center'
  },
  {
    id: 'TX-1006',
    itemId: 'ITEM-HOS-04',
    itemName: 'Emergency Neonatal Intubation Kit',
    businessUnit: 'HOSPITAL',
    quantity: 15,
    type: 'INCOMING',
    date: '2026-06-08T01:00:00Z',
    referenceId: 'PO-HOS-4899',
    cost: 630,
    notes: 'Urgent restocking for Pediatric Emergency Ward'
  },
  {
    id: 'TX-1007',
    itemId: 'ITEM-GAS-04',
    itemName: 'Concentrated Nitric Acid (HNO₃ 68%)',
    businessUnit: 'GAS',
    quantity: -2500,
    type: 'OUTGOING',
    date: '2026-06-08T05:00:00Z',
    referenceId: 'CHEM-PROD-201',
    cost: 20000,
    notes: 'Transferred to Specialty Nitrate Mixing Plant'
  }
];

// Helper to generate dynamic, rich mathematical historical consumption records.
// Spans 29 months from January 2024 to May 2026.
export function generateHistoricalData(): HistoricalConsumption[] {
  const months = [
    '2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06',
    '2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12',
    '2025-01', '2025-02', '2025-03', '2025-04', '2025-05', '2025-06',
    '2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12',
    '2026-01', '2026-02', '2026-03', '2026-04', '2026-05'
  ];

  const historicalData: HistoricalConsumption[] = [];

  INITIAL_ITEMS.forEach(item => {
    // Determine unique demand properties based on item type and business unit
    let baseQty = 100;
    let trend = 1.2; // slight growth
    let seasonalAmplitude = 20; // variability
    let seasonalPhaseOffset = 0; // standard peak
    let productionMultiplier = 1;

    if (item.businessUnit === 'GAS') {
      if (item.category === 'Finished Products') {
        baseQty = 1500;
        trend = 5;
        seasonalAmplitude = 300;
        seasonalPhaseOffset = 2; // peaks in spring/summer (industrial peak)
        productionMultiplier = 12;
      } else {
        baseQty = 200;
        trend = 1.1;
        seasonalAmplitude = 35;
        seasonalPhaseOffset = 1;
        productionMultiplier = 1.6;
      }
    } else if (item.businessUnit === 'INFRA') {
      if (item.id === 'ITEM-INF-01') { // Cement
        baseQty = 12000;
        trend = 120;
        seasonalAmplitude = 5000; // heavy drops in monsoon (July-Sept)
        seasonalPhaseOffset = -3; // negative shift
        productionMultiplier = 10;
      } else if (item.id === 'ITEM-INF-02') { // Bitumen
        baseQty = 80;
        trend = 0.8;
        seasonalAmplitude = 45; // almost zero in monsoon
        seasonalPhaseOffset = -2;
        productionMultiplier = 2;
      } else {
        baseQty = 120;
        trend = 1.5;
        seasonalAmplitude = 20;
        productionMultiplier = 1.2;
      }
    } else if (item.businessUnit === 'HOSPITAL') {
      if (item.id === 'ITEM-HOS-03') { // Joints (expensive)
        baseQty = 15;
        trend = 0.2;
        seasonalAmplitude = 3;
        seasonalPhaseOffset = 4;
        productionMultiplier = 0.8;
      } else if (item.id === 'ITEM-HOS-01') { // Dialyzers
        baseQty = 250;
        trend = 4.5;
        seasonalAmplitude = 15;
        productionMultiplier = 2.2;
      } else { // Maternity & chemo
        baseQty = 80;
        trend = 0.9;
        seasonalAmplitude = 12;
        productionMultiplier = 1.1;
      }
    }

    months.forEach((m, idx) => {
      const monthNumber = parseInt(m.split('-')[1]);
      
      // Compute Seasonality Factor
      // Rain index for infrastructure drops drastically during June, July, August, September (idx: 5,6,7,8)
      let seasonalIndex = 1.0;
      if (item.businessUnit === 'INFRA') {
        if (monthNumber === 6 || monthNumber === 7 || monthNumber === 8 || monthNumber === 9) {
          seasonalIndex = 0.45; // Monsoons halt construction in India
        } else {
          seasonalIndex = 1.25;
        }
      } else if (item.businessUnit === 'GAS') {
        // Chemical exports increase in winter and dry season
        if (monthNumber === 11 || monthNumber === 12 || monthNumber === 1 || monthNumber === 2) {
          seasonalIndex = 1.3;
        } else {
          seasonalIndex = 0.88;
        }
      } else {
        // Healthcare uses slight winter flu seasonality
        if (monthNumber === 7 || monthNumber === 8 || monthNumber === 12) {
          seasonalIndex = 1.18;
        } else {
          seasonalIndex = 0.95;
        }
      }

      // Driving indicator (production schedule / number of projects / surgical case load)
      const productionSchedules = Math.round(
        (baseQty * 0.1) + (idx * 0.2) + Math.sin((idx * Math.PI) / 6) * (baseQty * 0.05) + Math.random() * 5
      );

      // Assemble formula
      let qty = (baseQty + (trend * idx)) * seasonalIndex + (productionSchedules * productionMultiplier) * 0.8;
      qty = Math.max(1, Math.round(qty));

      historicalData.push({
        id: `HIST-${item.id}-${m}`,
        itemId: item.id,
        itemName: item.name,
        businessUnit: item.businessUnit,
        month: m,
        quantityConsumed: qty,
        productionSchedules,
        seasonalIndex
      });
    });
  });

  return historicalData;
}
