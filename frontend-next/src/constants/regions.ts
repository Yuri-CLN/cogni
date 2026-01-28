export type RegionCode = 'EU-FRANKFURT' | 'US-DALLAS' | 'JP-TOKYO' | 'EAST-US2'

export interface RegionInfo {
  flag: string
  label: string
  city: string
  country: string
  compliance: string
  shortCode: string
}

export const regionInfo: Record<RegionCode, RegionInfo> = {
  'EU-FRANKFURT': {
    flag: '🇪🇺',
    label: 'European Union',
    city: 'Frankfurt',
    country: 'Germany',
    compliance: 'GDPR',
    shortCode: 'EU',
  },
  'US-DALLAS': {
    flag: '🇺🇸',
    label: 'United States',
    city: 'Dallas',
    country: 'USA',
    compliance: 'HIPAA',
    shortCode: 'US',
  },
  'EAST-US2': {
    flag: '🇺🇸',
    label: 'United States',
    city: 'Ohio',
    country: 'USA',
    compliance: 'HIPAA',
    shortCode: 'US',
  },
  'JP-TOKYO': {
    flag: '🇯🇵',
    label: 'Japan',
    city: 'Tokyo',
    country: 'Japan',
    compliance: 'APPI',
    shortCode: 'JP',
  },
}

export const DEFAULT_REGION: RegionCode = 'EAST-US2'
