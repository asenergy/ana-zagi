import { resolveCoefficients } from './buildingTypes';

export type MaterialType = 'concrete' | 'sand' | 'gravel';

export type MaterialInputs = {
  length: number;
  width: number;
  height: number;
  wastagePercent: number;
  materialType?: MaterialType;
  mixRatio?: string;
  categoryId?: string;
  variantId?: string;
  specs?: Record<string, string | number>;
};

export type MaterialEstimate = {
  totalVolumeM3: number;
  concreteCubicM: number;
  cementBags: number;
  sandCubicM: number;
  gravelCubicM: number;
  sandTonnes: number;
  gravelTonnes: number;
  laborCostNaira: number;
  buildingPath?: string;
};

/** Simplified CMMP Phase 1 estimator (local, no API) */
export function estimateMaterials(inputs: MaterialInputs): MaterialEstimate {
  const {
    length,
    width,
    height,
    wastagePercent,
    materialType = 'concrete',
    mixRatio = '1:2:4',
    categoryId,
    variantId,
    specs = {},
  } = inputs;

  const coeffs =
    categoryId && variantId
      ? resolveCoefficients(categoryId, variantId, specs, materialType, mixRatio)
      : resolveCoefficients('other', 'custom', {}, materialType, mixRatio);

  const baseVolume = length * width * height * coeffs.volumeMultiplier;
  const totalVolumeM3 = baseVolume;
  const multiplier = 1 + wastagePercent / 100;
  const concreteCubicM = totalVolumeM3 * multiplier;
  const cementBags = Math.round(totalVolumeM3 * coeffs.cementBagsPerM3 * multiplier);
  const sandCubicM = concreteCubicM * 0.45;
  const gravelCubicM = concreteCubicM * 0.55;
  const sandTonnes = totalVolumeM3 * coeffs.sandTonnesPerM3 * multiplier;
  const gravelTonnes = totalVolumeM3 * coeffs.gravelTonnesPerM3 * multiplier;
  const laborCostNaira = Math.round(totalVolumeM3 * coeffs.laborNairaPerM3 * multiplier);

  return {
    totalVolumeM3,
    concreteCubicM,
    cementBags,
    sandCubicM,
    gravelCubicM,
    sandTonnes,
    gravelTonnes,
    laborCostNaira,
  };
}

export function formatNaira(amount: number): string {
  return `₦ ${amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
