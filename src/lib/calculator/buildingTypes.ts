import type { MaterialType } from './materialEstimator';

export type BuildingSpecField =
  | {
      kind: 'choice';
      key: string;
      label: string;
      options: { id: string; label: string }[];
    }
  | {
      kind: 'number';
      key: string;
      label: string;
      unit?: string;
      default?: number;
    };

export type EstimatorCoefficients = {
  cementBagsPerM3: number;
  sandTonnesPerM3: number;
  gravelTonnesPerM3: number;
  laborNairaPerM3: number;
  defaultWastagePercent: number;
  defaultMixRatio: string;
  volumeMultiplier: number;
};

export type BuildingVariant = {
  id: string;
  label: string;
  specs: BuildingSpecField[];
  dimensionLabels?: { length: string; width: string; height: string };
  defaultDimensions?: { length: number; width: number; height: number };
  estimatorOverrides?: Partial<EstimatorCoefficients>;
};

export type BuildingCategory = {
  id: string;
  label: string;
  icon: keyof typeof import('@expo/vector-icons').MaterialIcons.glyphMap;
  variants: BuildingVariant[];
};

const BASE_COEFFICIENTS: EstimatorCoefficients = {
  cementBagsPerM3: 7.2,
  sandTonnesPerM3: 0.5,
  gravelTonnesPerM3: 1,
  laborNairaPerM3: 30_000,
  defaultWastagePercent: 5,
  defaultMixRatio: '1:2:4',
  volumeMultiplier: 1,
};

export const BUILDING_CATEGORIES: BuildingCategory[] = [
  {
    id: 'residential',
    label: 'Residential',
    icon: 'home',
    variants: [
      {
        id: 'bungalow',
        label: 'Bungalow',
        dimensionLabels: { length: 'Plot length (m)', width: 'Plot width (m)', height: 'Foundation depth (m)' },
        defaultDimensions: { length: 15, width: 12, height: 0.15 },
        specs: [
          {
            kind: 'choice',
            key: 'rooms',
            label: 'Bedrooms',
            options: [
              { id: '3', label: '3-room' },
              { id: '4', label: '4-room' },
              { id: '5', label: '5-room' },
              { id: '6', label: '6-room' },
            ],
          },
          {
            kind: 'choice',
            key: 'storeys',
            label: 'Storeys',
            options: [
              { id: 'single', label: 'Single storey' },
              { id: 'double', label: 'Double storey' },
            ],
          },
        ],
        estimatorOverrides: { laborNairaPerM3: 28_000, defaultWastagePercent: 5 },
      },
      {
        id: 'duplex',
        label: 'Duplex',
        defaultDimensions: { length: 18, width: 14, height: 0.18 },
        specs: [
          {
            kind: 'choice',
            key: 'units',
            label: 'Units',
            options: [
              { id: 'semi', label: 'Semi-detached' },
              { id: 'full', label: 'Fully detached' },
            ],
          },
          {
            kind: 'choice',
            key: 'finish',
            label: 'Finish level',
            options: [
              { id: 'standard', label: 'Standard' },
              { id: 'premium', label: 'Premium' },
            ],
          },
        ],
        estimatorOverrides: { laborNairaPerM3: 35_000, cementBagsPerM3: 7.8 },
      },
      {
        id: 'terrace',
        label: 'Terrace',
        defaultDimensions: { length: 8, width: 6, height: 0.12 },
        specs: [
          {
            kind: 'choice',
            key: 'units',
            label: 'Units in block',
            options: [
              { id: '4', label: '4 units' },
              { id: '6', label: '6 units' },
              { id: '8', label: '8 units' },
            ],
          },
        ],
        estimatorOverrides: { volumeMultiplier: 1.15 },
      },
      {
        id: 'apartment-block',
        label: 'Apartment block',
        defaultDimensions: { length: 25, width: 18, height: 0.2 },
        specs: [
          {
            kind: 'choice',
            key: 'floors',
            label: 'Floors',
            options: [
              { id: '4', label: '4 floors' },
              { id: '8', label: '8 floors' },
              { id: '12', label: '12+ floors' },
            ],
          },
        ],
        estimatorOverrides: { laborNairaPerM3: 42_000, cementBagsPerM3: 8.2 },
      },
    ],
  },
  {
    id: 'commercial',
    label: 'Commercial',
    icon: 'store',
    variants: [
      {
        id: 'plaza',
        label: 'Plaza / Mall',
        defaultDimensions: { length: 40, width: 30, height: 0.25 },
        specs: [
          {
            kind: 'choice',
            key: 'floors',
            label: 'Floors',
            options: [
              { id: '2', label: '2 floors' },
              { id: '3', label: '3 floors' },
              { id: '5', label: '5+ floors' },
            ],
          },
        ],
        estimatorOverrides: { laborNairaPerM3: 45_000 },
      },
      {
        id: 'office-tower',
        label: 'Office tower',
        defaultDimensions: { length: 35, width: 35, height: 0.3 },
        specs: [
          {
            kind: 'choice',
            key: 'grade',
            label: 'Building grade',
            options: [
              { id: 'a', label: 'Grade A' },
              { id: 'b', label: 'Grade B' },
            ],
          },
        ],
        estimatorOverrides: { cementBagsPerM3: 8.5, laborNairaPerM3: 50_000 },
      },
      {
        id: 'warehouse',
        label: 'Warehouse',
        defaultDimensions: { length: 60, width: 40, height: 0.12 },
        specs: [
          {
            kind: 'choice',
            key: 'roof',
            label: 'Roof type',
            options: [
              { id: 'steel', label: 'Steel portal' },
              { id: 'concrete', label: 'Concrete slab' },
            ],
          },
        ],
        estimatorOverrides: { laborNairaPerM3: 22_000, defaultWastagePercent: 3 },
      },
    ],
  },
  {
    id: 'industrial',
    label: 'Industrial',
    icon: 'factory',
    variants: [
      {
        id: 'factory',
        label: 'Factory',
        defaultDimensions: { length: 80, width: 50, height: 0.2 },
        specs: [
          {
            kind: 'choice',
            key: 'load',
            label: 'Floor load',
            options: [
              { id: 'light', label: 'Light industrial' },
              { id: 'heavy', label: 'Heavy industrial' },
            ],
          },
        ],
        estimatorOverrides: { cementBagsPerM3: 9, laborNairaPerM3: 38_000 },
      },
      {
        id: 'processing-plant',
        label: 'Processing plant',
        defaultDimensions: { length: 100, width: 60, height: 0.25 },
        estimatorOverrides: { volumeMultiplier: 1.2, laborNairaPerM3: 48_000 },
        specs: [
          {
            kind: 'choice',
            key: 'hazard',
            label: 'Hazard class',
            options: [
              { id: 'low', label: 'Low' },
              { id: 'high', label: 'High (reinforced)' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'institutional',
    label: 'Institutional',
    icon: 'school',
    variants: [
      {
        id: 'school',
        label: 'School',
        defaultDimensions: { length: 50, width: 35, height: 0.18 },
        specs: [
          {
            kind: 'choice',
            key: 'students',
            label: 'Capacity',
            options: [
              { id: '200', label: 'Up to 200' },
              { id: '500', label: '200–500' },
              { id: '1000', label: '500+' },
            ],
          },
        ],
        estimatorOverrides: { laborNairaPerM3: 36_000 },
      },
      {
        id: 'hospital',
        label: 'Hospital',
        defaultDimensions: { length: 70, width: 45, height: 0.22 },
        specs: [
          {
            kind: 'choice',
            key: 'beds',
            label: 'Bed capacity',
            options: [
              { id: '50', label: 'Up to 50 beds' },
              { id: '150', label: '50–150 beds' },
              { id: '300', label: '150+ beds' },
            ],
          },
          {
            kind: 'choice',
            key: 'floors',
            label: 'Floors',
            options: [
              { id: '3', label: '3 floors' },
              { id: '6', label: '6+ floors' },
            ],
          },
        ],
        estimatorOverrides: { cementBagsPerM3: 8.8, laborNairaPerM3: 55_000 },
      },
    ],
  },
  {
    id: 'hospitality',
    label: 'Hospitality',
    icon: 'hotel',
    variants: [
      {
        id: 'hotel',
        label: 'Hotel',
        defaultDimensions: { length: 45, width: 28, height: 0.2 },
        specs: [
          {
            kind: 'choice',
            key: 'stars',
            label: 'Star rating',
            options: [
              { id: '3', label: '3-star' },
              { id: '4', label: '4-star' },
              { id: '5', label: '5-star' },
            ],
          },
        ],
        estimatorOverrides: { laborNairaPerM3: 48_000 },
      },
      {
        id: 'resort',
        label: 'Resort',
        defaultDimensions: { length: 90, width: 70, height: 0.15 },
        estimatorOverrides: { volumeMultiplier: 1.1 },
        specs: [
          {
            kind: 'choice',
            key: 'villas',
            label: 'Villa count',
            options: [
              { id: '10', label: 'Up to 10' },
              { id: '30', label: '10–30' },
              { id: '50', label: '30+' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'religious',
    label: 'Religious',
    icon: 'church',
    variants: [
      {
        id: 'mosque',
        label: 'Mosque',
        defaultDimensions: { length: 35, width: 35, height: 0.15 },
        specs: [
          {
            kind: 'choice',
            key: 'capacity',
            label: 'Worship capacity',
            options: [
              { id: '500', label: 'Up to 500' },
              { id: '2000', label: '500–2000' },
              { id: '5000', label: '2000+' },
            ],
          },
        ],
      },
      {
        id: 'church',
        label: 'Church',
        defaultDimensions: { length: 40, width: 25, height: 0.15 },
        specs: [
          {
            kind: 'choice',
            key: 'capacity',
            label: 'Seating capacity',
            options: [
              { id: '300', label: 'Up to 300' },
              { id: '1000', label: '300–1000' },
              { id: '3000', label: '1000+' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    icon: 'alt-route',
    variants: [
      {
        id: 'bridge',
        label: 'Bridge',
        dimensionLabels: { length: 'Span length (m)', width: 'Deck width (m)', height: 'Deck thickness (m)' },
        defaultDimensions: { length: 40, width: 12, height: 0.35 },
        specs: [
          {
            kind: 'choice',
            key: 'type',
            label: 'Bridge type',
            options: [
              { id: 'beam', label: 'Beam' },
              { id: 'suspension', label: 'Suspension' },
            ],
          },
        ],
        estimatorOverrides: { cementBagsPerM3: 10, laborNairaPerM3: 60_000 },
      },
      {
        id: 'road',
        label: 'Road',
        dimensionLabels: { length: 'Road length (km)', width: 'Lane width (m)', height: 'Pavement depth (m)' },
        defaultDimensions: { length: 1, width: 7, height: 0.15 },
        specs: [
          {
            kind: 'choice',
            key: 'lanes',
            label: 'Lanes',
            options: [
              { id: '2', label: '2-lane' },
              { id: '4', label: '4-lane' },
              { id: '6', label: '6-lane' },
            ],
          },
        ],
        estimatorOverrides: { laborNairaPerM3: 25_000 },
      },
    ],
  },
  {
    id: 'sports',
    label: 'Sports',
    icon: 'stadium',
    variants: [
      {
        id: 'stadium',
        label: 'Stadium',
        dimensionLabels: { length: 'Pitch length (m)', width: 'Pitch width (m)', height: 'Foundation depth (m)' },
        defaultDimensions: { length: 105, width: 68, height: 0.2 },
        specs: [
          {
            kind: 'choice',
            key: 'capacity',
            label: 'Seating capacity',
            options: [
              { id: '10k', label: 'Up to 10,000' },
              { id: '30k', label: '10,000–30,000' },
              { id: '60k', label: '30,000+' },
            ],
          },
          {
            kind: 'choice',
            key: 'roof',
            label: 'Roof',
            options: [
              { id: 'open', label: 'Open' },
              { id: 'covered', label: 'Partially covered' },
              { id: 'dome', label: 'Full dome' },
            ],
          },
          {
            kind: 'choice',
            key: 'turf',
            label: 'Turf',
            options: [
              { id: 'natural', label: 'Natural grass' },
              { id: 'hybrid', label: 'Hybrid' },
              { id: 'artificial', label: 'Artificial' },
            ],
          },
        ],
        estimatorOverrides: { volumeMultiplier: 1.35, laborNairaPerM3: 52_000 },
      },
      {
        id: 'arena',
        label: 'Indoor arena',
        defaultDimensions: { length: 60, width: 40, height: 0.25 },
        specs: [
          {
            kind: 'choice',
            key: 'capacity',
            label: 'Capacity',
            options: [
              { id: '5k', label: 'Up to 5,000' },
              { id: '15k', label: '5,000–15,000' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'mixed-use',
    label: 'Mixed-use',
    icon: 'apartment',
    variants: [
      {
        id: 'mixed-tower',
        label: 'Mixed-use tower',
        defaultDimensions: { length: 30, width: 30, height: 0.28 },
        specs: [
          {
            kind: 'choice',
            key: 'split',
            label: 'Use split',
            options: [
              { id: 'retail-res', label: 'Retail + residential' },
              { id: 'office-res', label: 'Office + residential' },
            ],
          },
        ],
        estimatorOverrides: { laborNairaPerM3: 46_000 },
      },
    ],
  },
  {
    id: 'agricultural',
    label: 'Agricultural',
    icon: 'agriculture',
    variants: [
      {
        id: 'barn',
        label: 'Barn / Storage',
        defaultDimensions: { length: 30, width: 20, height: 0.1 },
        estimatorOverrides: { laborNairaPerM3: 18_000 },
        specs: [
          {
            kind: 'choice',
            key: 'storage',
            label: 'Storage type',
            options: [
              { id: 'grain', label: 'Grain' },
              { id: 'equipment', label: 'Equipment' },
            ],
          },
        ],
      },
      {
        id: 'greenhouse',
        label: 'Greenhouse',
        defaultDimensions: { length: 50, width: 12, height: 0.05 },
        estimatorOverrides: { cementBagsPerM3: 4, laborNairaPerM3: 15_000 },
        specs: [
          {
            kind: 'choice',
            key: 'cover',
            label: 'Covering',
            options: [
              { id: 'poly', label: 'Polycarbonate' },
              { id: 'glass', label: 'Glass' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'renovation',
    label: 'Renovation',
    icon: 'handyman',
    variants: [
      {
        id: 'retrofit',
        label: 'Retrofit',
        defaultDimensions: { length: 20, width: 15, height: 0.1 },
        specs: [
          {
            kind: 'choice',
            key: 'scope',
            label: 'Scope',
            options: [
              { id: 'cosmetic', label: 'Cosmetic' },
              { id: 'structural', label: 'Structural' },
            ],
          },
        ],
        estimatorOverrides: { defaultWastagePercent: 8, laborNairaPerM3: 32_000 },
      },
    ],
  },
  {
    id: 'other',
    label: 'Other',
    icon: 'architecture',
    variants: [
      {
        id: 'custom',
        label: 'Custom structure',
        defaultDimensions: { length: 12.5, width: 8, height: 0.15 },
        specs: [
          {
            kind: 'number',
            key: 'complexity',
            label: 'Complexity factor',
            unit: '×',
            default: 1,
          },
        ],
      },
    ],
  },
];

export function getCategoryById(id: string): BuildingCategory | undefined {
  return BUILDING_CATEGORIES.find((c) => c.id === id);
}

export function getVariant(categoryId: string, variantId: string): BuildingVariant | undefined {
  return getCategoryById(categoryId)?.variants.find((v) => v.id === variantId);
}

export function getBuildingPathLabel(categoryId: string, variantId: string, specs: Record<string, string | number>): string {
  const cat = getCategoryById(categoryId);
  const variant = getVariant(categoryId, variantId);
  if (!cat || !variant) return '';
  const specParts = variant.specs
    .filter((f) => f.kind === 'choice')
    .map((f) => {
      const val = specs[f.key];
      const opt = f.options.find((o) => o.id === String(val));
      return opt?.label;
    })
    .filter(Boolean);
  return [variant.label, ...specParts].join(' · ');
}

export function resolveCoefficients(
  categoryId: string,
  variantId: string,
  specs: Record<string, string | number>,
  materialType?: MaterialType,
  mixRatio?: string,
): EstimatorCoefficients {
  const variant = getVariant(categoryId, variantId);
  const coeffs: EstimatorCoefficients = {
    ...BASE_COEFFICIENTS,
    ...variant?.estimatorOverrides,
  };

  let scale = 1;
  if (specs.rooms) scale *= 0.85 + Number(specs.rooms) * 0.05;
  if (specs.storeys === 'double') scale *= 1.45;
  if (specs.floors) scale *= 0.9 + Number(specs.floors) * 0.08;
  if (specs.capacity === '60k' || specs.capacity === '5000') scale *= 1.5;
  if (specs.roof === 'dome') scale *= 1.25;
  if (specs.load === 'heavy') scale *= 1.2;
  if (specs.complexity) scale *= Number(specs.complexity) || 1;
  if (specs.lanes) scale *= Number(specs.lanes) * 0.4;
  if (categoryId === 'infrastructure' && variantId === 'road') {
    coeffs.volumeMultiplier *= (specs.length as number) || 1;
  }

  coeffs.volumeMultiplier *= scale;

  if (materialType === 'sand') {
    coeffs.cementBagsPerM3 *= 0.3;
    coeffs.gravelTonnesPerM3 *= 0.2;
  } else if (materialType === 'gravel') {
    coeffs.cementBagsPerM3 *= 0.3;
    coeffs.sandTonnesPerM3 *= 0.2;
  }

  if (mixRatio === '1:3:6') coeffs.cementBagsPerM3 *= 0.85;
  if (mixRatio === '1:1.5:3') coeffs.cementBagsPerM3 *= 1.15;

  return coeffs;
}

export function getBuildingTypeLabel(buildingTypeId: string): string {
  const [catId, variantId] = buildingTypeId.split(':');
  const cat = getCategoryById(catId ?? '');
  const variant = getVariant(catId ?? '', variantId ?? '');
  if (cat && variant) return `${cat.label} · ${variant.label}`;
  return buildingTypeId;
}

export function getDefaultSpecValues(variant: BuildingVariant): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const field of variant.specs) {
    if (field.kind === 'choice' && field.options[0]) {
      out[field.key] = field.options[0].id;
    } else if (field.kind === 'number') {
      out[field.key] = field.default ?? 1;
    }
  }
  return out;
}
