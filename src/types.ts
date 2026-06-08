export type BusinessUnit = 'GAS' | 'INFRA' | 'HOSPITAL';

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  category: string;
  leadTimeDays: number; // Avg delivery lead time in days
  deliveryRating: number; // Rating out of 5
  qualityRating: number; // Rating out of 5
  location: string;
  status: 'Active' | 'Inactive';
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  unitPrice: number;
  businessUnit: BusinessUnit;
  category: string; // BU Specific sub-category
  currentStock: number;
  minStock: number; // Safety/Threshold alert level
  maxStock: number; // Overstock warning level
  safeStockLevel: number; // Target inventory level
  supplierId: string;
  storageLocation: string;
  expiryDate?: string; // Target for Hospital medical goods (optional)
  batchNumber?: string; // For tracing
  lastUpdated: string;
  
  // Custom hospital fields
  department?: string; // Maternity, Oncology, Dialysis, OT, Orthopedic
  isEmergencyStock?: boolean;
}

export interface InventoryTransaction {
  id: string;
  itemId: string;
  itemName: string;
  businessUnit: BusinessUnit;
  quantity: number;
  type: 'INCOMING' | 'OUTGOING' | 'ADJUSTMENT';
  date: string;
  referenceId?: string; // Supply order count, surgical ticket, builder token
  cost: number;
  notes?: string;
}

export interface HistoricalConsumption {
  id: string;
  itemId: string;
  itemName: string;
  businessUnit: BusinessUnit;
  month: string; // YYYY-MM
  quantityConsumed: number;
  productionSchedules?: number; // Related driving metric (e.g. number of surgeries or tanker dispatches)
  seasonalIndex: number; // Seasonality impact factor (0.5 to 1.5)
}

export interface ForestSplit {
  feature: 'monthIndex' | 'seasonalIndex' | 'productionSchedules' | 'lag1';
  threshold: number;
  leftValue: number;
  rightValue: number;
}

export interface ForecastingModelConfig {
  algorithm: 'linear_regression' | 'random_forest' | 'xgboost';
  trainRatio: number; // (e.g. 0.8)
  learningRate?: number; // for xgboost
  maxDepth?: number; // for trees
  nEstimators?: number; // for trees/boosters
}

export interface ForecastResult {
  itemId: string;
  itemName: string;
  businessUnit: BusinessUnit;
  historical: { month: string; value: number }[];
  predicted: { month: string; value: number; upperBond: number; lowerBond: number }[];
  metrics: {
    rmse: number;
    mae: number;
    r2: number;
  };
  shortageRisk: 'High' | 'Medium' | 'Low';
  recommendedReorderQty: number;
  reorderTimelineDays: number;
  preferredSupplierId: string;
  estimatedCost: number;
}
