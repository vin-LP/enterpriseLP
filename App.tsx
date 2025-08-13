




import React, { useState, useEffect } from 'react';
import { Homepage } from './components/HeroSection';
import { SupplierFinderWorkflow } from './components/SupplierFinderWorkflow';
import { RegionalReport, WorkflowStep, Supplier, AiMessage, ScoringWeight, PromptRequest, ReportSectionContent, Project, PreliminarySupplier, DetailedCommodity, RegionalUnderstanding } from './types';
import { GoogleGenAI, Chat } from "@google/genai";

type View = 'homepage' | 'supplier_finder';

const INITIAL_WEIGHTS: ScoringWeight[] = [
    { id: 'certification', label: '✅ Certification', value: 30 },
    { id: 'cyber', label: '🛡️ Cyber Readiness', value: 20 },
    { id: 'financial', label: '💸 Financial Strength', value: 15 },
    { id: 'export', label: '📈 Export History', value: 15 },
    { id: 'sme', label: '👤 SME Status', value: 10 },
    { id: 'chamber', label: '🤝 Chamber Endorsement', value: 10 },
];

// Maps the user-facing topic title to the data key in the RegionalReport object
const REPORT_SECTION_TOPIC_MAP: Record<string, keyof Omit<RegionalReport, 'version' | 'executiveSummary' | 'preliminarySupplierPool' | 'informationGaps' | 'recommendations'>> = {
    "Offset & Compliance": "offsetCompliance",
    "Geopolitical & Economic": "geopoliticalEconomic",
    "Government Incentives": "governmentIncentives",
    "Industrial Strength": "industrialStrength",
    "Labor & Talent": "laborTalent",
    "Cybersecurity Readiness": "cybersecurityReadiness",
    "Sustainability & ESG": "sustainabilitySignals",
    "Chamber & Ecosystem": "chamberEcosystem",
};

const getCriterionValue = (supplier: Supplier, criterionId: string): boolean => {
    switch (criterionId) {
        case 'certification': return supplier.documents.length > 0;
        case 'cyber': return supplier.cyberReadyStatus === 'Ready';
        case 'financial': return supplier.financialViability === 'Verified';
        case 'export': return supplier.exportHistory === 'Verified';
        case 'sme': return supplier.sme;
        case 'chamber': return supplier.chamberAffiliation !== 'N/A';
        default:
            if (criterionId.startsWith('custom-')) {
                return supplier.customVerifications?.[criterionId] === 'Verified';
            }
            return false;
    }
};

const calculateScore = (supplier: Supplier, weights: ScoringWeight[]): number => {
    let score = supplier.preliminaryScore || 0;
    const totalWeight = weights.reduce((sum, w) => sum + w.value, 0);
    if (totalWeight === 0) return Math.round(score);

    const bonusPoints = 25; // Max bonus points available from weighted categories
    
    weights.forEach(weight => {
        if (getCriterionValue(supplier, weight.id)) {
            // Apply a diminishing return for very high preliminary scores
            const scoreMultiplier = Math.max(0.1, 1 - (score / 150));
            score += (weight.value / 100) * bonusPoints * scoreMultiplier;
        }
    });
    
    return Math.min(99, Math.round(score));
};

const sanitizeAndParseJson = (text: string): any => {
    try {
        let jsonStr = text.trim();
        // Regex to find a JSON code block, relaxed to not require it to be the only thing in the string.
        const fenceRegex = /```(\w*)?\s*\n?([\s\S]*?)\n?\s*```/;
        const match = jsonStr.match(fenceRegex);
        if (match && match[2]) {
            jsonStr = match[2].trim();
        }
        jsonStr = jsonStr.replace(/,(?=\s*[}\]])/g, ''); // remove trailing commas
        return JSON.parse(jsonStr);
    } catch (e) {
        console.error("Failed to parse JSON response:", e);
        console.error("Raw text from AI:", text);
        throw new Error("Invalid JSON response from AI. Check console for details.");
    }
};


const App = () => {
  const [view, setView] = useState<View>('homepage');
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [chatSessions, setChatSessions] = useState<Map<string, Chat>>(new Map());

  const activeProject = projects.find(p => p.id === activeProjectId) || null;
  
  const handleStartNewProject = () => {
    const newProject: Project = {
        id: `new_${Date.now().toString()}`,
        createdAt: new Date(),
        projectName: 'New Project',
        stage: WorkflowStep.FORM_INPUT,
        highestStageReached: WorkflowStep.FORM_INPUT,
        commodity: '',
        region: '',
        criteria: '',
        error: '',
        isLoading: false,
        regionalReport: null,
        promptRequests: [],
        suppliers: [],
        detailedCommodities: [],
        messages: [],
        scoringWeights: INITIAL_WEIGHTS.map(w => ({...w, value: w.id === 'certification' ? 20 : w.id === 'cyber' ? 20 : w.id === 'financial' ? 20 : w.id === 'export' ? 15 : w.id === 'sme' ? 15 : 10})), // Slightly adjusted for 100%
        activeVerificationTask: null,
        regionalIntelligenceSkipped: false,
        regionalUnderstanding: null,
        regionalUnderstandingLoading: false,
    };
    newProject.scoringWeights.find(w => w.id === 'chamber')!.value = 100 - newProject.scoringWeights.filter(w => w.id !== 'chamber').reduce((acc,w) => acc+w.value, 0);
    setProjects(prev => [...prev, newProject]);
    setActiveProjectId(newProject.id);
    setView('supplier_finder');
    window.scrollTo(0, 0);
  };

  const handleContinueProject = (projectId: string) => {
    setActiveProjectId(projectId);
    setView('supplier_finder');
    window.scrollTo(0, 0);
  };

  const handleExitWorkflow = () => {
    // Clean up empty 'new' projects if they were never initiated, but keep projects where the user explicitly skipped.
    setProjects(prev => prev.filter(p => !(p.id.startsWith('new_') && p.commodity === '' && !p.regionalIntelligenceSkipped)));
    setActiveProjectId(null);
    setView('homepage');
  }
  
  const updateProject = (projectId: string, updates: Partial<Project>) => {
      setProjects(prevProjects => 
          prevProjects.map(p => {
              if (p.id === projectId) {
                  const newUpdates = { ...updates };
                  const currentHighest = p.highestStageReached || p.stage;

                  if (newUpdates.stage && newUpdates.stage > currentHighest) {
                      newUpdates.highestStageReached = newUpdates.stage;
                  }
                  return { ...p, ...newUpdates };
              }
              return p;
          })
      );
  };
  
  const addMessage = (projectId: string, actor: AiMessage['actor'], text: string, status?: AiMessage['status']) => {
    // This function can be called during async operations, so we need to get the latest state
    setProjects(currentProjects => {
        const projectToUpdate = currentProjects.find(p => p.id === projectId);
        if (!projectToUpdate) return currentProjects;

        const newMessage = {
            id: Date.now() + Math.random(),
            actor,
            text,
            status,
            timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };
        const updatedMessages = [...projectToUpdate.messages, newMessage];
        return currentProjects.map(p => p.id === projectId ? { ...p, messages: updatedMessages } : p);
    });
  };

  const addResearchRequest = (projectId: string, topic: string, text: string) => {
        setProjects(currentProjects => {
            const projectToUpdate = currentProjects.find(p => p.id === projectId);
            if (!projectToUpdate) return currentProjects;

            const newRequest: PromptRequest = {
                id: `user-${Date.now()}`,
                topic,
                text,
                status: 'Pending',
                origin: 'User'
            };

            const updatedRequests = [...projectToUpdate.promptRequests, newRequest];

            const userMessage: AiMessage = {
                id: Date.now() + Math.random(),
                actor: 'User',
                text: `Requested further research on ${topic}: "${text}"`,
                timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            };

            const aiMessage: AiMessage = {
                id: Date.now() + Math.random(),
                actor: 'AI',
                text: `Acknowledged. I will investigate: "${text}"`,
                status: 'pending',
                timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                requestId: newRequest.id
            };
            
            const updatedMessages = [...projectToUpdate.messages, userMessage, aiMessage];
            
            return currentProjects.map(p => p.id === projectId ? { ...p, promptRequests: updatedRequests, messages: updatedMessages } : p);
        });
    };

  const handleInitiateProject = async (projectId: string, commodity: string, region: string, criteria: string) => {
    
    updateProject(projectId, {
        projectName: commodity,
        commodity, 
        region, 
        criteria, 
        stage: WorkflowStep.REGIONAL_INTELLIGENCE, 
        isLoading: true,
        error: '',
        regionalIntelligenceSkipped: false,
    });

    let projectTitle = `"${commodity}" in "${region}"`;
    if (criteria) projectTitle += ` with criteria: "${criteria}"`;

    addMessage(projectId, 'System', `Project initiated for ${projectTitle}.`);
    addMessage(projectId, 'AI', 'Generating v1.0 Regional Strategy Report. This may take a moment...', 'pending');

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `
        You are an API that returns a single, valid JSON object and nothing else. Do not include any text, markdown, or comments before or after the JSON object.
        IMPORTANT: Use your search capabilities to find the most recent, specific, and verifiable information for each section. For each section, you MUST cite your sources by providing direct, valid URLs in the 'sources' array. Do not use generic placeholders.
        IMPORTANT: Ensure there are no trailing commas in any arrays or objects in the final JSON you produce.

        Generate a detailed "Regional Strategy Report" for sourcing "${commodity}" in "${region}". If the request is generic, invent plausible details but ground them with real data from your search tool.
        
        IMPORTANT: In the "preliminarySupplierPool", you MUST provide an extensive list of at least 20-30 potential suppliers to give a broad market overview. For the top 3-5 most promising suppliers, provide all details ("name", "website", "capability", "certs", "sme", "cyberReadyStatus"). For the remaining suppliers, providing just the "name" is sufficient.
        
        Your response MUST be a single JSON object that strictly conforms to the structure and format of the example below.
        The "topic" field in "informationGaps" MUST correspond to one of the report's main section titles (e.g., "Industrial Strength", "Labor & Talent").
        
        ### EXAMPLE ###
        {
          "version": "1.0", "executiveSummary": { "overview": "This report provides a strategic analysis of the Metal Machining sector in Romania, highlighting key opportunities and risks for sourcing based on current market data.", "keyFindings": ["Strong government support for manufacturing FDI, with new incentives announced in Q2 2024.", "A growing pool of skilled labor but rising wage pressures, especially in the tech hubs of Cluj and Timisoara.", "Moderate geopolitical risk, but stable within the EU framework. Recent supply chain assessments show high resilience."], "dataCompletenessScore": 75 }, "offsetCompliance": { "content": "Romania, as a NATO member, has offset obligations for defense contracts, creating opportunities for local industrial participation. The legal framework is mature, but navigating the 'Offset Agency' bureaucracy requires local expertise.", "sources": ["https://www.acttm.ro/en/cooperation/offset/", "https://legislatie.just.ro/Public/DetaliiDocument/75330"] }, "geopoliticalEconomic": { "content": "The economic outlook is positive with stable GDP growth projected by the World Bank. Proximity to the Ukraine conflict introduces regional risk, but EU and NATO membership provide a strong stability anchor. Inflation has been cooling since late 2023.", "sources": ["https://www.worldbank.org/en/country/romania/overview", "https://www.imf.org/en/Countries/ROU"] }, "governmentIncentives": { "content": "The government offers various incentives, including significant tax breaks for large investments (over €10 million) and grants for R&D in designated industrial parks. New green energy transition funds were made available in 2024.", "sources": ["https://investromania.gov.ro/web/en/invest-in-romania/why-romania/state-aid-schemes/"] }, "industrialStrength": { "content": "The machining sector is mature, with a mix of large international players and smaller local SMEs. The supply chain for aerospace-grade materials (e.g., titanium) is developing but still reliant on imports from Western Europe.", "sources": ["https://www.oia-romania.ro/en/home-en/", "https://www.ariv.ro/en/about-us"] }, "laborTalent": { "content": "A skilled labor pool exists, particularly around university cities like Cluj-Napoca and Bucharest. Competition for CNC operators and engineers is increasing, leading to wage inflation of approximately 5-7% annually.", "sources": ["https://insse.ro/cms/en", "https://www.ejobs.ro/salarii"] }, "cybersecurityReadiness": { "content": "Cybersecurity readiness is mixed. While larger firms are compliant with international standards like ISO 27001, many SMEs lag behind, representing a supply chain risk. The National Cyber Directorate (DNSC) provides resources but adoption is voluntary for most.", "sources": ["https://dnsc.ro/"] }, "sustainabilitySignals": { "content": "ESG focus is emerging, driven by EU regulations like the CSRD. Supplier adoption of sustainability reporting is currently low but expected to increase significantly by 2025 as reporting becomes mandatory for more firms.", "sources": ["https://www.consilium.europa.eu/en/policies/corporate-sustainability-due-diligence/"] }, "chamberEcosystem": { "content": "The ecosystem of chambers of commerce (CCIR) is active and generally responsive. Data availability and quality can vary significantly between regional chambers, with Bucharest and Cluj being the most reliable.", "sources": ["https://ccir.ro/en/"] },
          "preliminarySupplierPool": { 
            "summary": "An initial, extensive scan of the market has identified a large pool of potential suppliers based on public data, industry reports, and chamber directories. Detailed vetting is required.", 
            "suppliers": [ 
              { "name": "AeroTech Romania", "website": "https://aerotech.ro", "capability": "5-Axis CNC Machining for Aerospace", "certs": "AS9100, ISO 9001", "sme": false, "cyberReadyStatus": "Ready" }, 
              { "name": "Cluj Precision Works", "website": "https://cpw-ro.com", "capability": "High-Volume Precision Turning", "certs": "ISO 9001", "sme": true, "cyberReadyStatus": "Missing" },
              { "name": "Brasov Mechanical Group" },
              { "name": "Timisoara Industrial Solutions" },
              { "name": "Danube Manufacturing SRL" }
            ] 
          },
          "informationGaps": { "pendingUploads": [ { "id": "doc1", "document": "Validated list of AS9100 certified machining suppliers", "responsibleBody": "Romanian Aerospace Industry Association", "topic": "Industrial Strength" }, { "id": "doc2", "document": "Regional talent and skills gap analysis for 2024", "responsibleBody": "Cluj-Napoca Chamber of Commerce", "topic": "Labor & Talent" } ] },
          "recommendations": { "content": "Initial assessment is positive. Recommend proceeding with chamber engagement to fill information gaps before down-selecting suppliers for RFQ. Web-based search provided high-level data, direct engagement is needed for specifics.", "sources": [] }
        }
        ### END EXAMPLE ###
        Now, generate the full JSON object for sourcing "${commodity}" in "${region}". Adhere strictly to the format and the instructions.`;
        
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { tools: [{ googleSearch: {} }] } });
        const parsedData = sanitizeAndParseJson(response.text);

        if (parsedData.executiveSummary && parsedData.informationGaps && parsedData.version) {
            const initialRequests: PromptRequest[] = parsedData.informationGaps.pendingUploads.map(p => ({ id: p.id, text: p.document, topic: p.topic || "General Inquiry", status: 'Pending', origin: 'AI' }));
            
            const newSuppliers: Supplier[] = (parsedData.preliminarySupplierPool?.suppliers || []).map((prelim: PreliminarySupplier) => ({
                id: prelim.name.toLowerCase().replace(/\s/g, '-').replace(/[^\w-]/g, ''),
                name: prelim.name,
                score: 0,
                country: region,
                documents: prelim.certs ? prelim.certs.split(',').map(c => ({ name: c.trim(), status: 'Uploaded' as const })) : [],
                website: prelim.website,
                capability: prelim.capability || 'Not Specified',
                sme: prelim.sme ?? false,
                chamberAffiliation: 'N/A',
                cyberReadyStatus: prelim.cyberReadyStatus || 'Missing',
                financialViability: 'Pending Docs',
                preliminaryScore: Number(prelim.score) || Math.floor(Math.random() * 21) + 50, // 50-70
                status: 'Pending Vetting',
                exportHistory: 'Pending',
                customVerifications: {}
            }));

            updateProject(projectId, { 
                regionalReport: parsedData, 
                promptRequests: initialRequests,
                suppliers: newSuppliers,
            });
            setProjects(prev => prev.map(p => p.id === projectId ? { ...p, messages: p.messages.map(m => m.status === 'pending' ? {...m, status: 'complete', text: 'v1.0 Report generated. Identifying data gaps and preparing requests for local partners.'} : m) } : p));
        } else {
            throw new Error("Invalid response format from AI.");
        }
    } catch (e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : "Failed to generate report. The AI may be unavailable. Please check the console for details.";
        updateProject(projectId, { error: errorMessage, stage: WorkflowStep.FORM_INPUT });
        setProjects(prev => prev.map(p => p.id === projectId ? { ...p, messages: p.messages.map(m => m.status === 'pending' ? {...m, status: 'error', text: 'Error during intelligence sweep.'} : m) } : p));
    } finally {
        updateProject(projectId, { isLoading: false });
    }
  };

    const handleSkipToDetails = (projectId: string, commodity: string, region: string, criteria: string) => {
        const project = projects.find(p => p.id === projectId);
        if (!project) return;

        const updates: Partial<Project> = {
            commodity,
            region,
            criteria,
            stage: WorkflowStep.PROJECT_DETAILS_INPUT,
            error: '',
            regionalIntelligenceSkipped: true,
        };
        
        if (commodity && (project.projectName === 'New Project' || !project.projectName)) {
            updates.projectName = commodity;
        }

        updateProject(projectId, updates);
        addMessage(projectId, 'System', 'Skipped regional intelligence analysis. Proceeding to project details.');
    };

    const handleProceedToDetailsInput = (projectId: string) => {
        updateProject(projectId, { stage: WorkflowStep.PROJECT_DETAILS_INPUT });
        addMessage(projectId, 'System', 'Proceeding to project details input.');
    };


  const handleAnalyzeProjectDetails = async (projectId: string, commodities: DetailedCommodity[], regionOverride?: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;
    
    const finalRegion = regionOverride || project.region;

    if (!finalRegion) {
        const errorMessage = "A region must be specified before finding suppliers.";
        updateProject(projectId, { error: errorMessage, isLoading: false, stage: WorkflowStep.PROJECT_DETAILS_INPUT });
        addMessage(projectId, 'System', errorMessage, 'error');
        return;
    }

    const updates: Partial<Project> = {
        isLoading: true,
        detailedCommodities: commodities,
        error: '',
    };
     if (regionOverride) {
        updates.region = regionOverride;
    }

    // Check if project main commodity/name needs to be set.
    // This is crucial for skipped regional intel flow.
    if (commodities.length > 0 && !project.commodity) {
        updates.commodity = commodities[0].name;
        if (!project.projectName || project.projectName === 'New Project') {
            updates.projectName = commodities[0].name;
        }
    }

    updateProject(projectId, updates);

    addMessage(projectId, 'System', `Analyzing project details to find matching suppliers...`);
    addMessage(projectId, 'AI', 'Cross-referencing supplier capabilities with your provided components. This may take a moment...', 'pending');

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const commodityListStr = commodities.map(c => `Commodity ID: ${c.id}\nName: ${c.name}\nDetails: ${c.details}`).join('\n\n');
        const supplierPoolStr = project.suppliers.map(s => s.name).join(', ');

        const prompt = `
        You are an API that returns a single, valid JSON object and nothing else. Do not include any text, markdown, or comments before or after the JSON object.
        IMPORTANT: Ensure there are no trailing commas in any arrays or objects in the final JSON you produce.
        Your task is to act as a sourcing expert.
        I will provide you with a list of project commodities and a large, unfiltered pool of potential suppliers from "${finalRegion}".

        Your goal is to:
        1. For EACH commodity, select the top 10-12 MOST RELEVANT suppliers from the pool.
        2. For each selected supplier, provide detailed information. Much of this may not be available and should be marked "Missing" or "Pending". This is expected.
        3. The "capability" field should be updated to be specific to the commodity it's matched with.
        4. Give each supplier a plausible but varied "preliminaryScore" between 50 and 85.

        The output MUST be a JSON object with a single key: "categorizedSuppliers". This key holds an array of objects. Each object in the array represents a commodity and MUST contain:
        1. "commodityId": The original ID of the commodity.
        2. "commodityName": The name of the commodity.
        3. "suppliers": An array of the top 10-12 suppliers selected for this commodity. Each supplier object must have the following fields: "name", "website", "capability", "certs", "sme", "chamberAffiliation", "cyberReadyStatus", "financialViability", "preliminaryScore", "status".

        ### PROJECT COMMODITIES ###
        ${commodityListStr}

        ### SUPPLIER POOL (Names only for reference) ###
        ${supplierPoolStr || 'No suppliers provided in initial scan. Please find relevant suppliers from the region.'}

        ### EXAMPLE RESPONSE FORMAT ###
        {
          "categorizedSuppliers": [
            {
              "commodityId": "manual-123",
              "commodityName": "Machined Aluminum Housing",
              "suppliers": [
                { 
                  "name": "AeroTech Romania", 
                  "website": "https://aerotech.ro", 
                  "capability": "Specializes in 5-Axis CNC Machining for Aluminum housings.", 
                  "certs": "AS9100", 
                  "sme": false,
                  "chamberAffiliation": "Bucharest Chamber of Commerce",
                  "cyberReadyStatus": "Pending",
                  "financialViability": "Pending Docs",
                  "preliminaryScore": 84,
                  "status": "Pending Vetting"
                }
              ]
            }
          ]
        }
        ### END EXAMPLE ###

        Now, generate the JSON response.
        `;

        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
        const parsedData = sanitizeAndParseJson(response.text);

        if (parsedData.categorizedSuppliers && Array.isArray(parsedData.categorizedSuppliers)) {
            const categorizedSuppliersData: { commodityId: string, commodityName: string, suppliers: PreliminarySupplier[] }[] = parsedData.categorizedSuppliers;
            const newSuppliers: Supplier[] = [];

            for (const category of categorizedSuppliersData) {
                for (const prelim of category.suppliers) {
                    const preliminaryScore = Number(prelim.preliminaryScore) || 0;
                    const newSupplier: Supplier = {
                        id: prelim.name.toLowerCase().replace(/\s/g, '-').replace(/[^\w-]/g, ''),
                        name: prelim.name,
                        country: finalRegion,
                        documents: prelim.certs ? prelim.certs.split(',').map(c => ({ name: c.trim(), status: 'Uploaded' as const })) : [],
                        website: prelim.website || '',
                        capability: prelim.capability || 'Not Specified',
                        sme: prelim.sme ?? false,
                        chamberAffiliation: prelim.chamberAffiliation || 'N/A',
                        cyberReadyStatus: prelim.cyberReadyStatus || 'Missing',
                        financialViability: prelim.financialViability || 'Missing',
                        preliminaryScore: preliminaryScore,
                        status: prelim.status || 'Pending Vetting',
                        commodityId: category.commodityId,
                        commodityName: category.commodityName,
                        exportHistory: 'Pending',
                        customVerifications: {},
                        score: preliminaryScore,
                    };
                    newSuppliers.push(newSupplier);
                }
            }
            
            updateProject(projectId, {
                suppliers: newSuppliers, // This new detailed list replaces the preliminary one
                stage: WorkflowStep.PROJECT_STRATEGY,
            });
            setProjects(prev => prev.map(p => p.id === projectId ? { ...p, isLoading: false, messages: p.messages.map(m => m.status === 'pending' ? {...m, status: 'complete', text: 'Supplier matching complete based on your project details.'} : m) } : p));

        } else {
            throw new Error("Invalid response format from AI. Expected a 'categorizedSuppliers' array.");
        }

    } catch (e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : "Failed to find suppliers. The AI may be unavailable. Please check the console for details.";
        updateProject(projectId, { error: errorMessage, isLoading: false });
        setProjects(prev => prev.map(p => p.id === projectId ? { ...p, messages: p.messages.map(m => m.status === 'pending' ? {...m, status: 'error', text: 'Error during supplier matching.'} : m) } : p));
    }
  };

  const handleGenerateConfigDefinitions = async (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project || !project.scoringWeights.some(w => !w.definition)) { // don't run if already generated
        const hasDefs = project?.scoringWeights.every(w => w.definition);
        if(hasDefs) return;
    }
    
    addMessage(projectId, 'AI', 'Generating contextual definitions for scoring priorities...', 'pending');

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const criteriaToDefine = project.scoringWeights.filter(w => !w.id.startsWith('custom-'));
        const criteriaLabels = JSON.stringify(criteriaToDefine.map(w => w.label));

        const prompt = `
        You are an API that returns a single, valid JSON object and nothing else. Do not include any text, markdown, or comments before or after the JSON object.
        IMPORTANT: Ensure there are no trailing commas in any arrays or objects in the final JSON you produce.
        Your task is to provide concise, context-aware definitions for a list of sourcing criteria.

        **Project Context:**
        - Commodity/Industry: "${project.commodity}"
        - Sourcing Region: "${project.region}"

        **Instructions:**
        For each criterion in the list below, explain what an AI sourcing agent would look for during verification, keeping the project context in mind. The definitions should be brief (1-2 sentences).

        **Criteria:**
        ${criteriaLabels}

        **Output Format:**
        Return a single JSON object where keys are the exact string from the criteria list and values are the generated definitions.

        **Example Response for "CNC Machining" in "Romania":**
        {
          "✅ Certification": "Verifies possession of relevant quality standards for CNC machining, such as AS9100 for aerospace or ISO 9001 for general industry, by checking public records and requesting documentation.",
          "🛡️ Cyber Readiness": "Assesses the supplier's ability to protect sensitive design files (e.g., CAD models), checking for basic cybersecurity policies and compliance with standards like GDPR, which is relevant in Romania.",
          "📈 Export History": "Analyzes past export records and trade data to confirm experience in shipping products internationally, particularly to the client's home region, which indicates logistical maturity."
        }
        `;
        
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" } });
        const parsedData = sanitizeAndParseJson(response.text);

        const updatedWeights = project.scoringWeights.map(weight => ({
            ...weight,
            definition: parsedData[weight.label] || weight.definition || 'No definition generated.'
        }));

        updateProject(projectId, { scoringWeights: updatedWeights });
        setProjects(prev => prev.map(p => p.id === projectId ? { ...p, messages: p.messages.map(m => m.status === 'pending' && m.text.includes('contextual definitions') ? {...m, status: 'complete', text: 'Generated contextual definitions.'} : m) } : p));
    } catch(e) {
        console.error("Failed to generate config definitions:", e);
        addMessage(projectId, 'System', 'Could not generate AI definitions for configuration items.', 'error');
        setProjects(prev => prev.map(p => p.id === projectId ? { ...p, messages: p.messages.map(m => m.status === 'pending' && m.text.includes('contextual definitions') ? {...m, status: 'error', text: 'Failed to generate contextual definitions.'} : m) } : p));
    }
};

    const handleGenerateRegionalUnderstanding = async (projectId: string) => {
        const project = projects.find(p => p.id === projectId);
        if (!project) return;

        updateProject(projectId, { regionalUnderstandingLoading: true });
        addMessage(projectId, 'AI', 'Generating regional strengths map. This involves analyzing sub-regional data and may take a moment...', 'pending');

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `
            You are an API that returns a single, valid JSON object and nothing else. Do not include any text, markdown, or comments before or after the JSON object.
            IMPORTANT: Ensure there are no trailing commas in any arrays or objects in the final JSON you produce.

            For the project of sourcing "${project.commodity}" in "${project.region}", generate a "Regional Understanding" analysis. 
            Identify 3 to 5 key sub-regions, cities, or industrial zones within "${project.region}" that are hotspots for this commodity.
            
            For each hotspot, you MUST provide:
            - A plausible but realistic latitude and longitude.
            - A concise summary of its specific strengths.
            - A list of 2-3 key companies (real or plausible) in that area.

            Your response MUST be a single JSON object that strictly conforms to the structure of the example below.
            
            ### EXAMPLE ###
            {
              "mapSummary": "Romania's CNC machining capabilities are concentrated in several key industrial hubs, each with unique specializations. The west focuses on automotive and heavy industry, while the south, near Bucharest, services aerospace. University cities are emerging as centers for high-tech precision machining.",
              "hotspots": [
                {
                  "regionName": "Cluj-Napoca",
                  "latitude": 46.7712,
                  "longitude": 23.6236,
                  "strengthSummary": "A major university city with a strong IT and engineering talent pool, fostering a growing ecosystem of high-tech and precision machining startups.",
                  "keyCompanies": ["Emerson", "Pitech+Plus", "Arobs Transilvania"]
                },
                {
                  "regionName": "Timișoara",
                  "latitude": 45.7489,
                  "longitude": 21.2087,
                  "strengthSummary": "Known for its strong German industrial influence, particularly in automotive components and supply chain logistics. A hub for large-scale production.",
                  "keyCompanies": ["Continental Automotive", "Hella", "Zollner Electronic"]
                },
                {
                  "regionName": "Brașov",
                  "latitude": 45.6579,
                  "longitude": 25.6012,
                  "strengthSummary": "Historical center for aerospace and defense manufacturing, with a skilled workforce experienced in handling complex and high-tolerance projects.",
                  "keyCompanies": ["IAR S.A. Brașov", "Schaeffler Romania", "Premium Aerotec"]
                },
                {
                  "regionName": "Ploiești",
                  "latitude": 44.9429,
                  "longitude": 26.0235,
                  "strengthSummary": "A key oil and gas industry hub, leading to specialized capabilities in machining for heavy equipment, pipes, and related components.",
                  "keyCompanies": ["OMV Petrom", "Lufkin Industries", "Cameron Romania"]
                }
              ]
            }
            ### END EXAMPLE ###

            Now, generate the full JSON object for sourcing "${project.commodity}" in "${project.region}". Adhere strictly to the format and the instructions.`;
            
            const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json" }, });
            const parsedData = sanitizeAndParseJson(response.text);

            if (parsedData.mapSummary && parsedData.hotspots) {
                updateProject(projectId, { 
                    regionalUnderstanding: parsedData,
                });
                setProjects(prev => prev.map(p => p.id === projectId ? { ...p, messages: p.messages.map(m => m.status === 'pending' && m.text.includes('strengths map') ? {...m, status: 'complete', text: 'Regional strengths map generated.'} : m) } : p));
            } else {
                throw new Error("Invalid response format from AI for regional understanding.");
            }
        } catch (e) {
            console.error(e);
            const errorMessage = e instanceof Error ? e.message : "Failed to generate regional understanding map. Please try again.";
            updateProject(projectId, { error: errorMessage });
            setProjects(prev => prev.map(p => p.id === projectId ? { ...p, messages: p.messages.map(m => m.status === 'pending' && m.text.includes('strengths map') ? {...m, status: 'error', text: 'Error during map generation.'} : m) } : p));
        } finally {
            updateProject(projectId, { regionalUnderstandingLoading: false });
        }
    };

    const handleSendMessage = async (projectId: string, message: string) => {
        const project = projects.find(p => p.id === projectId);
        if (!project) return;

        addMessage(projectId, 'User', message);
        
        const pendingMessageId = Date.now() + Math.random();
        addMessage(projectId, 'AI', '...', 'pending');
        
        try {
            let chat = chatSessions.get(projectId);
            if (!chat) {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                const history = project.messages
                    .filter(m => m.actor === 'User' || (m.actor === 'AI' && m.status === 'complete' && !m.requestId))
                    .map(m => ({
                        role: m.actor === 'User' ? 'user' : 'model',
                        parts: [{ text: m.text }]
                    }));
                
                chat = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    history: history,
                    config: {
                        systemInstruction: `You are an AI Teammate for a strategic sourcing platform. The user is a buyer named Anika Sharma. The current project is for sourcing "${project.commodity}" in "${project.region}". Be helpful and concise.`,
                    },
                });
                setChatSessions(new Map(chatSessions.set(projectId, chat)));
            }

            const response = await chat.sendMessage({ message });
            const aiResponseText = response.text;
            
            setProjects(currentProjects => currentProjects.map(p => {
                if (p.id !== projectId) return p;
                const updatedMessages = p.messages.map(m =>
                    m.status === 'pending' ? { ...m, status: 'complete' as const, text: aiResponseText } : m
                );
                return { ...p, messages: updatedMessages };
            }));

        } catch (e) {
            console.error("Chat API error:", e);
            const errorMessage = e instanceof Error ? e.message : "The AI is currently unavailable for chat.";
            setProjects(currentProjects => currentProjects.map(p => {
                if (p.id !== projectId) return p;
                const updatedMessages = p.messages.map(m =>
                    m.status === 'pending' ? { ...m, status: 'error' as const, text: `Error: ${errorMessage}` } : m
                );
                return { ...p, messages: updatedMessages };
            }));
        }
    };


    // Effect for Regional Intelligence stage: AI researches data gaps in parallel.
    useEffect(() => {
        if (!activeProject || activeProject.stage !== WorkflowStep.REGIONAL_INTELLIGENCE || !activeProject.regionalReport) {
            return;
        }

        const currentProjectId = activeProject.id;
        const projectForEffect = activeProject;

        const requestsToProcess = projectForEffect.promptRequests.filter(r => r.status === 'Pending');

        if (requestsToProcess.length === 0) {
            return;
        }

        // Immediately mark all pending requests as 'In Progress' to prevent re-triggering.
        setProjects(currentProjects => currentProjects.map(p => {
            if (p.id !== currentProjectId) return p;

            const updatedRequests = p.promptRequests.map(r =>
                requestsToProcess.find(req => req.id === r.id) ? { ...r, status: 'In Progress' as const } : r
            );

            // Update associated messages for requests being processed
            const updatedMessages = p.messages.map(m => {
                const requestForMessage = requestsToProcess.find(r => r.id === m.requestId);
                if (requestForMessage) {
                    return { ...m, text: `Investigation started for: "${requestForMessage.text}"` };
                }
                return m;
            });
            
            // Add new system messages for each task
            const newSystemMessages: AiMessage[] = requestsToProcess.map((req, index) => ({
                id: Date.now() + Math.random() + index,
                actor: 'System',
                text: `Agent is processing: "${req.topic}"`,
                timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            }));

            return { ...p, promptRequests: updatedRequests, messages: [...updatedMessages, ...newSystemMessages] };
        }));

        const processRequest = async (request: PromptRequest) => {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                const prompt = `
                    You are an AI sourcing assistant. You are providing a concise update based on a specific research query.
                    Project Context: Sourcing "${projectForEffect.commodity}" in "${projectForEffect.region}".
                    Topic Area: "${request.topic}"
                    Research Query: "${request.text}"
                    Based on the user's query and the project context, provide a concise, one-paragraph answer using your search capabilities to find relevant information. Start your response directly with the answer, do not add any preamble.`;

                const response = await ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: prompt,
                    config: { tools: [{ googleSearch: {} }] }
                });
                const newResponseForReport = response.text;

                // Update state for this specific completed request.
                // Using the functional form of setState ensures we're working with the latest state to avoid race conditions.
                setProjects(currentProjects => currentProjects.map(p => {
                    if (p.id !== currentProjectId) return p;

                    const updatedRequests = p.promptRequests.map(r =>
                        r.id === request.id ? { ...r, status: 'Uploaded' as const, response: newResponseForReport } : r
                    );

                    let updatedReport = p.regionalReport;
                    if (p.regionalReport && newResponseForReport) {
                        const newVersion = (parseFloat(p.regionalReport.version) + 0.1).toFixed(1);
                        const sectionKey = REPORT_SECTION_TOPIC_MAP[request.topic];
                        const sectionToUpdate = sectionKey ? p.regionalReport[sectionKey] as ReportSectionContent : null;

                        let newSectionContent = {};
                        if (sectionKey && sectionToUpdate) {
                            newSectionContent = {
                                [sectionKey]: {
                                    ...sectionToUpdate,
                                    content: `${sectionToUpdate.content}\n\n**Update (v${newVersion})**\n${newResponseForReport}`
                                }
                            };
                        }
                        
                        updatedReport = {
                            ...p.regionalReport,
                            ...newSectionContent,
                            version: newVersion,
                            executiveSummary: {
                                ...p.regionalReport.executiveSummary,
                                dataCompletenessScore: Math.min(100, p.regionalReport.executiveSummary.dataCompletenessScore + (request.origin === 'User' ? 5 : 10))
                            }
                        };
                    }

                    const updatedMessages = p.messages.map(m =>
                        m.requestId === request.id
                            ? { ...m, status: 'complete' as const, text: `Investigation complete for: "${request.text}"` }
                            : m
                    );

                    return { ...p, promptRequests: updatedRequests, regionalReport: updatedReport, messages: updatedMessages };
                }));

            } catch (error) {
                console.error("Failed to get AI response for query:", error);
                const errorMessage = "An error occurred during my research.";
                setProjects(currentProjects => currentProjects.map(p => {
                    if (p.id !== currentProjectId) return p;
                    const updatedRequests = p.promptRequests.map(r => r.id === request.id ? { ...r, status: 'Uploaded' as const, response: errorMessage } : r);
                    const updatedMessages = p.messages.map(m =>
                        m.requestId === request.id
                            ? { ...m, status: 'error' as const, text: `Investigation failed for: "${request.text}"` }
                            : m
                    );
                    return { ...p, promptRequests: updatedRequests, messages: updatedMessages };
                }));
            }
        };

        // Fire off all requests in parallel
        requestsToProcess.forEach(request => {
            processRequest(request);
        });
        
    }, [activeProject]);


    // Effect for Shortlisting Agent stage: Simulates verifying supplier data.
    useEffect(() => {
        if (!activeProject || activeProject.isLoading || activeProject.stage !== WorkflowStep.SHORTLISTING_AGENT) {
            return;
        }

        const currentProjectId = activeProject.id;
        let isCancelled = false;
        
        const runAgent = async () => {
            const projectForAgent = projects.find(p => p.id === currentProjectId);
            if (!projectForAgent || !projectForAgent.suppliers.length) return;

            addMessage(currentProjectId, 'AI', 'Initiating AI shortlisting agent. I will now verify missing data based on your configured priorities.', 'pending');
            
            const tasks: { supplierId: string, supplierName: string, criterionId: string, criterionLabel: string }[] = [];
            
            projectForAgent.suppliers.forEach(s => {
                projectForAgent.scoringWeights.forEach(w => {
                    const needsVerification = (supplier: Supplier, criterionId:string): boolean => {
                        switch (criterionId) {
                            case 'certification': return false; // Assumed verified upfront
                            case 'sme': return false; // Assumed known upfront
                            case 'chamber': return supplier.chamberAffiliation === 'N/A';
                            case 'cyber': return supplier.cyberReadyStatus !== 'Ready';
                            case 'financial': return supplier.financialViability !== 'Verified';
                            case 'export': return supplier.exportHistory !== 'Verified';
                            default:
                                if (criterionId.startsWith('custom-')) {
                                    return supplier.customVerifications?.[criterionId] !== 'Verified';
                                }
                                return false;
                        }
                    };
                    if (needsVerification(s, w.id)) {
                        tasks.push({ supplierId: s.id, supplierName: s.name, criterionId: w.id, criterionLabel: w.label });
                    }
                });
            });
            
            const weights = projectForAgent.scoringWeights;
            const getWeight = (criterionId: string) => weights.find(w => w.id === criterionId)?.value || 0;
            tasks.sort((a, b) => getWeight(b.criterionId) - getWeight(a.criterionId));
            
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            for (const task of tasks) {
                if (isCancelled) break;
                
                // Set the task as active in the UI
                setProjects(prev => prev.map(p => {
                    if (p.id !== currentProjectId) return p;
                    const newSuppliers = p.suppliers.map(s => (s.id === task.supplierId && s.status !== 'Verified') ? { ...s, status: 'AI Inquiry' as const } : s);
                    const newActiveTask = { supplierId: task.supplierId, supplierName: task.supplierName, criterionId: task.criterionId, criterionLabel: task.criterionLabel };
                    return { ...p, suppliers: newSuppliers, activeVerificationTask: newActiveTask };
                }));
                addMessage(currentProjectId, 'AI', `Verifying ${task.criterionLabel} for ${task.supplierName}...`);

                // Wait for a short duration to make the UI feel responsive
                await new Promise(res => setTimeout(res, 1000));
                if (isCancelled) break;

                let verificationResult: 'Verified' | 'Not Verified' | 'Pending' = 'Not Verified';
                try {
                    const prompt = `
                        You are a verification API. Your response must be a single word: "Verified" or "Not Verified". Do not add explanations.
                        Based on your search capabilities, verify the following claim for the supplier "${task.supplierName}" located in "${projectForAgent.region}".
    
                        Claim to verify: "${task.criterionLabel}"
                        Context for verification: Sourcing "${projectForAgent.commodity}". For example, for "Financial Strength", check for recent financial statements, credit ratings, or news of financial distress. For "Export History", look for trade records or press releases about international sales. For "Cyber Readiness" check for certifications like ISO 27001 or mentions of cybersecurity policies.
    
                        Return only "Verified" or "Not Verified".
                    `;

                    const response = await ai.models.generateContent({
                        model: "gemini-2.5-flash",
                        contents: prompt,
                        config: { tools: [{ googleSearch: {} }] }
                    });
    
                    const textResponse = response.text.trim();
                    if (textResponse.toLowerCase().includes('verified')) {
                        verificationResult = 'Verified';
                    }
                } catch (e) {
                    console.error(`AI verification failed for ${task.supplierName} - ${task.criterionLabel}`, e);
                    verificationResult = 'Not Verified'; // Default on error
                }
                
                await new Promise(res => setTimeout(res, 1500)); // Simulate time for "data acquisition"
                if (isCancelled) break;

                setProjects(prev => prev.map(p => {
                    if (p.id !== currentProjectId) return p;
                    const newSuppliers = p.suppliers.map(s => {
                        if (s.id !== task.supplierId) return s;
                        let updatedSupplier = { ...s };
                        switch (task.criterionId) {
                            case 'cyber': updatedSupplier.cyberReadyStatus = verificationResult === 'Verified' ? 'Ready' : 'Missing'; break;
                            case 'financial': updatedSupplier.financialViability = verificationResult === 'Verified' ? 'Verified' : 'Missing'; break;
                            case 'export': updatedSupplier.exportHistory = verificationResult; break;
                            case 'chamber': updatedSupplier.chamberAffiliation = verificationResult === 'Verified' ? `${p.region} Chamber` : 'N/A'; break;
                            default:
                                if (task.criterionId.startsWith('custom-')) {
                                    updatedSupplier.customVerifications = { ...(updatedSupplier.customVerifications || {}), [task.criterionId]: verificationResult };
                                }
                                break;
                        }
                        const allVerified = p.scoringWeights.every(w => getCriterionValue(updatedSupplier, w.id));
                        updatedSupplier.status = allVerified ? 'Verified' : 'Pending Vetting';
                        updatedSupplier.score = calculateScore(updatedSupplier, p.scoringWeights);
                        return updatedSupplier;
                    });
                    
                    newSuppliers.sort((a, b) => b.score - a.score);
                    return { ...p, suppliers: newSuppliers, activeVerificationTask: null };
                }));
                addMessage(currentProjectId, 'System', `Data acquired for ${task.supplierName}. Score updated.`);
            }

            if (!isCancelled) {
                await new Promise(res => setTimeout(res, 1000));
                addMessage(currentProjectId, 'AI', 'All data verified. Finalizing report...', 'complete');
                setProjects(prev => prev.map(p => {
                    if (p.id !== currentProjectId) return p;
                    return { 
                        ...p, 
                        stage: WorkflowStep.COMPLETE, 
                        messages: p.messages.map(m => m.status === 'pending' ? {...m, status: 'complete', text: 'AI Shortlisting Agent finished.'} : m) 
                    };
                }));
                addMessage(currentProjectId, 'System', 'Supplier shortlist is ready for review.');
            }
        };
        
        const agentAlreadyRan = activeProject.messages.some(m => m.text.includes('AI Shortlisting Agent finished.'));
        if (!agentAlreadyRan) {
            runAgent();
        }

        return () => { isCancelled = true; };
    }, [activeProjectId, activeProject?.stage]);


  return (
    <div className="font-sans antialiased">
        {view === 'homepage' && (
            <Homepage 
                onStartNewProject={handleStartNewProject}
                onLogoClick={() => setView('homepage')}
                projects={projects}
                onContinueProject={handleContinueProject}
            />
        )}
        {view === 'supplier_finder' && (
            <SupplierFinderWorkflow 
                key={activeProject?.id || 'new'}
                project={activeProject}
                projects={projects}
                onContinueProject={handleContinueProject}
                onExit={handleExitWorkflow}
                onInitiateProject={handleInitiateProject}
                updateProject={updateProject}
                onAddResearchRequest={addResearchRequest}
                onAnalyzeProjectDetails={handleAnalyzeProjectDetails}
                addMessage={addMessage}
                onGenerateConfigDefinitions={handleGenerateConfigDefinitions}
                onGenerateRegionalUnderstanding={handleGenerateRegionalUnderstanding}
                onSkipToDetails={handleSkipToDetails}
                onProceedToDetailsInput={handleProceedToDetailsInput}
                onSendMessage={handleSendMessage}
            />
        )}
    </div>
  );
};

export default App;