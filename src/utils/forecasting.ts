import { HistoricalConsumption, ForecastingModelConfig, ForecastResult, InventoryItem } from '../types';

// Extract features from historical records
export interface FeatureVector {
  x: number[]; // [bias, monthIndex, seasonalIndex, productionSchedules, lag1]
  y: number;
  month: string;
}

export function prepareFeatures(data: HistoricalConsumption[]): FeatureVector[] {
  // Sort by month to ensure lags make chronological sense
  const sorted = [...data].sort((a, b) => a.month.localeCompare(b.month));
  
  return sorted.map((obs, idx) => {
    const lag1 = idx > 0 ? sorted[idx - 1].quantityConsumed : obs.quantityConsumed;
    return {
      x: [
        1, // Bias / intercept
        idx, // Time index / monthIndex
        obs.seasonalIndex,
        obs.productionSchedules || 0,
        lag1
      ],
      y: obs.quantityConsumed,
      month: obs.month
    };
  });
}

// -------------------------------------------------------------
// 1. MULTIPLE LINEAR REGRESSION SOLVER
// Fits: y = w0 + w1*t + w2*season + w3*prod + w4*lag1
// -------------------------------------------------------------
export function fitLinearRegression(
  trainFeatures: FeatureVector[],
  epochs = 800,
  lr = 0.001
): { weights: number[]; trainingLossLog: number[] } {
  const numFeatures = trainFeatures[0].x.length;
  const weights = new Array(numFeatures).fill(0);
  // Initialize bias with average target
  const meanY = trainFeatures.reduce((acc, f) => acc + f.y, 0) / trainFeatures.length;
  weights[0] = meanY;

  // Let's standardize non-bias features on-the-fly for convergence stability
  const means = new Array(numFeatures).fill(0);
  const stds = new Array(numFeatures).fill(1);
  for (let f = 1; f < numFeatures; f++) {
    const vals = trainFeatures.map(fv => fv.x[f]);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const stdev = Math.sqrt(vals.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / vals.length) || 1;
    means[f] = avg;
    stds[f] = stdev;
  }

  const lossLog: number[] = [];

  for (let epoch = 0; epoch < epochs; epoch++) {
    let lossSum = 0;
    const gradients = new Array(numFeatures).fill(0);

    trainFeatures.forEach(fv => {
      // Standardize input
      const sx = [...fv.x];
      for (let f = 1; f < numFeatures; f++) {
        sx[f] = (sx[f] - means[f]) / stds[f];
      }

      // Prediction
      let pred = 0;
      for (let f = 0; f < numFeatures; f++) {
        pred += weights[f] * sx[f];
      }

      const error = pred - fv.y;
      lossSum += error * error;

      // Accrue gradients
      for (let f = 0; f < numFeatures; f++) {
        gradients[f] += error * sx[f];
      }
    });

    // Update weights
    for (let f = 0; f < numFeatures; f++) {
      weights[f] -= (lr * gradients[f]) / trainFeatures.length;
    }

    lossLog.push(Math.sqrt(lossSum / trainFeatures.length));
  }

  // Convert weights back to unstandardized space so we can evaluate raw x directly
  const rawWeights = [...weights];
  for (let f = 1; f < numFeatures; f++) {
    rawWeights[f] = weights[f] / stds[f];
    rawWeights[0] -= (weights[f] * means[f]) / stds[f];
  }

  return { weights: rawWeights, trainingLossLog: lossLog };
}

// -------------------------------------------------------------
// 2. DECISION TREE REGRESSOR (For Random Forest & XGBoost)
// -------------------------------------------------------------
export interface DecisionNode {
  isLeaf: boolean;
  featureIndex?: number;
  threshold?: number;
  value?: number;
  left?: DecisionNode;
  right?: DecisionNode;
}

export function buildDecisionTree(
  features: FeatureVector[],
  depth: number,
  maxDepth: number,
  minSamplesSplit = 2
): DecisionNode {
  const yVals = features.map(f => f.y);
  const meanY = yVals.reduce((a, b) => a + b, 0) / features.length;

  if (features.length < minSamplesSplit || depth >= maxDepth) {
    return { isLeaf: true, value: meanY };
  }

  // Find the split that minimizes sum of squared residuals (variance reduction)
  let bestScore = Infinity;
  let bestFeature = -1;
  let bestThreshold = 0;
  let bestLeft: FeatureVector[] = [];
  let bestRight: FeatureVector[] = [];

  const numFeatures = features[0].x.length;

  // We skip bias feature at index 0
  for (let f = 1; f < numFeatures; f++) {
    // Collect distinct candidate split points
    const values = Array.from(new Set(features.map(fv => fv.x[f]))).sort((a, b) => a - b);
    
    for (let i = 0; i < values.length - 1; i++) {
      const thresh = (values[i] + values[i+1]) / 2;
      const leftGroup = features.filter(fv => fv.x[f] <= thresh);
      const rightGroup = features.filter(fv => fv.x[f] > thresh);

      if (leftGroup.length === 0 || rightGroup.length === 0) continue;

      const leftY = leftGroup.map(fv => fv.y);
      const rightY = rightGroup.map(fv => fv.y);

      const leftMean = leftY.reduce((a, b) => a + b, 0) / leftY.length;
      const rightMean = rightY.reduce((a, b) => a + b, 0) / rightY.length;

      const varianceLeft = leftY.reduce((sum, val) => sum + Math.pow(val - leftMean, 2), 0);
      const varianceRight = rightY.reduce((sum, val) => sum + Math.pow(val - rightMean, 2), 0);
      const totalScore = varianceLeft + varianceRight;

      if (totalScore < bestScore) {
        bestScore = totalScore;
        bestFeature = f;
        bestThreshold = thresh;
        bestLeft = leftGroup;
        bestRight = rightGroup;
      }
    }
  }

  // If no split is productive, build leaf
  if (bestFeature === -1) {
    return { isLeaf: true, value: meanY };
  }

  return {
    isLeaf: false,
    featureIndex: bestFeature,
    threshold: bestThreshold,
    left: buildDecisionTree(bestLeft, depth + 1, maxDepth, minSamplesSplit),
    right: buildDecisionTree(bestRight, depth + 1, maxDepth, minSamplesSplit)
  };
}

export function predictTree(node: DecisionNode, x: number[]): number {
  if (node.isLeaf) return node.value || 0;
  const fIdx = node.featureIndex!;
  const val = x[fIdx];
  if (val <= node.threshold!) {
    return predictTree(node.left!, x);
  } else {
    return predictTree(node.right!, x);
  }
}

// -------------------------------------------------------------
// 3. RANDOM FOREST REGRESSOR (Bagged Trees)
// -------------------------------------------------------------
export interface RandomForestModel {
  trees: DecisionNode[];
}

export function fitRandomForest(
  features: FeatureVector[],
  nEstimators = 10,
  maxDepth = 5
): RandomForestModel {
  const trees: DecisionNode[] = [];

  for (let i = 0; i < nEstimators; i++) {
    // Generate bootstrapped dataset (random selection with replacement)
    const bootstrapped: FeatureVector[] = [];
    for (let j = 0; j < features.length; j++) {
      const randIdx = Math.floor(Math.random() * features.length);
      bootstrapped.push(features[randIdx]);
    }
    const tree = buildDecisionTree(bootstrapped, 0, maxDepth);
    trees.push(tree);
  }

  return { trees };
}

export function predictRandomForest(model: RandomForestModel, x: number[]): number {
  const preds = model.trees.map(tree => predictTree(tree, x));
  return preds.reduce((a, b) => a + b, 0) / preds.length;
}

// -------------------------------------------------------------
// 4. XGBOOST REGRESSOR (Gradient Boosted Trees)
// -------------------------------------------------------------
export interface XGBoostModel {
  trees: DecisionNode[];
  learningRate: number;
  initialPrediction: number;
}

export function fitXGBoost(
  features: FeatureVector[],
  nEstimators = 15,
  maxDepth = 3,
  lr = 0.1
): XGBoostModel {
  const trees: DecisionNode[] = [];
  const initialPrediction = features.reduce((sum, fv) => sum + fv.y, 0) / features.length;

  // Clone features to maintain residual updating
  const workingFeatures = features.map(fv => ({
    x: [...fv.x],
    y: fv.y, // This will store residuals
    month: fv.month
  }));

  // Initial residuals are raw values minus base mean
  workingFeatures.forEach(fv => {
    fv.y = fv.y - initialPrediction;
  });

  for (let i = 0; i < nEstimators; i++) {
    const tree = buildDecisionTree(workingFeatures, 0, maxDepth, 2);
    trees.push(tree);

    // Update residuals: target_residual = target_residual - lr * prediction_tree
    workingFeatures.forEach(fv => {
      const pred = predictTree(tree, fv.x);
      fv.y = fv.y - lr * pred;
    });
  }

  return { trees, learningRate: lr, initialPrediction };
}

export function predictXGBoost(model: XGBoostModel, x: number[]): number {
  let pred = model.initialPrediction;
  model.trees.forEach(tree => {
    pred += model.learningRate * predictTree(tree, x);
  });
  return pred;
}

// -------------------------------------------------------------
// STATISTICAL EVALUATORS
// -------------------------------------------------------------
export function calculateMetrics(actuals: number[], predicteds: number[]) {
  const N = actuals.length;
  if (N === 0) return { rmse: 0, mae: 0, r2: 0 };

  let sumSquaredErr = 0;
  let sumAbsErr = 0;
  const meanY = actuals.reduce((a, b) => a + b, 0) / N;
  let sumTSS = 0;

  for (let i = 0; i < N; i++) {
    const err = actuals[i] - predicteds[i];
    sumSquaredErr += err * err;
    sumAbsErr += Math.abs(err);
    sumTSS += Math.pow(actuals[i] - meanY, 2);
  }

  const rmse = Math.sqrt(sumSquaredErr / N);
  const mae = sumAbsErr / N;
  const r2 = sumTSS > 0 ? 1 - sumSquaredErr / sumTSS : 1;

  return {
    rmse: Math.round(rmse * 100) / 100,
    mae: Math.round(mae * 100) / 100,
    r2: Math.round(r2 * 100) / 100
  };
}

// -------------------------------------------------------------
// CORE ENTRY POINT: TRAIN & EVALUATE FORECAST FOR AN ITEM
// -------------------------------------------------------------
export function runForecastingForItem(
  item: InventoryItem,
  historicalData: HistoricalConsumption[],
  config: ForecastingModelConfig
): ForecastResult {
  const itemHistory = historicalData.filter(h => h.itemId === item.id);
  const prepared = prepareFeatures(itemHistory);

  // Train / Test Slicing
  const splitIdx = Math.floor(prepared.length * config.trainRatio);
  const trainSet = prepared.slice(0, splitIdx);
  const testSet = prepared.slice(splitIdx);

  let predictedTrain: number[] = [];
  let predictedTest: number[] = [];

  if (config.algorithm === 'linear_regression') {
    const { weights } = fitLinearRegression(trainSet, 600, 0.01);
    
    const predictLinear = (x: number[]) => {
      let val = weights[0];
      for (let f = 1; f < x.length; f++) {
        val += weights[f] * x[f];
      }
      return Math.max(0, val);
    };

    predictedTrain = trainSet.map(fv => predictLinear(fv.x));
    predictedTest = testSet.map(fv => predictLinear(fv.x));
  } else if (config.algorithm === 'random_forest') {
    const rf = fitRandomForest(trainSet, config.nEstimators || 8, config.maxDepth || 4);
    predictedTrain = trainSet.map(fv => predictRandomForest(rf, fv.x));
    predictedTest = testSet.map(fv => predictRandomForest(rf, fv.x));
  } else {
    const xg = fitXGBoost(trainSet, config.nEstimators || 12, config.maxDepth || 3, config.learningRate || 0.1);
    predictedTrain = trainSet.map(fv => predictXGBoost(xg, fv.x));
    predictedTest = testSet.map(fv => predictXGBoost(xg, fv.x));
  }

  // Evaluate test metrics
  const actualTestY = testSet.map(fv => fv.y);
  const metrics = calculateMetrics(actualTestY, predictedTest);

  // Extrapolate future demand for next 6 months (June 2026 to November 2026)
  const futureMonths = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
  const futurePredictions: { month: string; value: number; upperBond: number; lowerBond: number }[] = [];

  const lastObsIdx = prepared.length - 1;
  let runningLag = prepared[lastObsIdx].y;

  // Standard deviation based estimation of bounds
  const stdError = metrics.rmse || (item.currentStock * 0.1);

  // Growth estimates for production driving indicators
  const avgSchedules = itemHistory.reduce((s, h) => s + (h.productionSchedules || 0), 0) / itemHistory.length;

  futureMonths.forEach((m, idx) => {
    const monthNum = parseInt(m.split('-')[1]);
    const futureIdx = prepared.length + idx;

    // Extrapolate seasonality factor
    let seasonalIndex = 1.0;
    if (item.businessUnit === 'INFRA') {
      if (monthNum === 6 || monthNum === 7 || monthNum === 8 || monthNum === 9) {
        seasonalIndex = 0.45;
      } else {
        seasonalIndex = 1.25;
      }
    } else if (item.businessUnit === 'GAS') {
      if (monthNum === 11 || monthNum === 12 || monthNum === 1 || monthNum === 2) {
        seasonalIndex = 1.30;
      } else {
        seasonalIndex = 0.88;
      }
    } else {
      if (monthNum === 7 || monthNum === 8 || monthNum === 12) {
        seasonalIndex = 1.18;
      } else {
        seasonalIndex = 0.95;
      }
    }

    // Extrapolate correlated production schedule
    const futureSchedules = Math.round(avgSchedules * (1 + (idx * 0.015))); // minor scaling

    // Formulate feature vector
    const futureX = [
      1,
      futureIdx,
      seasonalIndex,
      futureSchedules,
      runningLag
    ];

    let predictionVal = 0;
    if (config.algorithm === 'linear_regression') {
      const { weights } = fitLinearRegression(trainSet, 600, 0.01);
      predictionVal = weights[0];
      for (let f = 1; f < futureX.length; f++) {
        predictionVal += weights[f] * futureX[f];
      }
    } else if (config.algorithm === 'random_forest') {
      const rf = fitRandomForest(trainSet, config.nEstimators || 8, config.maxDepth || 4);
      predictionVal = predictRandomForest(rf, futureX);
    } else {
      const xg = fitXGBoost(trainSet, config.nEstimators || 12, config.maxDepth || 3, config.learningRate || 0.1);
      predictionVal = predictXGBoost(xg, futureX);
    }

    predictionVal = Math.max(0, Math.round(predictionVal));

    const marginOfError = 1.96 * stdError * (1 + idx * 0.15); // widen intervals in future
    const upperBond = Math.max(0, Math.round(predictionVal + marginOfError));
    const lowerBond = Math.max(0, Math.round(predictionVal - marginOfError));

    futurePredictions.push({
      month: m,
      value: predictionVal,
      upperBond,
      lowerBond
    });

    // Feed prediction value back to running lag for next iteration
    runningLag = predictionVal;
  });

  // Calculate Shortage Risk Index
  // Compare estimated total demand over next 30 days vs current stock
  const estimated30dDemand = futurePredictions[0].value;
  const daysOfCoverageCovered = estimated30dDemand > 0 ? (item.currentStock / estimated30dDemand) * 30 : 999;
  
  let shortageRisk: 'High' | 'Medium' | 'Low' = 'Low';
  if (daysOfCoverageCovered < 15 || item.currentStock <= item.minStock) {
    shortageRisk = 'High';
  } else if (daysOfCoverageCovered < 30) {
    shortageRisk = 'Medium';
  }

  // Recommendations: We aim to purchase up to safeStockLevel
  const deficiti = item.safeStockLevel - item.currentStock;
  const recommendedReorderQty = deficiti > 0 ? Math.max(deficiti, Math.round(estimated30dDemand * 1.5)) : 0;

  // Lead times & preferred suppliers
  const preferredSupplierId = item.supplierId;
  const estimatedCost = recommendedReorderQty * item.unitPrice;

  // Timetable
  const reorderTimelineDays = Math.max(1, Math.round(daysOfCoverageCovered - 10)); // target ordering 10 days before zero

  return {
    itemId: item.id,
    itemName: item.name,
    businessUnit: item.businessUnit,
    historical: itemHistory.map(h => ({ month: h.month, value: h.quantityConsumed })),
    predicted: futurePredictions,
    metrics,
    shortageRisk,
    recommendedReorderQty,
    reorderTimelineDays: recommendedReorderQty > 0 ? reorderTimelineDays : 0,
    preferredSupplierId,
    estimatedCost
  };
}
