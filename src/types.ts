export interface Benefit {
  id: string;
  title: string;
  category: BenefitCategory;
  description: string;
  eligibility: string[];
  amount?: string;
  howToApply: string;
  documents: string[];
  sourceUrl?: string;
  legalReference?: string; // Постановление или закон
  validUntil?: string; // Срок действия
}

export type BenefitCategory = 
  | 'families' 
  | 'pensioners' 
  | 'disabled' 
  | 'veterans' 
  | 'students' 
  | 'housing' 
  | 'medical' 
  | 'labor'
  | 'other';

export interface SearchResult {
  benefits: Benefit[];
  summary: string;
}
