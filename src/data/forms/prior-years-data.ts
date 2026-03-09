// Prior Years Household Data
// Historical data for Garcia household recertifications

import { HouseholdData } from './form-types';

export interface PriorRecertificationData {
  id: string;
  year: number;
  effectiveDate: string;
  type: 'Annual Recertification' | 'Initial Certification' | 'Interim Recertification';
  status: 'Approved' | 'Pending' | 'Rejected';
  householdData: HouseholdData;
  signatureDate: string;
  signedBy: string[];
}

// 2024 Annual Recertification
export const priorYear2024: PriorRecertificationData = {
  id: 'recert-2024',
  year: 2024,
  effectiveDate: 'Mar 1, 2024',
  type: 'Annual Recertification',
  status: 'Approved',
  signatureDate: 'Feb 15, 2024',
  signedBy: ['Riccardo Garcia', 'Maria Garcia'],
  householdData: {
    certificationId: '489-2024',
    propertyName: 'Riverside Commons',
    unitNumber: '215',
    address: '1500 Riverside Drive',
    city: 'Philadelphia',
    state: 'PA',
    zip: '19103',
    program: 'Section 8 PBRA',
    amiLevel: '60%',
    certificationType: 'Annual Recertification',
    effectiveDate: 'Mar 01, 2024',
    tenantRent: 850.00,
    utilityAllowance: 155.00,
    totalTenantPayment: 1005.00,
    members: [
      {
        id: '1',
        name: 'Riccardo Garcia',
        role: 'Head',
        dateOfBirth: '01/15/1990',
        ssnLast4: '1234',
      },
      {
        id: '2',
        name: 'Maria Garcia',
        role: 'Co-Head',
        dateOfBirth: '05/22/1992',
        ssnLast4: '5678',
        relationship: 'Spouse',
      },
    ],
    incomeSources: [
      {
        id: 'inc-1',
        memberId: '1',
        memberName: 'Riccardo Garcia',
        type: 'employment',
        source: 'City of Philadelphia',
        monthlyAmount: 3333.33,
        annualAmount: 40000,
        employer: 'City of Philadelphia',
        position: 'Administrative Assistant',
        payFrequency: 'bi-weekly',
      },
      {
        id: 'inc-2',
        memberId: '1',
        memberName: 'Riccardo Garcia',
        type: 'social-security',
        source: 'Social Security Administration',
        monthlyAmount: 1200,
        annualAmount: 14400,
      },
      {
        id: 'inc-3',
        memberId: '2',
        memberName: 'Maria Garcia',
        type: 'cash-gifts',
        source: 'Rosa Martinez (mother)',
        monthlyAmount: 206.25,
        annualAmount: 2475,
        giftGiver: 'Rosa Martinez',
        giftGiverRelationship: 'Mother',
      },
    ],
    assets: [
      {
        id: 'asset-1',
        memberId: '1',
        memberName: 'Riccardo Garcia',
        type: 'savings',
        institution: 'First National Bank',
        currentValue: 3200,
        annualIncome: 16,
      },
    ],
    totalAnnualIncome: 56875,
    totalAssetValue: 3200,
  },
};

// 2023 Annual Recertification
export const priorYear2023: PriorRecertificationData = {
  id: 'recert-2023',
  year: 2023,
  effectiveDate: 'Mar 1, 2023',
  type: 'Annual Recertification',
  status: 'Approved',
  signatureDate: 'Feb 18, 2023',
  signedBy: ['Riccardo Garcia', 'Maria Garcia'],
  householdData: {
    certificationId: '489-2023',
    propertyName: 'Riverside Commons',
    unitNumber: '215',
    address: '1500 Riverside Drive',
    city: 'Philadelphia',
    state: 'PA',
    zip: '19103',
    program: 'Section 8 PBRA',
    amiLevel: '60%',
    certificationType: 'Annual Recertification',
    effectiveDate: 'Mar 01, 2023',
    tenantRent: 825.00,
    utilityAllowance: 148.00,
    totalTenantPayment: 973.00,
    members: [
      {
        id: '1',
        name: 'Riccardo Garcia',
        role: 'Head',
        dateOfBirth: '01/15/1990',
        ssnLast4: '1234',
      },
      {
        id: '2',
        name: 'Maria Garcia',
        role: 'Co-Head',
        dateOfBirth: '05/22/1992',
        ssnLast4: '5678',
        relationship: 'Spouse',
      },
    ],
    incomeSources: [
      {
        id: 'inc-1',
        memberId: '1',
        memberName: 'Riccardo Garcia',
        type: 'employment',
        source: 'City of Philadelphia',
        monthlyAmount: 3166.67,
        annualAmount: 38000,
        employer: 'City of Philadelphia',
        position: 'Administrative Assistant',
        payFrequency: 'bi-weekly',
      },
      {
        id: 'inc-2',
        memberId: '1',
        memberName: 'Riccardo Garcia',
        type: 'social-security',
        source: 'Social Security Administration',
        monthlyAmount: 1000,
        annualAmount: 12000,
      },
      {
        id: 'inc-3',
        memberId: '2',
        memberName: 'Maria Garcia',
        type: 'cash-gifts',
        source: 'Rosa Martinez (mother)',
        monthlyAmount: 208.33,
        annualAmount: 2500,
        giftGiver: 'Rosa Martinez',
        giftGiverRelationship: 'Mother',
      },
    ],
    assets: [],
    totalAnnualIncome: 52500,
    totalAssetValue: 0,
  },
};

// 2022 Initial Certification
export const priorYear2022: PriorRecertificationData = {
  id: 'initial-2022',
  year: 2022,
  effectiveDate: 'Mar 15, 2022',
  type: 'Initial Certification',
  status: 'Approved',
  signatureDate: 'Mar 10, 2022',
  signedBy: ['Riccardo Garcia', 'Maria Garcia'],
  householdData: {
    certificationId: '489-2022',
    propertyName: 'Riverside Commons',
    unitNumber: '215',
    address: '1500 Riverside Drive',
    city: 'Philadelphia',
    state: 'PA',
    zip: '19103',
    program: 'Section 8 PBRA',
    amiLevel: '60%',
    certificationType: 'Initial Certification',
    effectiveDate: 'Mar 15, 2022',
    tenantRent: 800.00,
    utilityAllowance: 142.00,
    totalTenantPayment: 942.00,
    members: [
      {
        id: '1',
        name: 'Riccardo Garcia',
        role: 'Head',
        dateOfBirth: '01/15/1990',
        ssnLast4: '1234',
      },
      {
        id: '2',
        name: 'Maria Garcia',
        role: 'Co-Head',
        dateOfBirth: '05/22/1992',
        ssnLast4: '5678',
        relationship: 'Spouse',
      },
    ],
    incomeSources: [
      {
        id: 'inc-1',
        memberId: '1',
        memberName: 'Riccardo Garcia',
        type: 'employment',
        source: 'City of Philadelphia',
        monthlyAmount: 2916.67,
        annualAmount: 35000,
        employer: 'City of Philadelphia',
        position: 'Administrative Clerk',
        payFrequency: 'bi-weekly',
      },
      {
        id: 'inc-2',
        memberId: '1',
        memberName: 'Riccardo Garcia',
        type: 'social-security',
        source: 'Social Security Administration',
        monthlyAmount: 875,
        annualAmount: 10500,
      },
      {
        id: 'inc-3',
        memberId: '2',
        memberName: 'Maria Garcia',
        type: 'cash-gifts',
        source: 'Rosa Martinez (mother)',
        monthlyAmount: 208.33,
        annualAmount: 2500,
        giftGiver: 'Rosa Martinez',
        giftGiverRelationship: 'Mother',
      },
    ],
    assets: [],
    totalAnnualIncome: 48000,
    totalAssetValue: 0,
  },
};

// Export all prior years
export const allPriorRecertifications: PriorRecertificationData[] = [
  priorYear2024,
  priorYear2023,
  priorYear2022,
];

// Helper function to get prior recertification by ID
export function getPriorRecertificationById(id: string): PriorRecertificationData | undefined {
  return allPriorRecertifications.find(r => r.id === id);
}

// Helper function to get prior recertification by year
export function getPriorRecertificationByYear(year: number): PriorRecertificationData | undefined {
  return allPriorRecertifications.find(r => r.year === year);
}
