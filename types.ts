



export interface ReportSectionContent {
    content: string;
    sources: string[];
}

export interface ExecutiveSummary {
    overview: string;
    keyFindings: string[];
    dataCompletenessScore: number;
}

export interface InformationGap {
    id: string;
    document: string;
    responsibleBody: string;
    topic: string;
}

export interface PreliminarySupplier {
    name: string;
    website?: string;
    capability?: string;
    certs?: string;
    sme?: boolean;
    score?: number;
    
    // New detailed fields
    chamberAffiliation?: string;
    cyberReadyStatus?: 'Ready' | 'Missing' | 'Pending'; // From detailed analysis
    financialViability?: 'Verified' | 'Pending Docs' | 'Missing';
    preliminaryScore?: number;
    status?: 'Pending Vetting' | 'Waiting Upload' | 'Verified' | 'Unresponsive' | 'Rejected' | 'AI Inquiry';
}

export interface RegionalReport {
    version: string;
    executiveSummary: ExecutiveSummary;
    offsetCompliance: ReportSectionContent;
    geopoliticalEconomic: ReportSectionContent;
    governmentIncentives: ReportSectionContent;
    industrialStrength: ReportSectionContent;
    laborTalent: ReportSectionContent;
    cybersecurityReadiness: ReportSectionContent;
    sustainabilitySignals: ReportSectionContent;
    chamberEcosystem: ReportSectionContent;
    preliminarySupplierPool: {
        summary: string;
        suppliers: PreliminarySupplier[];
    };
    informationGaps: {
        pendingUploads: InformationGap[];
    };
    recommendations: ReportSectionContent;
}


export interface PromptRequest {
    id: string;
    topic: string;
    text: string;
    status: 'Pending' | 'In Progress' | 'Uploaded'; // 'Uploaded' means complete
    origin: 'AI' | 'User';
    response?: string;
}

export enum WorkflowStep {
  IDLE,
  FORM_INPUT,
  REGIONAL_INTELLIGENCE,
  PROJECT_DETAILS_INPUT,
  PROJECT_STRATEGY,
  CONFIGURATION, 
  SHORTLISTING_AGENT,
  COMPLETE,
}

export interface SupplierDocument {
    name: string;
    status: 'Missing' | 'Pending' | 'Uploaded';
}

export type CyberReadyStatus = 'Ready' | 'Missing' | 'Pending';
export type FinancialViabilityStatus = 'Verified' | 'Pending Docs' | 'Missing';
export type SupplierStatus = 'Pending Vetting' | 'Waiting Upload' | 'Verified' | 'Unresponsive' | 'Rejected' | 'AI Inquiry';

export interface Supplier {
  id: string;
  name: string;
  website?: string;
  capability: string;
  sme: boolean;
  score: number; // Final calculated score
  country: string;
  documents: SupplierDocument[];

  // New detailed fields for strategy doc
  chamberAffiliation: string;
  cyberReadyStatus: CyberReadyStatus;
  financialViability: FinancialViabilityStatus;
  preliminaryScore: number;
  status: SupplierStatus;

  // New fields for categorization
  commodityId?: string;
  commodityName?: string;

  // New fields for dynamic criteria
  exportHistory: 'Verified' | 'Not Verified' | 'Pending';
  customVerifications: Record<string, 'Verified' | 'Not Verified' | 'Pending'>;
}

export interface AiMessage {
    id: number;
    actor: 'AI' | 'System' | 'User';
    text: string;
    status?: 'pending' | 'complete' | 'error';
    timestamp: string;
    requestId?: string;
}

export interface ScoringWeight {
    id: string; // was a union type, now a string for custom items
    label: string;
    value: number;
    definition?: string; // New field for AI-generated definitions
}

export interface DetailedCommodity {
    id: string;
    name: string;
    details: string;
}

export interface RegionalHotspot {
    regionName: string;
    latitude: number;
    longitude: number;
    strengthSummary: string;
    keyCompanies: string[];
}

export interface RegionalUnderstanding {
    mapSummary: string;
    hotspots: RegionalHotspot[];
}

export interface Project {
    id: string;
    createdAt: Date;
    projectName: string;
    stage: WorkflowStep;
    commodity: string;
    region: string;
    criteria: string;
    error: string;
    isLoading: boolean;
    regionalReport: RegionalReport | null;
    promptRequests: PromptRequest[];
    suppliers: Supplier[];
    detailedCommodities: DetailedCommodity[];
    messages: AiMessage[];
    scoringWeights: ScoringWeight[];
    activeVerificationTask: {
        supplierId: string;
        supplierName: string;
        criterionId: string;
        criterionLabel: string;
    } | null;
    highestStageReached: WorkflowStep;
    regionalIntelligenceSkipped?: boolean;
    regionalUnderstanding: RegionalUnderstanding | null;
    regionalUnderstandingLoading: boolean;
}