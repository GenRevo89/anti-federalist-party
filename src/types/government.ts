export type AuditStatus = 
  | 'CLEAN' 
  | 'QUALIFIED' 
  | 'ADVERSE' 
  | 'FAILED_DISCLAIMER' 
  | 'UNAUDITED';

export interface AgencySnapshot {
  budgetEnacted: number; // Discretionary budget allocation
  budgetOutlay: number;  // Actual spent/liquid funds
  civilianCount: number; // Personnel count (direct civilian civil service)
  auditStatus: AuditStatus;
}

export interface GovernmentAgency {
  id: string;
  name: string;
  abbreviation?: string;
  parentAgencyId: string | null;
  establishedYear: number;
  dissolvedYear: number | null; // null if active today
  description: string;
  websiteUrl?: string;
  
  // Historical Snapshots indexed by Year
  snapshots: {
    [year: number]: AgencySnapshot;
  };
  
  // Custom historical contextual footnotes
  creationContext?: string;
  
  // Hierarchical node mapping used at client-side runtime
  children?: GovernmentAgency[];
}
