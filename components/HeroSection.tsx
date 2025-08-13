

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { WorkflowStep, RegionalReport, PromptRequest, Supplier, ScoringWeight, Project, ReportSectionContent, AiMessage, DetailedCommodity, PreliminarySupplier, CyberReadyStatus, FinancialViabilityStatus, SupplierStatus } from '../types';
import { 
    LoadingSpinner, BriefcaseIcon, TrendingUpIcon, GiftIcon, CogIcon, UsersIcon, ShieldCheckIcon, LeafIcon, BuildingOfficeIcon, UserGroupIcon, ExclamationTriangleIcon, LightBulbIcon, ArrowRightCircleIcon, DonutChart, PlusCircleIcon, XCircleIcon, SparklesIcon, UserCircleIcon, DocumentArrowUpIcon, ClockIcon, AdjustmentsHorizontalIcon, CheckCircleIcon, MapIcon, MapPinIcon, LinkIcon, ArrowRightIcon, PencilIcon, ClipboardListIcon, SlidersHorizontalIcon,
    CubeTransparentIcon, ScaleIcon, GlobeIcon, MagnifyingGlassPlusIcon, MagnifyingGlassMinusIcon, RefreshIcon, ChevronLeftIcon
} from './icons';
import { UserProfile } from './UserProfile';
import { ProjectList } from './ProjectList';


const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const Modal = ({ isOpen, onClose, children, title, fullScreen = false }: { isOpen: boolean; onClose: () => void; children: React.ReactNode; title?: string; fullScreen?: boolean }) => {
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        if (isOpen) {
            window.addEventListener('keydown', handleEsc);
        }

        return () => {
            window.removeEventListener('keydown', handleEsc);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4 animate-fade-in-sm" onClick={onClose} aria-modal="true" role="dialog">
            <div 
                className={`bg-white shadow-2xl flex flex-col ${fullScreen ? 'w-full h-full rounded-none' : 'rounded-2xl w-full max-w-5xl max-h-[90vh]'}`} 
                onClick={e => e.stopPropagation()}
            >
                <header className={`p-4 border-b flex justify-between items-center flex-shrink-0 ${fullScreen ? 'bg-slate-50 border-slate-200' : 'bg-white'}`}>
                    <h3 className={`font-bold text-lg ${fullScreen ? 'text-slate-800' : 'text-slate-800'}`}>{title}</h3>
                    <button onClick={onClose} className={`${fullScreen ? 'text-slate-500 hover:text-slate-800' : 'text-slate-500 hover:text-slate-800'} transition-colors`} aria-label="Close modal">
                        <XCircleIcon className="w-7 h-7" />
                    </button>
                </header>
                <div className="overflow-y-auto flex-1 relative">
                    {children}
                </div>
            </div>
        </div>
    );
};


const FormInputView = ({ onStart, onSkip, error, isLoading }) => {
    const [commodity, setCommodity] = useState('');
    const [region, setRegion] = useState('');
    const [criteria, setCriteria] = useState('');

    return (
        <div className="flex flex-col items-center justify-center h-full p-8">
            <div className="w-full max-w-md text-center">
                <h2 className="text-2xl font-semibold mb-2 text-slate-800">Start a New Sourcing Project</h2>
                <p className="text-slate-500 mb-8">Define the scope for the AI to begin its analysis. Start with a region or with specific needs.</p>
                <div className="space-y-4">
                    <input type="text" value={commodity} onChange={(e) => setCommodity(e.target.value)} placeholder="e.g., CNC Machining, Castings" className="w-full p-3 border border-slate-300 rounded-md focus:ring-0 focus:border-slate-400 transition" />
                    <input type="text" value={region} onChange={(e) => setRegion(e.target.value)} placeholder="e.g., Romania, Vietnam" className="w-full p-3 border border-slate-300 rounded-md focus:ring-0 focus:border-slate-400 transition" />
                    <textarea value={criteria} onChange={(e) => setCriteria(e.target.value)} placeholder="Optional: Must-have criteria (e.g., ISO 9001, Cyber Compliant)" rows={2} className="w-full p-3 border border-slate-300 rounded-md focus:ring-0 focus:border-slate-400 transition"></textarea>
                </div>
                <button onClick={() => onStart(commodity, region, criteria)} disabled={isLoading || !commodity || !region} className="mt-8 w-full bg-slate-800 text-white font-semibold py-3 px-4 rounded-md hover:bg-slate-900 transition-all disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center justify-center">
                    {isLoading ? <LoadingSpinner className="text-white w-5 h-5"/> : 'Initiate Project'}
                </button>
                 <button
                    onClick={() => onSkip(commodity, region, criteria)}
                    disabled={isLoading}
                    className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                    Or, skip regional analysis and provide project details directly &rarr;
                </button>
                {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}
            </div>
        </div>
    );
};

const AddResearchRequestForm = ({ onAdd, onCancel }: { onAdd: (query: string) => void, onCancel: () => void }) => {
    const [query, setQuery] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            onAdd(query.trim());
        }
    };

    return (
        <form onSubmit={handleSubmit} className="mt-2 mb-2">
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Ask a specific question..."
                    className="w-full p-2 pl-4 pr-16 border border-slate-300 rounded-full text-sm focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition shadow-sm bg-white"
                    autoFocus
                    onKeyDown={(e) => {
                        if (e.key === 'Escape') onCancel();
                    }}
                />
                <button
                    type="submit"
                    disabled={!query.trim()}
                    className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 bg-indigo-600 text-white font-semibold text-xs rounded-full hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors"
                >
                    Add
                </button>
            </div>
        </form>
    );
};

const SourceLink = ({ url }: { url: string }) => {
    let domain: string;
    try {
        domain = new URL(url).hostname.replace(/^www\./, '');
    } catch (e) {
        domain = url.length > 30 ? url.substring(0, 27) + '...' : url;
    }
    
    return (
        <a 
            href={url} 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-full px-2.5 py-1 transition-colors font-medium"
        >
            <LinkIcon className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
            <span className="truncate">{domain}</span>
        </a>
    );
};

const StatusBadge = ({ status }: { status: PromptRequest['status'] }) => {
    const baseClasses = "text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap";
    if (status === 'Uploaded') return <span className={`${baseClasses} bg-green-100 text-green-700`}>Complete</span>;
    if (status === 'In Progress') return <span className={`${baseClasses} bg-yellow-100 text-yellow-700 animate-pulse`}>In Progress</span>;
    return <span className={`${baseClasses} bg-slate-200 text-slate-600`}>Pending</span>;
};


const ResearchTile = ({ icon, title, data, requests, onAddRequest, onOpenDetails }: { icon: React.ReactNode, title: string, data: ReportSectionContent, requests: PromptRequest[], onAddRequest: (query: string) => void, onOpenDetails: () => void }) => {
    const [isAdding, setIsAdding] = useState(false);

    const handleAddRequest = (query: string) => {
        onAddRequest(query);
        setIsAdding(false);
    };

    const toggleAddForm = (e: React.MouseEvent | React.KeyboardEvent) => {
        e.stopPropagation();
        setIsAdding(prev => !prev);
    };

    const stopPropagation = (e: React.MouseEvent) => {
        e.stopPropagation();
    };

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onOpenDetails}
            onKeyDown={(e) => {
                // Open on enter, but not if user is interacting with an inner button or input.
                if (e.key === 'Enter' && e.target === e.currentTarget) {
                    onOpenDetails();
                }
            }}
            className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 cursor-pointer"
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center mr-3 flex-shrink-0">{icon}</div>
                    <h4 className="text-base font-bold text-gray-800 truncate">{title}</h4>
                </div>
                <div
                    role="button"
                    tabIndex={0}
                    onClick={toggleAddForm}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleAddForm(e); }}
                    className="text-slate-400 hover:text-indigo-600 transition-colors p-2 -m-2 rounded-full z-10"
                    aria-label="Add research request"
                >
                    {isAdding ? <XCircleIcon className="w-6 h-6"/> : <PlusCircleIcon className="w-6 h-6"/>}
                </div>
            </div>
            <div className="text-gray-600 text-sm space-y-2 pl-13 flex-grow">
                 <p className="whitespace-pre-wrap text-slate-700 leading-relaxed line-clamp-3">{data.content}</p>
            </div>
            
            {data.sources && data.sources.length > 0 && (
                <div className="pl-13 mt-4 pt-3 border-t border-slate-200/80">
                    <div className="flex items-center text-xs text-slate-500 font-medium">
                        <LinkIcon className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
                        <span>{data.sources.length} {data.sources.length === 1 ? 'source' : 'sources'}</span>
                    </div>
                </div>
            )}
            
            {(requests.length > 0 || isAdding) && (
                <div className="pl-13 mt-4 pt-4 border-t border-slate-200/80" onClick={stopPropagation}>
                    <h5 className="text-sm font-bold text-slate-600 mb-2">Research Log</h5>
                    {isAdding && <AddResearchRequestForm onAdd={handleAddRequest} onCancel={() => setIsAdding(false)} />}
                    {requests.length > 0 && (
                        <div className="space-y-3">
                            {requests.map(req => (
                                <div key={req.id} className="flex items-start justify-between gap-3">
                                     <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                        <SparklesIcon className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                                        <p className="text-sm text-slate-700">{req.text}</p>
                                    </div>
                                    <StatusBadge status={req.status} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};


const SupplierLongListView = ({ pool }: { pool: { summary: string, suppliers: PreliminarySupplier[] } }) => {
    const [showAll, setShowAll] = useState(false);
    const suppliers = pool.suppliers || [];
    const displayedSuppliers = showAll ? suppliers : suppliers.slice(0, 24);

    if (suppliers.length === 0) return null;

    return (
        <div className="mt-10 bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mr-4 flex-shrink-0"><UserGroupIcon className="w-6 h-6" /></div>
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Initial Supplier Scan ({suppliers.length} Found)</h3>
                    <p className="text-sm text-slate-600">{pool.summary}</p>
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-2 text-sm text-slate-700">
                {displayedSuppliers.map(supplier => (
                    <div key={supplier.name} className="py-1 flex items-center">
                        <span className="w-1.5 h-1.5 bg-slate-300 rounded-full mr-2.5 flex-shrink-0"></span>
                        <span className="truncate" title={supplier.name}>{supplier.name}</span>
                    </div>
                ))}
            </div>
            {suppliers.length > 24 && (
                <div className="mt-6 text-center">
                    <button onClick={() => setShowAll(!showAll)} className="font-semibold text-indigo-600 hover:text-indigo-700 text-sm transition-colors py-2 px-4 bg-indigo-50 hover:bg-indigo-100 rounded-md">
                        {showAll ? 'Show Fewer' : `Show All ${suppliers.length} Suppliers`}
                    </button>
                </div>
            )}
        </div>
    );
};

const RegionalUnderstandingMap = ({ project, onGenerate }: { project: Project, onGenerate: () => void }) => {
    const { regionalUnderstanding, regionalUnderstandingLoading } = project;
    const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);

    if (regionalUnderstandingLoading) {
        return (
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center h-64">
                <LoadingSpinner className="w-8 h-8 text-indigo-600 mb-4" />
                <h4 className="font-bold text-lg text-gray-800">Generating Strengths Map</h4>
                <p className="text-sm text-slate-600">Analyzing sub-regional data...</p>
            </div>
        );
    }
    
    if (!regionalUnderstanding) {
        return (
            <div className="bg-white rounded-xl p-6 border-2 border-dashed border-gray-300 shadow-sm flex flex-col items-center justify-center text-center h-64 hover:border-indigo-400 hover:bg-indigo-50/50 transition-colors">
                <MapIcon className="w-12 h-12 text-gray-400 mb-4" />
                <h4 className="font-bold text-lg text-gray-800">Regional Understanding</h4>
                <p className="text-sm text-slate-600 max-w-sm mb-4">Generate an interactive map to visualize industrial strengths, talent pools, and logistical advantages across different sub-regions.</p>
                <button onClick={onGenerate} className="group flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all shadow-md">
                    <SparklesIcon className="w-5 h-5"/>
                    <span>Generate Strengths Map</span>
                </button>
            </div>
        );
    }

    const { mapSummary, hotspots } = regionalUnderstanding;

    if (!hotspots || hotspots.length === 0) {
        return <p>No regional hotspots were identified.</p>;
    }

    const latitudes = hotspots.map(h => h.latitude);
    const longitudes = hotspots.map(h => h.longitude);

    const minLat = Math.min(...latitudes);
    const maxLat = Math.max(...latitudes);
    const minLon = Math.min(...longitudes);
    const maxLon = Math.max(...longitudes);

    // Add padding to avoid points on the very edge
    const latRange = maxLat - minLat || 1;
    const lonRange = maxLon - minLon || 1;
    const padding = 0.1; // 10% padding

    const mapMinLat = minLat - latRange * padding;
    const mapMaxLat = maxLat + latRange * padding;
    const mapMinLon = minLon - lonRange * padding;
    const mapMaxLon = maxLon + lonRange * padding;
    
    const mapLatRange = mapMaxLat - mapMinLat;
    const mapLonRange = mapMaxLon - mapMinLon;

    const getPosition = (lat: number, lon: number) => {
        const left = mapLonRange > 0 ? ((lon - mapMinLon) / mapLonRange) * 100 : 50;
        const top = mapLatRange > 0 ? ((mapMaxLat - lat) / mapLatRange) * 100 : 50;
        return { left: `${left}%`, top: `${top}%` };
    };

    return (
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
            <div className="flex items-center mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mr-4 flex-shrink-0"><MapIcon className="w-6 h-6" /></div>
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Regional Strengths Map</h3>
                </div>
            </div>
            <p className="text-sm text-slate-600 mb-6 pl-14">{mapSummary}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pl-14">
                 <div className="md:col-span-2 command-center-map h-96">
                    <div className="map-grid"></div>
                    <div className="map-pulse-ring" style={{ animationDelay: '0s' }}></div>
                    <div className="map-pulse-ring" style={{ animationDelay: '2s' }}></div>
                     {hotspots.map(hotspot => {
                         const { left, top } = getPosition(hotspot.latitude, hotspot.longitude);
                         return (
                             <div 
                                key={hotspot.regionName} 
                                className={`map-pin group ${hoveredHotspot === hotspot.regionName ? 'active' : ''}`}
                                style={{ left, top }}
                                onMouseEnter={() => setHoveredHotspot(hotspot.regionName)}
                                onMouseLeave={() => setHoveredHotspot(null)}
                            >
                                 <MapPinIcon />
                                 <div className="pin-pulse"></div>
                                 <div 
                                    className="absolute bottom-full mb-3 w-64 bg-white text-slate-800 p-4 rounded-xl text-sm shadow-2xl ring-1 ring-slate-200 opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all pointer-events-none z-20 origin-bottom"
                                    style={{ transform: 'translateX(-50%)', left: '50%' }}
                                >
                                     <h5 className="font-bold text-base mb-1 text-indigo-600">{hotspot.regionName}</h5>
                                     <p className="mb-2 text-slate-600 leading-relaxed">{hotspot.strengthSummary}</p>
                                     <p className="font-semibold text-xs text-slate-500 border-t border-slate-200 pt-2 mt-2">Key Companies: <span className="font-normal text-slate-600">{hotspot.keyCompanies.join(', ')}</span></p>
                                 </div>
                             </div>
                         );
                     })}
                </div>
                <div className="md:col-span-1 space-y-3 max-h-96 overflow-y-auto pr-2">
                     {hotspots.map(hotspot => (
                        <div 
                            key={hotspot.regionName} 
                            className={`rounded-lg p-3 transition-all border cursor-pointer ${hoveredHotspot === hotspot.regionName ? 'bg-indigo-100 border-indigo-300 shadow-md transform scale-[1.02]' : 'bg-slate-50 border-slate-200/80'}`}
                            onMouseEnter={() => setHoveredHotspot(hotspot.regionName)}
                            onMouseLeave={() => setHoveredHotspot(null)}
                        >
                            <h5 className="font-semibold text-indigo-700">{hotspot.regionName}</h5>
                            <p className="text-xs text-slate-600">{hotspot.strengthSummary}</p>
                        </div>
                     ))}
                </div>
            </div>
        </div>
    );
};

const RegionalStrategyView = ({ project, updateProject, onAddRequest, onGenerateRegionalUnderstanding, onProceed }) => {
    const [selectedTile, setSelectedTile] = useState<{ title: string; data: ReportSectionContent } | null>(null);
    const [detailedContent, setDetailedContent] = useState<any | null>(null);
    const [isDetailLoading, setIsDetailLoading] = useState(false);
    const [isPdfGenerating, setIsPdfGenerating] = useState<boolean | string>(false);

    const handleOpenDetails = async (tile: { title: string; data: ReportSectionContent }) => {
        setSelectedTile(tile);
        setIsDetailLoading(true);
        setDetailedContent(null);

        try {
            const prompt = `
                You are an API that returns a single, valid JSON object. Do not include any text, markdown, or comments before or after the JSON object.
                IMPORTANT: Use your search capabilities to find the most recent, specific, and verifiable information for the topic. For the 'citations' field, you MUST provide direct, valid URLs to the sources you used. Do not use generic placeholders.
                IMPORTANT: Ensure there are no trailing commas in any arrays or objects in the final JSON you produce.

                Given the following summary about sourcing "${project.commodity}" in "${project.region}", generate a detailed, multi-section report on the topic: "${tile.title}".

                Summary:
                "${tile.data.content}"

                Generate a JSON object with the following structure. Do NOT add trailing commas.
                {
                  "detailedOverview": "An expanded, in-depth paragraph covering the key aspects of the topic, based on the latest available data.",
                  "keyOpportunities": ["List of 3-5 specific opportunities for a company sourcing this commodity, supported by recent trends or data.", "Another opportunity."],
                  "potentialRisks": ["List of 3-5 potential risks and challenges, citing recent events or reports if applicable.", "Another risk."],
                  "strategicRecommendations": ["List of 2-3 actionable, strategic recommendations based on the analysis.", "Another recommendation."],
                  "citations": ["https://www.source-url-1.com/page", "https://www.source-url-2.com/report.pdf"]
                }
            `;
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: { tools: [{ googleSearch: {} }] },
            });

            let jsonStr = response.text.trim();
            const fenceRegex = /```(\w*)?\s*\n?([\s\S]*?)\n?\s*```/;
            const match = jsonStr.match(fenceRegex);
            if (match && match[2]) {
                jsonStr = match[2].trim();
            }
            jsonStr = jsonStr.replace(/,(?=\s*[}\]])/g, '');

            const parsedData = JSON.parse(jsonStr);

            setDetailedContent(parsedData);
        } catch (e) {
            console.error("Failed to generate detailed view:", e);
            setDetailedContent({ detailedOverview: `Failed to load detailed analysis. Showing summary:\n\n${tile.data.content}`, keyOpportunities: [], potentialRisks: [], strategicRecommendations: [], citations: [] });
        } finally {
            setIsDetailLoading(false);
        }
    };
    
    const handleCloseDetails = () => {
        setSelectedTile(null);
        setDetailedContent(null);
        setIsDetailLoading(false);
    };

    const handleDownloadPdf = async () => {
        if (!project || !project.regionalReport) return;
        setIsPdfGenerating("Initializing...");
    
        try {
            // @ts-ignore
            const { jsPDF } = window.jspdf;
            if (!jsPDF) {
                alert("PDF generation library not loaded. Please try again.");
                setIsPdfGenerating(false);
                return;
            }
        
            const doc = new jsPDF();
            const { regionalReport: report, commodity, region: projectRegion, projectName, regionalUnderstanding } = project;
        
            const reportSectionsForPdf = [
                { key: 'offsetCompliance', title: "Offset & Compliance", data: report.offsetCompliance },
                { key: 'geopoliticalEconomic', title: "Geopolitical & Economic", data: report.geopoliticalEconomic },
                { key: 'governmentIncentives', title: "Government Incentives", data: report.governmentIncentives },
                { key: 'industrialStrength', title: "Industrial Strength", data: report.industrialStrength },
                { key: 'laborTalent', title: "Labor & Talent", data: report.laborTalent },
                { key: 'cybersecurityReadiness', title: "Cybersecurity Readiness", data: report.cybersecurityReadiness },
                { key: 'sustainabilitySignals', title: "Sustainability & ESG", data: report.sustainabilitySignals },
                { key: 'chamberEcosystem', title: "Chamber & Ecosystem", data: report.chamberEcosystem },
            ];
    
            const generateSectionDetails = async (tile: { title: string; data: ReportSectionContent }) => {
                try {
                    const prompt = `
                        You are an API that returns a single, valid JSON object. Do not include any text, markdown, or comments.
                        IMPORTANT: Use your search capabilities to find the most recent, specific, and verifiable information for the topic. For the 'citations' field, you MUST provide direct, valid URLs to the sources you used.
                        Given the following summary about sourcing "${commodity}" in "${projectRegion}", generate a detailed, multi-section report on the topic: "${tile.title}".
                        Summary: "${tile.data.content}"
                        Generate a JSON object with the following structure:
                        {
                          "detailedOverview": "An expanded, in-depth paragraph covering the key aspects of the topic.",
                          "keyOpportunities": ["A list of 3-5 specific opportunities.", "Another opportunity."],
                          "potentialRisks": ["A list of 3-5 potential risks and challenges.", "Another risk."],
                          "strategicRecommendations": ["A list of 2-3 actionable, strategic recommendations.", "Another recommendation."],
                          "citations": ["https://www.source-url-1.com/page", "https://www.source-url-2.com/report.pdf"]
                        }`;
                    const response = await ai.models.generateContent({
                        model: "gemini-2.5-flash",
                        contents: prompt,
                        config: { tools: [{ googleSearch: {} }] },
                    });
                    let jsonStr = response.text.trim();
                    const fenceRegex = /```(\w*)?\s*\n?([\s\S]*?)\n?\s*```/;
                    const match = jsonStr.match(fenceRegex);
                    if (match && match[2]) {
                        jsonStr = match[2].trim();
                    }
                     jsonStr = jsonStr.replace(/,(?=\s*[}\]])/g, '');
                    return { title: tile.title, details: JSON.parse(jsonStr) };
                } catch (error) {
                    console.error(`Failed to generate details for ${tile.title}:`, error);
                    return {
                        title: tile.title,
                        details: {
                            detailedOverview: `AI analysis failed. Original summary: ${tile.data.content}`,
                            keyOpportunities: [], potentialRisks: [], strategicRecommendations: [], citations: []
                        }
                    };
                }
            };
        
            const MARGIN = 20;
            const PAGE_WIDTH = doc.internal.pageSize.getWidth();
            const PAGE_HEIGHT = doc.internal.pageSize.getHeight();
            const CONTENT_WIDTH = PAGE_WIDTH - (MARGIN * 2);
            let yPos = MARGIN;
        
            const checkPageBreak = (requiredSpace = 20) => {
                if (yPos + requiredSpace > PAGE_HEIGHT - MARGIN) {
                    doc.addPage();
                    yPos = MARGIN;
                }
            };
        
            // Title Page
            doc.setFontSize(28).setFont("helvetica", "bold").text("Regional Strategy Report", PAGE_WIDTH / 2, yPos + 20, { align: 'center' });
            yPos += 40;
            doc.setFontSize(16).setFont("helvetica", "normal");
            doc.text(`Project: ${projectName}`, PAGE_WIDTH / 2, yPos, { align: 'center' });
            yPos += 10;
            doc.text(`Region: ${projectRegion}`, PAGE_WIDTH / 2, yPos, { align: 'center' });
            yPos += 10;
            doc.text(`Date: ${new Date().toLocaleDateString()}`, PAGE_WIDTH / 2, yPos, { align: 'center' });
            doc.text(`Report Version: ${report.version}`, PAGE_WIDTH / 2, yPos + 10, { align: 'center' });
        
            // Executive Summary Page
            doc.addPage();
            yPos = MARGIN;
            doc.setFontSize(22).setFont("helvetica", "bold").text("Executive Summary", MARGIN, yPos);
            yPos += 15;
        
            doc.setFontSize(14).setFont("helvetica", "bold").text("Overview", MARGIN, yPos);
            yPos += 8;
            doc.setFontSize(11).setFont("helvetica", "normal");
            let textLines = doc.splitTextToSize(report.executiveSummary.overview, CONTENT_WIDTH);
            doc.text(textLines, MARGIN, yPos);
            yPos += textLines.length * 5 + 10;
        
            checkPageBreak();
            doc.setFontSize(14).setFont("helvetica", "bold").text("Key Findings", MARGIN, yPos);
            yPos += 8;
            doc.setFontSize(11).setFont("helvetica", "normal");
            report.executiveSummary.keyFindings.forEach(finding => {
                checkPageBreak(10);
                textLines = doc.splitTextToSize(`• ${finding}`, CONTENT_WIDTH - 5);
                doc.text(textLines, MARGIN + 5, yPos);
                yPos += textLines.length * 5 + 3;
            });
    
            // Regional Strengths Map Page
            if (regionalUnderstanding) {
                const { mapSummary, hotspots } = regionalUnderstanding;
                doc.addPage();
                yPos = MARGIN;
                doc.setFontSize(22).setFont("helvetica", "bold").text("Regional Strengths Map", MARGIN, yPos);
                yPos += 15;
            
                doc.setFontSize(11).setFont("helvetica", "normal");
                textLines = doc.splitTextToSize(mapSummary, CONTENT_WIDTH);
                doc.text(textLines, MARGIN, yPos);
                yPos += textLines.length * 5 + 10;
                
                if (hotspots && hotspots.length > 0) {
                    checkPageBreak(120);
                    const mapBoxY = yPos;
                    const mapBoxHeight = 80;
                    doc.setFillColor(248, 250, 252); // slate-50
                    doc.rect(MARGIN, mapBoxY, CONTENT_WIDTH, mapBoxHeight, 'F');
                    
                    const latitudes = hotspots.map(h => h.latitude);
                    const longitudes = hotspots.map(h => h.longitude);
                    const minLat = Math.min(...latitudes), maxLat = Math.max(...latitudes);
                    const minLon = Math.min(...longitudes), maxLon = Math.max(...longitudes);
                    const latRange = maxLat - minLat || 1;
                    const lonRange = maxLon - minLon || 1;
                    const PADDING_X = 15;
                    const PADDING_Y = 10;
            
                    const getPdfPosition = (lat: number, lon: number) => {
                        const x = MARGIN + PADDING_X + (lonRange > 0 ? ((lon - minLon) / lonRange) * (CONTENT_WIDTH - PADDING_X * 2) : (CONTENT_WIDTH - PADDING_X * 2) / 2);
                        const y = mapBoxY + PADDING_Y + (latRange > 0 ? ((maxLat - lat) / latRange) * (mapBoxHeight - PADDING_Y * 2) : (mapBoxHeight - PADDING_Y * 2) / 2);
                        return { x, y };
                    };
            
                    hotspots.forEach(hotspot => {
                        const { x, y } = getPdfPosition(hotspot.latitude, hotspot.longitude);
                        doc.setFillColor(79, 70, 229); // indigo-600
                        doc.circle(x, y, 2.5, 'F');
                        doc.setFontSize(8).setFont("helvetica", "normal").text(hotspot.regionName, x + 4, y + 2);
                    });
            
                    yPos += mapBoxHeight + 10;
            
                    doc.setFontSize(14).setFont("helvetica", "bold").text("Identified Hotspots", MARGIN, yPos);
                    yPos += 8;
                    hotspots.forEach(hotspot => {
                        checkPageBreak(25);
                        doc.setFontSize(11).setFont("helvetica", "bold").text(hotspot.regionName, MARGIN, yPos);
                        yPos += 5;
                        doc.setFontSize(10).setFont("helvetica", "normal");
                        textLines = doc.splitTextToSize(hotspot.strengthSummary, CONTENT_WIDTH);
                        doc.text(textLines, MARGIN, yPos);
                        yPos += textLines.length * 4 + 2;
                        doc.setFontSize(9).setFont("helvetica", "italic").setTextColor(100, 116, 139);
                        textLines = doc.splitTextToSize(`Key Companies: ${hotspot.keyCompanies.join(', ')}`, CONTENT_WIDTH);
                        doc.text(textLines, MARGIN, yPos);
                        yPos += textLines.length * 4 + 6;
                        doc.setTextColor(0, 0, 0);
                    });
                }
            }
        
            // Concurrently generate detailed sections for the PDF
            setIsPdfGenerating(`Analyzing all sections...`);
            const allSectionDetails = await Promise.all(reportSectionsForPdf.map(generateSectionDetails));
    
            // Detailed Sections
            for (const section of allSectionDetails) {
                doc.addPage();
                yPos = MARGIN;
                doc.setFontSize(18).setFont("helvetica", "bold").text(section.title, MARGIN, yPos);
                yPos += 12;
        
                const { detailedOverview, keyOpportunities, potentialRisks, strategicRecommendations, citations } = section.details;
        
                if (detailedOverview) {
                    doc.setFontSize(14).setFont("helvetica", "bold").text("Detailed Overview", MARGIN, yPos);
                    yPos += 8;
                    doc.setFontSize(11).setFont("helvetica", "normal");
                    textLines = doc.splitTextToSize(detailedOverview, CONTENT_WIDTH);
                    doc.text(textLines, MARGIN, yPos);
                    yPos += textLines.length * 5 + 10;
                }
        
                const renderList = (title: string, items: string[]) => {
                    if (!items || items.length === 0) return;
                    checkPageBreak(15 + items.length * 10);
                    doc.setFontSize(14).setFont("helvetica", "bold").text(title, MARGIN, yPos);
                    yPos += 8;
                    doc.setFontSize(11).setFont("helvetica", "normal");
                    items.forEach(item => {
                        checkPageBreak(10);
                        textLines = doc.splitTextToSize(`• ${item}`, CONTENT_WIDTH - 5);
                        doc.text(textLines, MARGIN + 5, yPos);
                        yPos += textLines.length * 5 + 3;
                    });
                    yPos += 5;
                };
    
                const renderCitations = (items: string[]) => {
                    if (!items || items.length === 0) return;
                    checkPageBreak(15 + items.length * 5);
                    yPos += 5;
                    doc.setFontSize(12).setFont("helvetica", "bold").text("Sources Cited", MARGIN, yPos);
                    yPos += 6;
                    doc.setFontSize(9).setFont("helvetica", "normal").setTextColor(67, 56, 202); // indigo-700
                    items.forEach(item => {
                        checkPageBreak(5);
                        let domain;
                        try {
                            domain = new URL(item).hostname;
                        } catch (e) {
                            domain = item;
                        }
                        const textToDisplay = domain.length > 80 ? domain.substring(0, 77) + '...' : domain;
                        doc.textWithLink(textToDisplay, MARGIN, yPos, { url: item });
                        yPos += 5;
                    });
                    doc.setTextColor(0, 0, 0);
                };
        
                renderList("Key Opportunities", keyOpportunities);
                renderList("Potential Risks", potentialRisks);
                renderList("Strategic Recommendations", strategicRecommendations);
                renderCitations(citations);
            }
    
            // Supplier Pool Page
            if (report.preliminarySupplierPool && report.preliminarySupplierPool.suppliers.length > 0) {
                const { summary, suppliers } = report.preliminarySupplierPool;
                doc.addPage();
                yPos = MARGIN;
                doc.setFontSize(22).setFont("helvetica", "bold").text("Initial Supplier Pool", MARGIN, yPos);
                yPos += 15;
                
                doc.setFontSize(11).setFont("helvetica", "normal");
                textLines = doc.splitTextToSize(summary, CONTENT_WIDTH);
                doc.text(textLines, MARGIN, yPos);
                yPos += textLines.length * 5 + 10;
                
                doc.setFontSize(12).setFont("helvetica", "bold").text(`Found ${suppliers.length} Potential Suppliers`, MARGIN, yPos);
                yPos += 8;
                
                doc.setFontSize(9).setFont("helvetica", "bold");
                doc.text("Supplier Name", MARGIN, yPos);
                doc.text("Capability / Notes", MARGIN + 70, yPos);
                yPos += 2;
                doc.setDrawColor(226, 232, 240).line(MARGIN, yPos, PAGE_WIDTH - MARGIN, yPos);
                yPos += 5;
            
                suppliers.forEach(supplier => {
                    const supplierDetails = [
                        supplier.capability ? `Capability: ${supplier.capability}` : '',
                        supplier.certs ? `Certs: ${supplier.certs}` : '',
                        supplier.website ? `Website: ${supplier.website}` : '',
                        supplier.sme ? `SME: Yes` : ''
                    ].filter(Boolean).join(' | ');
            
                    const nameLines = doc.splitTextToSize(supplier.name, 65);
                    const detailLines = doc.splitTextToSize(supplierDetails || 'Basic listing from initial scan.', CONTENT_WIDTH - (MARGIN + 70));
                    
                    const requiredSpace = Math.max(nameLines.length, detailLines.length) * 4 + 3;
                    checkPageBreak(requiredSpace);
                    
                    doc.setFontSize(9).setFont("helvetica", "normal");
                    doc.text(nameLines, MARGIN, yPos);
                    doc.text(detailLines, MARGIN + 70, yPos);
                    yPos += requiredSpace;
                });
            }
    
            // Information Gaps Page
            doc.addPage();
            yPos = MARGIN;
            doc.setFontSize(22).setFont("helvetica", "bold").text("Information Gaps & Recommendations", MARGIN, yPos);
            yPos += 15;
        
            doc.setFontSize(14).setFont("helvetica", "bold").text("Pending Data Uploads", MARGIN, yPos);
            yPos += 8;
            doc.setFontSize(11).setFont("helvetica", "normal");
            if(report.informationGaps.pendingUploads.length > 0) {
                report.informationGaps.pendingUploads.forEach(gap => {
                    checkPageBreak(12);
                    doc.text(`• Document: ${gap.document}`, MARGIN + 5, yPos);
                    yPos += 5;
                    doc.text(`  (Responsible: ${gap.responsibleBody})`, MARGIN + 5, yPos);
                    yPos += 7;
                });
            } else {
                doc.text("All initial information gaps have been addressed.", MARGIN, yPos);
                yPos += 10;
            }
        
            checkPageBreak(20);
            doc.setFontSize(14).setFont("helvetica", "bold").text("Final Recommendations", MARGIN, yPos);
            yPos += 8;
            doc.setFontSize(11).setFont("helvetica", "normal");
            textLines = doc.splitTextToSize(report.recommendations.content, CONTENT_WIDTH);
            doc.text(textLines, MARGIN, yPos);
            
            setIsPdfGenerating("Compiling document...");
            doc.save(`${projectName.replace(/\s/g, '_')}_Strategy_Report_v${report.version}.pdf`);
        } catch (e) {
            console.error("PDF Generation Failed:", e);
            alert("An error occurred while generating the PDF. Please check the console for details.");
        } finally {
            setIsPdfGenerating(false);
        }
    };

    if (!project || !project.regionalReport) {
        return <div className="p-8"><LoadingSpinner /> Loading report...</div>;
    }

    const { regionalReport, promptRequests } = project;
    const { executiveSummary, ...sections } = regionalReport;
    
    const reportSections = [
        { key: 'offsetCompliance', title: "Offset & Compliance", icon: <BriefcaseIcon className="w-5 h-5" /> },
        { key: 'geopoliticalEconomic', title: "Geopolitical & Economic", icon: <TrendingUpIcon className="w-5 h-5" /> },
        { key: 'governmentIncentives', title: "Government Incentives", icon: <GiftIcon className="w-5 h-5" /> },
        { key: 'industrialStrength', title: "Industrial Strength", icon: <CogIcon className="w-5 h-5" /> },
        { key: 'laborTalent', title: "Labor & Talent", icon: <UsersIcon className="w-5 h-5" /> },
        { key: 'cybersecurityReadiness', title: "Cybersecurity Readiness", icon: <ShieldCheckIcon className="w-5 h-5" /> },
        { key: 'sustainabilitySignals', title: "Sustainability & ESG", icon: <LeafIcon className="w-5 h-5" /> },
        { key: 'chamberEcosystem', title: "Chamber & Ecosystem", icon: <BuildingOfficeIcon className="w-5 h-5" /> },
    ];
    
    return (
        <div className="p-8 bg-slate-50/70">
            <header className="mb-8">
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800">Regional Intelligence Report <span className="text-lg font-medium text-indigo-600 bg-indigo-100 py-1 px-2 rounded-md">v{regionalReport.version}</span></h2>
                        <p className="text-slate-600 mt-1">Sourcing: <span className="font-semibold">{project.commodity}</span> in <span className="font-semibold">{project.region}</span></p>
                    </div>
                    <button
                        onClick={handleDownloadPdf}
                        disabled={!!isPdfGenerating}
                        className="bg-white border border-slate-300 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-100 transition-colors flex items-center shadow-sm disabled:bg-slate-200 disabled:cursor-wait"
                    >
                        {isPdfGenerating ? <LoadingSpinner className="w-5 h-5 mr-2" /> : <DocumentArrowUpIcon className="w-5 h-5 mr-2" />}
                        {typeof isPdfGenerating === 'string' ? isPdfGenerating : (isPdfGenerating ? "Generating..." : "Download PDF Report")}
                    </button>
                </div>
            </header>
            
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-6">
                <div className="flex items-center mb-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mr-4"><SparklesIcon className="w-6 h-6"/></div>
                    <h3 className="text-xl font-bold text-gray-800">Executive Summary</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pl-14">
                    <div className="md:col-span-2">
                         <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{executiveSummary.overview}</p>
                         <h5 className="font-semibold text-slate-800 mt-4 mb-2">Key Findings:</h5>
                         <ul className="space-y-2">
                             {executiveSummary.keyFindings.map((finding, idx) => (
                                 <li key={idx} className="flex items-start">
                                     <ArrowRightCircleIcon className="w-5 h-5 text-indigo-500 mr-2 mt-0.5 flex-shrink-0"/>
                                     <span className="text-slate-700">{finding}</span>
                                 </li>
                             ))}
                         </ul>
                    </div>
                    <div className="flex flex-col items-center justify-center bg-indigo-50/70 p-4 rounded-lg border border-indigo-100">
                        <DonutChart value={executiveSummary.dataCompletenessScore} />
                        <p className="font-bold text-indigo-800 mt-3 text-center">Data Completeness Score</p>
                    </div>
                </div>
            </div>

            <div className="mb-6">
                 <RegionalUnderstandingMap project={project} onGenerate={() => onGenerateRegionalUnderstanding(project.id)} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reportSections.map(({ key, title, icon }) => (
                    <ResearchTile
                        key={key}
                        icon={icon}
                        title={title}
                        data={sections[key]}
                        requests={promptRequests.filter(r => r.topic === title)}
                        onAddRequest={(query) => onAddRequest(project.id, title, query)}
                        onOpenDetails={() => handleOpenDetails({ title, data: sections[key] })}
                    />
                ))}
            </div>

            <SupplierLongListView pool={regionalReport.preliminarySupplierPool} />

            <div className="mt-10 flex justify-center">
                <button
                    onClick={() => onProceed(project.id)}
                    className="group flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all shadow-lg hover:shadow-xl"
                >
                    <span>Proceed to Provide Project Details</span>
                    <ArrowRightIcon className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </button>
            </div>

            <Modal isOpen={!!selectedTile} onClose={handleCloseDetails} title={selectedTile?.title}>
                {isDetailLoading ? (
                    <div className="flex flex-col items-center justify-center p-12 text-center">
                        <LoadingSpinner className="w-8 h-8 text-indigo-600 mb-4" />
                        <h4 className="font-bold text-lg text-gray-800">Generating Detailed Analysis</h4>
                        <p className="text-sm text-slate-600">Please wait a moment...</p>
                    </div>
                ) : detailedContent && (
                    <div className="space-y-6">
                        <div>
                            <h4 className="font-bold text-lg text-slate-800 mb-2">Detailed Overview</h4>
                            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{detailedContent.detailedOverview}</p>
                        </div>
                        {detailedContent.keyOpportunities?.length > 0 && (
                            <div>
                                <h4 className="font-bold text-lg text-slate-800 mb-2">Key Opportunities</h4>
                                <ul className="space-y-2">
                                    {detailedContent.keyOpportunities.map((item, i) => (
                                        <li key={i} className="flex items-start">
                                             <CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0"/>
                                             <span className="text-slate-700">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {detailedContent.potentialRisks?.length > 0 && (
                            <div>
                                <h4 className="font-bold text-lg text-slate-800 mb-2">Potential Risks</h4>
                                <ul className="space-y-2">
                                    {detailedContent.potentialRisks.map((item, i) => (
                                        <li key={i} className="flex items-start">
                                            <ExclamationTriangleIcon className="w-5 h-5 text-amber-500 mr-2 mt-0.5 flex-shrink-0"/>
                                            <span className="text-slate-700">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {detailedContent.strategicRecommendations?.length > 0 && (
                             <div>
                                <h4 className="font-bold text-lg text-slate-800 mb-2">Strategic Recommendations</h4>
                                <ul className="space-y-2">
                                    {detailedContent.strategicRecommendations.map((item, i) => (
                                        <li key={i} className="flex items-start">
                                             <LightBulbIcon className="w-5 h-5 text-indigo-500 mr-2 mt-0.5 flex-shrink-0"/>
                                             <span className="text-slate-700">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {detailedContent.citations?.length > 0 && (
                            <div>
                                <h4 className="font-bold text-lg text-slate-800 mb-3 mt-4">Sources Cited</h4>
                                <div className="flex flex-wrap gap-2">
                                    {detailedContent.citations.map((src, i) => <SourceLink key={i} url={src} />)}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
};

const GeneratingReportView = () => {
    const [statusText, setStatusText] = useState("Analyzing geopolitical data...");
    const statuses = [
        "Scanning industrial databases...",
        "Assessing supply chain metrics...",
        "Compiling economic indicators...",
        "Connecting global trade routes...",
        "Analyzing geopolitical data..."
    ];

    useEffect(() => {
        let index = 0;
        const intervalId = setInterval(() => {
            index = (index + 1) % statuses.length;
            setStatusText(statuses[index]);
        }, 2500);

        return () => clearInterval(intervalId);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-white text-slate-800 overflow-hidden relative animate-fade-in-sm">
             <div className="data-nexus-container mb-8">
                <div className="nexus-core"></div>
                <div className="nexus-ring nexus-ring-1">
                    <div className="data-particle p-1"></div>
                    <div className="data-particle p-2"></div>
                </div>
                <div className="nexus-ring nexus-ring-2">
                    <div className="data-particle p-3"></div>
                    <div className="data-particle p-4"></div>
                </div>
                <div className="nexus-ring nexus-ring-3">
                     <div className="data-particle p-1"></div>
                </div>
            </div>
            <div className="relative z-10">
                 <h3 className="text-2xl font-semibold text-slate-800 mb-2">Generating Intelligence Report...</h3>
                 <p className="text-slate-500 max-w-md transition-opacity duration-500">{statusText}</p>
            </div>
        </div>
    );
};

const ProjectDetailsInputView = ({ project, onAnalyze, isLoading, updateProject }: { project: Project, onAnalyze: (commodities: DetailedCommodity[], regionOverride?: string) => void, isLoading: boolean, updateProject: (updates: Partial<Project>) => void }) => {
    const [commodities, setCommodities] = useState<DetailedCommodity[]>(() => {
        if (project?.detailedCommodities && project.detailedCommodities.length > 0) {
            return project.detailedCommodities;
        }
        if (project?.commodity) {
            return [{ id: `manual-${Date.now()}`, name: project.commodity, details: project.criteria || '' }];
        }
        return [{ id: `manual-${Date.now()}`, name: '', details: '' }];
    });
    const [regionInput, setRegionInput] = useState(project?.regionalIntelligenceSkipped ? project.region : '');

    const handleCommodityChange = (index: number, field: keyof Omit<DetailedCommodity, 'id'>, value: string) => {
        const newCommodities = [...commodities];
        newCommodities[index] = { ...newCommodities[index], [field]: value };
        setCommodities(newCommodities);
        updateProject({ detailedCommodities: newCommodities });
    };

    const addCommodity = () => {
        const newCommodities = [...commodities, { id: `manual-${Date.now()}`, name: '', details: '' }];
        setCommodities(newCommodities);
        updateProject({ detailedCommodities: newCommodities });
    };

    const removeCommodity = (index: number) => {
        if (commodities.length > 1) {
            const newCommodities = commodities.filter((_, i) => i !== index);
            setCommodities(newCommodities);
            updateProject({ detailedCommodities: newCommodities });
        }
    };

    const handleSubmit = () => {
        const validCommodities = commodities.filter(c => c.name.trim() !== '');
        if (validCommodities.length > 0) {
            onAnalyze(validCommodities, project?.regionalIntelligenceSkipped ? regionInput.trim() : undefined);
        }
    };
    
    const isSubmitDisabled = isLoading || commodities.every(c => !c.name.trim()) || (project.regionalIntelligenceSkipped && !regionInput.trim());

    return (
        <div className="p-8 bg-slate-50/70 h-full overflow-y-auto">
            <header className="mb-8 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold text-slate-800">Provide Project Details</h2>
                <p className="text-slate-600 mt-1">Add the specific components you need to source. Provide as much detail as possible for the AI to find the best supplier matches.</p>
            </header>

            <div className="space-y-6 max-w-4xl mx-auto">
                {commodities.map((comm, index) => (
                    <div key={comm.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative animate-fade-in-sm">
                        {commodities.length > 1 && (
                            <button onClick={() => removeCommodity(index)} className="absolute top-3 right-3 text-slate-400 hover:text-red-500 transition-colors" aria-label="Remove component">
                                <XCircleIcon className="w-6 h-6" />
                            </button>
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="md:col-span-1">
                                <label htmlFor={`comm-name-${index}`} className="block text-sm font-medium text-slate-700 mb-1">Component Name</label>
                                <input
                                    id={`comm-name-${index}`}
                                    type="text"
                                    value={comm.name}
                                    onChange={e => handleCommodityChange(index, 'name', e.target.value)}
                                    placeholder="e.g., Aluminum Housing"
                                    className="w-full p-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label htmlFor={`comm-details-${index}`} className="block text-sm font-medium text-slate-700 mb-1">Specifications & Details</label>
                                <textarea
                                    id={`comm-details-${index}`}
                                    value={comm.details}
                                    onChange={e => handleCommodityChange(index, 'details', e.target.value)}
                                    placeholder="e.g., Material: 6061-T6 Aluminum, Finish: Anodized, Tolerances: +/- 0.05mm"
                                    rows={3}
                                    className="w-full p-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                />
                            </div>
                        </div>
                    </div>
                ))}

                <div>
                    <button onClick={addCommodity} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 py-2 px-3 rounded-md hover:bg-indigo-50 transition-colors">
                        <PlusCircleIcon className="w-5 h-5" />
                        Add Another Component
                    </button>
                </div>
                
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    {project.regionalIntelligenceSkipped ? (
                        <>
                            <label htmlFor="region-input" className="block text-sm font-medium text-slate-700 mb-1">
                                Sourcing Region <span className="text-red-500">*</span>
                            </label>
                            <p className="text-xs text-slate-500 mb-2">Since regional analysis was skipped, you must specify a sourcing region.</p>
                            <input
                                id="region-input"
                                type="text"
                                value={regionInput}
                                onChange={e => setRegionInput(e.target.value)}
                                placeholder="e.g., Poland, Mexico"
                                className="w-full md:w-1/2 p-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                required
                            />
                        </>
                    ) : (
                         <>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Sourcing Region</label>
                             <p className="text-xs text-slate-500 mb-2">The sourcing region is locked based on the Regional Intelligence report.</p>
                             <div className="w-full md:w-1/2 p-2 border border-slate-200 rounded-md bg-slate-100 text-slate-700 font-semibold">
                                 {project.region}
                             </div>
                         </>
                    )}
                </div>
            </div>

            <div className="mt-10 flex justify-center">
                <button
                    onClick={handleSubmit}
                    disabled={isSubmitDisabled}
                    className="group flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all shadow-lg hover:shadow-xl disabled:bg-slate-400 disabled:cursor-not-allowed"
                >
                    {isLoading ? <LoadingSpinner className="w-5 h-5" /> : <SparklesIcon className="w-5 h-5" />}
                    <span>Analyze Details & Find Suppliers</span>
                </button>
            </div>
        </div>
    );
};

const SupplierStrategyView = ({ project, onProceed }) => {
    const { suppliers, detailedCommodities } = project;
    
    const groupedSuppliers = detailedCommodities.map(commodity => ({
        ...commodity,
        suppliers: suppliers.filter(s => s.commodityId === commodity.id)
    }));

    if (suppliers.length === 0) {
        return (
             <div className="p-8 text-center">
                <ExclamationTriangleIcon className="w-12 h-12 mx-auto text-amber-500"/>
                <h3 className="text-xl font-bold mt-4">No Suppliers Found</h3>
                <p className="text-slate-600">The AI could not match any suppliers to your project details. You may want to go back and broaden your criteria.</p>
            </div>
        )
    }

    return (
        <div className="p-8 bg-slate-50/70 h-full overflow-y-auto">
            <header className="mb-8 max-w-6xl mx-auto">
                <h2 className="text-3xl font-bold text-slate-800">Supplier Strategy</h2>
                <p className="text-slate-600 mt-1">The AI has matched potential suppliers to your specified components. Review the list before configuring the final scoring and verification.</p>
            </header>
            
            <div className="space-y-8 max-w-6xl mx-auto">
                {groupedSuppliers.map(group => (
                    <div key={group.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm animate-fade-in-sm">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0"><CogIcon className="w-6 h-6"/></div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">{group.name}</h3>
                                <p className="text-sm text-slate-500">{group.suppliers.length} suppliers matched</p>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Supplier</th>
                                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">AI-Identified Capability</th>
                                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Certs</th>
                                        <th scope="col" className="px-4 py-2 text-center text-xs font-medium text-slate-500 uppercase tracking-wider">SME</th>
                                        <th scope="col" className="px-4 py-2 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Prelim. Score</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {group.suppliers.map(supplier => (
                                        <tr key={supplier.id}>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="font-medium text-slate-800">{supplier.name}</div>
                                                {supplier.website && <a href={supplier.website} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline">{supplier.website}</a>}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-slate-600 max-w-xs truncate" title={supplier.capability}>{supplier.capability}</td>
                                            <td className="px-4 py-3 text-sm text-slate-500">{supplier.documents.map(d => d.name).join(', ') || 'N/A'}</td>
                                            <td className="px-4 py-3 text-center">{supplier.sme ? <CheckCircleIcon className="w-5 h-5 text-green-500 mx-auto"/> : <span className="text-slate-400">-</span>}</td>
                                            <td className="px-4 py-3 text-right font-semibold text-slate-700">{supplier.preliminaryScore}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}
            </div>

             <div className="mt-10 flex justify-center">
                <button
                    onClick={onProceed}
                    className="group flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all shadow-lg hover:shadow-xl"
                >
                    <span>Proceed to Configuration</span>
                    <ArrowRightIcon className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </button>
            </div>
        </div>
    );
};

const EditableCriterionLabel = ({ weight, onUpdateLabel, onKeyDown }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [label, setLabel] = useState(weight.label);
    const inputRef = React.useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isEditing]);
    
    const handleSave = () => {
        if (label.trim()) {
            onUpdateLabel(weight.id, label);
        } else {
            setLabel(weight.label); // revert if empty
        }
        setIsEditing(false);
    };

    if (isEditing) {
        return (
            <input
                ref={inputRef}
                type="text"
                value={label}
                onChange={e => setLabel(e.target.value)}
                onBlur={handleSave}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSave();
                    if (e.key === 'Escape') setIsEditing(false);
                    onKeyDown(e);
                }}
                className="font-semibold text-slate-800 bg-white border border-indigo-300 rounded-md p-1 -m-1 w-full"
            />
        );
    }
    
    return (
        <div className="flex items-center gap-2 group w-full" onClick={() => setIsEditing(true)}>
            <span className="font-semibold text-slate-800 flex-1">{weight.label}</span>
            <PencilIcon className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    );
};


const ConfigurationView = ({ project, updateProject, onGenerateConfigDefinitions, onStartVerification }) => {
    const [weights, setWeights] = useState<ScoringWeight[]>(project.scoringWeights);
    
    useEffect(() => {
        const hasMissingDefs = project.scoringWeights.some(w => !w.id.startsWith('custom-') && !w.definition);
        if (hasMissingDefs) {
            onGenerateConfigDefinitions();
        }
    }, [project.id]);

    const handleWeightChange = (id: string, value: number) => {
        const newWeights = weights.map(w => w.id === id ? { ...w, value } : w);
        setWeights(newWeights);
    };

    const applyWeightChangesAndProceed = () => {
        updateProject({ scoringWeights: weights, stage: WorkflowStep.SHORTLISTING_AGENT });
    };

    const addCustomCriterion = () => {
        const newCriterion: ScoringWeight = {
            id: `custom-${Date.now()}`,
            label: 'New Custom Criterion',
            value: 10,
            definition: 'A custom criterion defined by the user.'
        };
        setWeights([...weights, newCriterion]);
    };

    const updateCustomLabel = (id: string, newLabel: string) => {
        const newWeights = weights.map(w => w.id === id ? { ...w, label: newLabel } : w);
        setWeights(newWeights);
    }
    
    const removeCriterion = (id: string) => {
        const newWeights = weights.filter(w => w.id !== id);
        setWeights(newWeights);
    };

    const totalWeight = weights.reduce((sum, w) => sum + w.value, 0);

    return (
        <div className="p-8 bg-slate-50/70 h-full overflow-y-auto">
            <header className="mb-8 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold text-slate-800">Configuration & Scoring Weights</h2>
                <p className="text-slate-600 mt-1">Adjust the importance of each criterion for the final supplier score. The AI will prioritize its verification tasks based on these weights.</p>
            </header>
            
            <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                    {weights.map((weight) => (
                        <div key={weight.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm animate-fade-in-sm">
                            <div className="flex justify-between items-start gap-4">
                                <div className="flex-1">
                                     {weight.id.startsWith('custom-') ? (
                                        <EditableCriterionLabel weight={weight} onUpdateLabel={updateCustomLabel} onKeyDown={(e) => e.stopPropagation()}/>
                                     ) : (
                                        <span className="font-semibold text-slate-800">{weight.label}</span>
                                     )}
                                     <p className="text-xs text-slate-500 mt-1 pr-2">
                                        {weight.definition ? weight.definition : <span className="animate-pulse">Generating definition...</span>}
                                     </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-lg font-bold text-indigo-600 w-12 text-right">{weight.value}%</span>
                                    {weight.id.startsWith('custom-') && (
                                        <button onClick={() => removeCriterion(weight.id)} className="text-slate-400 hover:text-red-500">
                                            <XCircleIcon className="w-5 h-5"/>
                                        </button>
                                    )}
                                </div>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={weight.value}
                                onChange={(e) => handleWeightChange(weight.id, parseInt(e.target.value))}
                                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer mt-3"
                                style={{ accentColor: '#4f46e5' }}
                            />
                        </div>
                    ))}
                    <button onClick={addCustomCriterion} className="w-full text-sm font-semibold text-indigo-600 hover:text-indigo-800 flex items-center justify-center gap-2 py-3 px-3 rounded-lg border-2 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50 transition-colors">
                        <PlusCircleIcon className="w-5 h-5" />
                        Add Custom Scoring Criterion
                    </button>
                </div>
                <div className="lg:col-span-1">
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm sticky top-8 text-center">
                        <h4 className="font-bold text-slate-800">Total Weight</h4>
                        <p className={`text-5xl font-bold my-3 transition-colors ${totalWeight === 100 ? 'text-green-500' : 'text-amber-500'}`}>
                            {totalWeight}%
                        </p>
                        {totalWeight !== 100 && (
                            <p className="text-xs text-amber-600 bg-amber-100 p-2 rounded-md">
                                Weights should add up to 100% for accurate scoring.
                            </p>
                        )}
                        <p className="text-xs text-slate-500 mt-3">
                            Click below to save these weights and start the final verification process.
                        </p>
                        <button
                            onClick={applyWeightChangesAndProceed}
                            className="mt-4 w-full group flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all shadow-lg hover:shadow-xl"
                        >
                            <SparklesIcon className="w-5 h-5"/>
                            <span>Start AI Verification</span>
                            <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CriterionStatusIcon = ({ status }: { status: 'Verified' | 'Not Verified' | 'Pending' }) => {
    return (
      <>
        {status === 'Verified' && (
          <span title="Verified">
            <CheckCircleIcon className="w-5 h-5 text-green-500" />
          </span>
        )}
        {status === 'Pending' && (
          <span title="Pending Verification">
            <ClockIcon className="w-5 h-5 text-amber-500" />
          </span>
        )}
        {status === 'Not Verified' && (
           <span title="Not Verified">
             <XCircleIcon className="w-5 h-5 text-slate-400" />
           </span>
        )}
      </>
    );
};

const getCriterionStatus = (supplier: Supplier, criterionId: string): 'Verified' | 'Not Verified' | 'Pending' => {
    switch (criterionId) {
        case 'certification': return supplier.documents.length > 0 ? 'Verified' : 'Not Verified';
        case 'sme': return 'Verified'; // This is known upfront
        case 'cyber': return supplier.cyberReadyStatus === 'Ready' ? 'Verified' : 'Pending';
        case 'financial': return supplier.financialViability === 'Verified' ? 'Verified' : 'Pending';
        case 'export': return supplier.exportHistory;
        case 'chamber': return supplier.chamberAffiliation !== 'N/A' ? 'Verified' : 'Pending';
        default:
            if (criterionId.startsWith('custom-')) {
                return supplier.customVerifications?.[criterionId] || 'Pending';
            }
            return 'Pending';
    }
};

const ShortlistingAgentView = ({ project }: { project: Project }) => {
    const { suppliers, activeVerificationTask, scoringWeights } = project;
    
    return (
        <div className="p-8 bg-slate-50/70 h-full overflow-y-auto">
            <header className="mb-6 max-w-6xl mx-auto">
                <h2 className="text-3xl font-bold text-slate-800">AI Verification & Shortlist</h2>
                <p className="text-slate-600 mt-1">The AI agent is now verifying data points for each supplier based on your configured priorities. Scores and ranks will update in real-time.</p>
            </header>

            {activeVerificationTask && (
                <div className="max-w-6xl mx-auto mb-6 bg-white border-2 border-dashed border-indigo-300 p-4 rounded-xl shadow-lg animate-pulse">
                    <div className="flex items-center gap-4">
                        <LoadingSpinner className="w-8 h-8 text-indigo-600 flex-shrink-0"/>
                        <div>
                            <p className="text-sm text-slate-500">Current Task:</p>
                            <p className="font-bold text-lg text-slate-800">
                                Verifying "{activeVerificationTask.criterionLabel}" for "{activeVerificationTask.supplierName}"
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-6xl mx-auto bg-white p-5 rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th scope="col" className="w-12 px-4 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider">#</th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Supplier</th>
                            {scoringWeights.map(w => (
                                <th key={w.id} scope="col" className="px-3 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider" title={w.label}>
                                    <span className="truncate block">{w.label}</span>
                                </th>
                            ))}
                             <th scope="col" className="w-24 px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Score</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {suppliers.map((supplier, index) => (
                            <tr key={supplier.id} className={`${activeVerificationTask?.supplierId === supplier.id ? 'bg-indigo-50' : ''} transition-colors`}>
                                <td className="px-4 py-3 text-center font-bold text-lg text-slate-400">{index + 1}</td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="font-medium text-slate-800">{supplier.name}</div>
                                    <div className="text-xs text-slate-500">{supplier.country}</div>
                                </td>
                                {scoringWeights.map(w => (
                                    <td key={w.id} className="px-3 py-3 text-center">
                                        <div className="flex justify-center">
                                            <CriterionStatusIcon status={getCriterionStatus(supplier, w.id)} />
                                        </div>
                                    </td>
                                ))}
                                <td className="px-4 py-3 text-right">
                                    <span className="text-xl font-bold text-indigo-700">{supplier.score}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const CompleteView = ({ project, onExit }: { project: Project, onExit: () => void }) => {
    const { suppliers, projectName, commodity, region, scoringWeights } = project;
    const [expandedSupplier, setExpandedSupplier] = useState<string | null>(null);

    const handleDownloadPdf = () => {
        // @ts-ignore
        const { jsPDF } = window.jspdf;
        if (!jsPDF) { alert("PDF library not loaded."); return; }
        const doc = new jsPDF();
        
        const MARGIN = 15;
        const PAGE_WIDTH = doc.internal.pageSize.getWidth();
        const CONTENT_WIDTH = PAGE_WIDTH - (MARGIN * 2);
        let yPos = MARGIN;

        const checkPageBreak = (requiredSpace = 20) => {
            if (yPos + requiredSpace > doc.internal.pageSize.getHeight() - MARGIN) {
                doc.addPage();
                yPos = MARGIN;
            }
        };
        
        // Title
        doc.setFontSize(24).setFont("helvetica", "bold").text("Final Supplier Shortlist", PAGE_WIDTH / 2, yPos + 5, { align: 'center' });
        yPos += 15;
        doc.setFontSize(14).setFont("helvetica", "normal");
        doc.text(`Project: ${projectName} (${commodity})`, PAGE_WIDTH / 2, yPos, { align: 'center' });
        yPos += 8;
        doc.text(`Region: ${region}`, PAGE_WIDTH / 2, yPos, { align: 'center' });
        yPos += 15;
        
        // Main Content
        suppliers.forEach((supplier, index) => {
            checkPageBreak(50);
            doc.setFillColor(248, 250, 252).rect(MARGIN, yPos, CONTENT_WIDTH, 12, 'F');
            doc.setFontSize(16).setFont("helvetica", "bold").setTextColor(18, 24, 40);
            doc.text(`${index + 1}. ${supplier.name}`, MARGIN + 5, yPos + 8);
            
            doc.setFontSize(22).setFont("helvetica", "bold").setTextColor(79, 70, 229);
            doc.text(`${supplier.score}`, PAGE_WIDTH - MARGIN - 5, yPos + 8, { align: 'right' });
            yPos += 12;
            
            yPos += 5;
            
            doc.setFontSize(10).setTextColor(0, 0, 0).setFont("helvetica", "normal");
            doc.text(`Country: ${supplier.country}`, MARGIN + 2, yPos);
            if (supplier.website) {
                 doc.textWithLink(supplier.website, MARGIN + 50, yPos, { url: supplier.website });
            }
            yPos += 8;
            
            // Criteria
            let xPos = MARGIN + 2;
            scoringWeights.forEach(weight => {
                const status = getCriterionStatus(supplier, weight.id);
                const isVerified = status === 'Verified';
                
                doc.setFontSize(9);
                const text = `${isVerified ? '✓' : '✗'} ${weight.label}`;
                const textWidth = doc.getTextWidth(text) + 8;
                
                if (xPos + textWidth > PAGE_WIDTH - MARGIN) {
                    yPos += 7;
                    xPos = MARGIN + 2;
                }
                
                checkPageBreak(10);
                doc.setFillColor(isVerified ? '#ecfdf5' : '#f1f5f9').setDrawColor(isVerified ? '#d1fae5' : '#e2e8f0');
                doc.setTextColor(isVerified ? '#065f46' : '#475569');
                doc.roundedRect(xPos, yPos, textWidth, 6, 3, 3, 'FD');
                doc.text(text, xPos + 4, yPos + 4);
                
                xPos += textWidth + 4;
            });
            yPos += 15;
        });

        doc.save(`Supplier_Shortlist_${projectName.replace(/\s/g, '_')}.pdf`);
    };

    return (
        <div className="p-8 bg-slate-50/70 h-full overflow-y-auto">
             <header className="mb-8 max-w-6xl mx-auto flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Final Report & Shortlist</h2>
                    <p className="text-slate-600 mt-1">Verification is complete. Review the final ranked list of suppliers below.</p>
                </div>
                <button
                    onClick={handleDownloadPdf}
                    className="bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors flex items-center shadow-md"
                >
                    <DocumentArrowUpIcon className="w-5 h-5 mr-2" />
                    Download Final Report
                </button>
            </header>
            
            <div className="max-w-6xl mx-auto space-y-4">
                {suppliers.map((supplier, index) => (
                    <div key={supplier.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 animate-fade-in-sm">
                        <div className="flex items-center gap-4 cursor-pointer" onClick={() => setExpandedSupplier(expandedSupplier === supplier.id ? null : supplier.id)}>
                            <div className="text-2xl font-bold text-slate-400 w-8 text-center">{index + 1}</div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-slate-800">{supplier.name}</h3>
                                <p className="text-sm text-slate-500">{supplier.country}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-slate-500 font-semibold">FINAL SCORE</p>
                                <p className="text-4xl font-bold text-indigo-600">{supplier.score}</p>
                            </div>
                        </div>
                        {expandedSupplier === supplier.id && (
                            <div className="mt-4 pt-4 border-t border-slate-200/80 pl-12">
                                <h4 className="font-semibold mb-2 text-slate-700">Verified Details</h4>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3 text-sm">
                                    {scoringWeights.map(weight => (
                                        <div key={weight.id} className="flex items-center gap-2">
                                            <CriterionStatusIcon status={getCriterionStatus(supplier, weight.id)} />
                                            <span>{weight.label}</span>
                                        </div>
                                    ))}
                                </div>
                                 {supplier.website && (
                                    <div className="mt-3">
                                        <a href={supplier.website} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline flex items-center gap-1.5 text-sm">
                                            <LinkIcon className="w-4 h-4" />
                                            Visit Website
                                        </a>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
            
            <div className="mt-10 flex justify-center">
                 <button onClick={onExit} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
                    &larr; Back to Dashboard
                </button>
            </div>
        </div>
    );
};


export const ProjectWorkspace = ({ project, onInitiateProject, updateProject, onAddResearchRequest, onAnalyzeProjectDetails, addMessage, onGenerateConfigDefinitions, onGenerateRegionalUnderstanding, onSkipToDetails, onProceed, onExit }) => {
    if (!project) {
        return (
            <div className="flex items-center justify-center h-full">
                <LoadingSpinner className="w-8 h-8 text-indigo-600" />
            </div>
        );
    }
    
    switch (project.stage) {
        case WorkflowStep.FORM_INPUT:
            return (
                <FormInputView 
                    onStart={(commodity, region, criteria) => onInitiateProject(project.id, commodity, region, criteria)}
                    onSkip={(commodity, region, criteria) => onSkipToDetails(project.id, commodity, region, criteria)}
                    error={project.error}
                    isLoading={project.isLoading}
                />
            );
        case WorkflowStep.REGIONAL_INTELLIGENCE:
            if (project.isLoading && !project.regionalReport) {
                return <GeneratingReportView />;
            }
            return (
                <RegionalStrategyView 
                    project={project}
                    updateProject={(updates) => updateProject(project.id, updates)}
                    onAddRequest={onAddResearchRequest}
                    onGenerateRegionalUnderstanding={onGenerateRegionalUnderstanding}
                    onProceed={onProceed}
                />
            );
        case WorkflowStep.PROJECT_DETAILS_INPUT:
            return (
                <ProjectDetailsInputView 
                    project={project} 
                    onAnalyze={(commodities, regionOverride) => onAnalyzeProjectDetails(project.id, commodities, regionOverride)}
                    isLoading={project.isLoading}
                    updateProject={(updates) => updateProject(project.id, updates)}
                />
            );
        case WorkflowStep.PROJECT_STRATEGY:
            return (
                <SupplierStrategyView
                    project={project}
                    onProceed={() => updateProject(project.id, { stage: WorkflowStep.CONFIGURATION })}
                />
            );
        case WorkflowStep.CONFIGURATION:
            return (
                <ConfigurationView
                    project={project}
                    updateProject={(updates) => updateProject(project.id, updates)}
                    onGenerateConfigDefinitions={() => onGenerateConfigDefinitions(project.id)}
                    onStartVerification={() => updateProject(project.id, { stage: WorkflowStep.SHORTLISTING_AGENT })}
                />
            );
        case WorkflowStep.SHORTLISTING_AGENT:
             return <ShortlistingAgentView project={project} />;
        case WorkflowStep.COMPLETE:
            return <CompleteView project={project} onExit={onExit} />;
        default:
            return <div className="p-8">Error: Unknown project stage.</div>;
    }
};

const MAP_WIDTH = 3000;
const MAP_HEIGHT = 2200;
const centerX = MAP_WIDTH / 2;
const centerY = MAP_HEIGHT / 2;
const SUPPLIER_STATUSES = ['Live', 'Invited', 'Awaiting Information', 'Under Review', 'Verified'];

const generateInitialNetworkData = () => {
    // Helper to create suppliers and a cluster
    const createSupplierCluster = (idPrefix: string, namePrefix: string, location: string, count: number, connectionsTo: { coords: { x: number, y: number } }, initialSuppliers: { name: string, capability: string }[] = []) => {
        const suppliers = Array.from({ length: count }, (_, i) => {
            const isInitial = i < initialSuppliers.length;
            const name = isInitial ? initialSuppliers[i].name : `${namePrefix} #${i + 1}`;
            const capability = isInitial ? initialSuppliers[i].capability : `Specializes in ${['Automation', 'Logistics', 'Component Mfg', 'Raw Materials'][i % 4]}`;
            const status = SUPPLIER_STATUSES[i % SUPPLIER_STATUSES.length];

            const pendingRequests = [];
            if (status === 'Awaiting Information' || (i % 7 === 0 && !isInitial)) {
                pendingRequests.push({ id: `sup-req-${idPrefix}-${i}`, text: 'Awaiting capability matrix submission', status: 'Pending' });
            }
            if (status === 'Under Review' || (i % 5 === 0 && !isInitial)) {
                pendingRequests.push({ id: `sup-fin-req-${idPrefix}-${i}`, text: 'Financials under 3rd party review', status: 'Pending' });
            }

            return {
                id: `supplier_${idPrefix}_${i}`,
                name,
                capability,
                location,
                tier: isInitial ? `Tier 1` : `Tier ${(i % 3) + 1}`,
                employees: isInitial ? 10000 + (i * 2300 % 40000) : 50 + (i * 17 % 200),
                status,
                contact: `procurement+${name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g,'')}@supplier.co.${idPrefix}`,
                pendingRequests,
            };
        });
        const statusSummary = suppliers.reduce((acc: Record<string, number>, supplier) => {
            acc[supplier.status] = (acc[supplier.status] || 0) + 1;
            return acc;
        }, {});
        const clusterId = `cluster_${idPrefix}`;
        const clusterNode = {
            id: clusterId, name: `${count} Suppliers`, type: 'Supplier Cluster', tier: 2,
            coords: { x: connectionsTo.coords.x + 200, y: connectionsTo.coords.y + 120 },
            connections: [],
            description: `A cluster of ${count} potential suppliers in ${location}.`,
            suppliers, statusSummary
        };
        return { clusterNode, clusterId };
    };

    const baseNodes = [
      { id: 'levelplane', name: 'Levelplane AI Core', type: 'Central Hub', tier: 5, coords: { x: centerX, y: centerY }, connections: ['usa', 'germany', 'vietnam', 'uk'], description: 'The central AI-powered engine connecting and analyzing the global sourcing network.' },
      { id: 'usa', name: 'United States', type: 'Country', tier: 4, coords: { x: centerX + 600, y: centerY }, connections: ['us_chamber', 'nist', 'duns'], description: 'A major hub for aerospace, defense, and high-tech manufacturing.' },
      { id: 'germany', name: 'Germany', type: 'Country', tier: 4, coords: { x: centerX - 300, y: centerY - 520 }, connections: ['vdma'], description: 'A world leader in industrial engineering, automotive, and machinery.' },
      { id: 'vietnam', name: 'Vietnam', type: 'Country', tier: 4, coords: { x: centerX - 300, y: centerY + 520 }, connections: ['vcci'], description: 'A rapidly growing manufacturing hub for electronics, textiles, and furniture.' },
    ];

    const usChamberNode = { id: 'us_chamber', name: 'U.S. Chamber', type: 'Chamber', tier: 3, coords: { x: centerX + 600 + 180, y: centerY - 140 }, connections: [], description: 'Primary data source for U.S. economic activity and business sentiment.', status: 'Live', pendingRequests: [{ id: 'us-req1', text: 'Q3 economic forecast update', status: 'Pending' }] };
    const { clusterNode: usCluster, clusterId: usClusterId } = createSupplierCluster('us', 'US Supplier', 'USA', 35, usChamberNode, [{ name: 'Lockheed Martin', capability: 'Aerospace & Defense' }, { name: 'Boeing', capability: 'Commercial & Defense Aviation' }]);
    usChamberNode.connections.push(usClusterId);
    usCluster.coords = {x: usChamberNode.coords.x + 140, y: usChamberNode.coords.y + 60};

    const vdmaNode = { id: 'vdma', name: 'VDMA', type: 'Industry Association', tier: 3, coords: { x: centerX - 300 - 100, y: centerY - 520 - 200 }, connections: [], description: 'Represents over 3,300 German and European mechanical engineering companies.', status: 'Live', pendingRequests: [{ id: 'vdma-req1', text: 'Q3 2024 manufacturing outlook report', status: 'Pending' }, { id: 'vdma-req2', text: 'Updated list of certified members', status: 'Nudged' }]};
    const { clusterNode: deCluster, clusterId: deClusterId } = createSupplierCluster('de', 'German Supplier', 'Germany', 42, vdmaNode, [{ name: 'Siemens AG', capability: 'Industrial Automation' }, { name: 'Robert Bosch GmbH', capability: 'Technology & Services' }]);
    vdmaNode.connections.push(deClusterId);
    deCluster.coords = {x: vdmaNode.coords.x - 60, y: vdmaNode.coords.y - 80};

    const vcciNode = { id: 'vcci', name: 'VCCI', type: 'Chamber', tier: 3, coords: { x: centerX - 300 - 200, y: centerY + 520 }, connections: [], description: 'Vietnam Chamber of Commerce and Industry, the primary business federation.', status: 'Identified', pendingRequests: [{ id: 'vcci-req1', text: 'List of export-ready electronics firms', status: 'Pending' }]};
    const { clusterNode: vnCluster, clusterId: vnClusterId } = createSupplierCluster('vn', 'Vietnamese Supplier', 'Vietnam', 50, vcciNode, [{ name: 'Samsung VN', capability: 'Electronics Manufacturing' }, { name: 'Intel VN', capability: 'Semiconductor Assembly' }]);
    vcciNode.connections.push(vnClusterId);
    vnCluster.coords = {x: vcciNode.coords.x - 100, y: vcciNode.coords.y + 50};

    const partnerNodes = [
        usChamberNode,
        { id: 'nist', name: 'NIST', type: 'Government Agency', tier: 3, coords: { x: centerX + 600 + 180, y: centerY + 140 }, connections: [], description: 'National Institute of Standards and Technology, provides cybersecurity and manufacturing standards.', status: 'Identified', pendingRequests: [{ id: 'nist-req1', text: 'Cybersecurity framework v2.1 draft', status: 'Pending' }] },
        vdmaNode,
        vcciNode,
    ];

    const dataProviderNodes = [
        { id: 'duns', name: 'D&B', type: 'Data Provider', tier: 1, coords: { x: centerX + 600 + 250, y: centerY + 0 }, connections: [], description: 'Dun & Bradstreet provides commercial data, analytics, and insights for businesses.' },
    ];
    
    const allClusters = [usCluster, deCluster, vnCluster];

    // UK Network
    const ukNetwork = [];
    const ukNode = { id: 'uk', name: 'United Kingdom', type: 'Country', tier: 4, coords: { x: centerX + 300, y: centerY + 520 }, connections: ['bcc'], description: 'A global financial center with strong advanced manufacturing, technology, and life sciences sectors.' };
    ukNetwork.push(ukNode);
    const bccNode = { id: 'bcc', name: 'British Chambers of Commerce', type: 'Chamber', tier: 3, coords: { x: ukNode.coords.x + 220, y: ukNode.coords.y }, connections: [], description: 'The national body for a powerful network of 53 accredited Chambers of Commerce across the UK.', status: 'Live', pendingRequests: [{id: 'bcc-req1', text: 'Latest trade policy briefing', status: 'Pending'}] };
    ukNetwork.push(bccNode);

    const regionalChambersData = [{ id: 'london_chamber', name: 'London Chamber', short: 'L' }, { id: 'manchester_chamber', name: 'Greater Manchester Chamber', short: 'M' }, { id: 'birmingham_chamber', name: 'Greater Birmingham Chambers', short: 'B' }, { id: 'glasgow_chamber', name: 'Glasgow Chamber of Commerce', short: 'G' }];
    const chamberRadius = 250;
    regionalChambersData.forEach((chamberData, chamberIndex) => {
        const angle = chamberIndex * (2 * Math.PI / regionalChambersData.length);
        const chamberCoords = { x: bccNode.coords.x + chamberRadius * Math.cos(angle), y: bccNode.coords.y + chamberRadius * Math.sin(angle) };
        const { clusterNode: ukClusterNode, clusterId: ukClusterId } = createSupplierCluster(chamberData.id, `${chamberData.name.split(' ')[0]} Supplier`, `UK - ${chamberData.name.split(' ')[0]}`, 20, {coords: chamberCoords});
        const chamberNode = { id: chamberData.id, name: chamberData.name, type: 'Chamber', tier: 3, coords: chamberCoords, connections: [ukClusterId], description: `The accredited chamber for the ${chamberData.name.split(' ')[0]} region.`, status: 'Live', pendingRequests: [{id: `${chamberData.id}-req`, text: 'Local skills report', status: 'Nudged'}] };
        bccNode.connections.push(chamberData.id);
        ukClusterNode.coords = { x: chamberCoords.x + 150 * Math.cos(angle + 0.4), y: chamberCoords.y + 150 * Math.sin(angle + 0.4) };
        ukNetwork.push(ukClusterNode, chamberNode);
    });

    return [...baseNodes, ...partnerNodes, ...dataProviderNodes, ...allClusters, ...ukNetwork];
};


const NODE_CONFIG = {
    'Central Hub': { color: '#a855f7', icon: <CubeTransparentIcon className="w-5 h-5" /> },
    'Country': { color: '#2563eb', icon: <MapPinIcon className="w-4 h-4" /> },
    'Chamber': { color: '#ec4899', icon: <BriefcaseIcon className="w-4 h-4" /> },
    'Government Agency': { color: '#3b82f6', icon: <GlobeIcon className="w-4 h-4" /> },
    'Industry Association': { color: '#14b8a6', icon: <UserGroupIcon className="w-4 h-4" /> },
    'Data Provider': { color: '#84cc16', icon: <ShieldCheckIcon className="w-4 h-4" /> },
    'Supplier Cluster': { color: '#eab308', icon: <UserGroupIcon className="w-5 h-5" /> },
};

const SUPPLIER_STATUS_CONFIG = {
    Live: { color: 'bg-green-500', label: 'Live' },
    Invited: { color: 'bg-blue-500', label: 'Invited' },
    'Awaiting Information': { color: 'bg-amber-500', label: 'Awaiting Info' },
    'Under Review': { color: 'bg-purple-500', label: 'Under Review' },
    Verified: { color: 'bg-teal-500', label: 'Verified' },
};

const StatusIndicator = ({ status, isLarge = false }: { status: string, isLarge?: boolean}) => {
    const config = SUPPLIER_STATUS_CONFIG[status] || { color: 'bg-slate-400', label: 'Unknown' };
    return (
        <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${config.color} ${isLarge ? 'ring-2 ring-offset-2 ring-offset-white' : ''}`} style={{backgroundColor: config.color.replace('bg-','').slice(0,-4)}}></span>
            <span className={`font-semibold ${isLarge ? 'text-base text-slate-800' : 'text-xs text-slate-600'}`}>{config.label}</span>
        </div>
    );
};

const getClusterHealthColor = (summary: Record<string, number>) => {
    if (!summary) return NODE_CONFIG['Supplier Cluster'].color;
    const total = Object.values(summary).reduce((a, b) => a + b, 0);
    if (total === 0) return NODE_CONFIG['Supplier Cluster'].color;
    const goodScore = ((summary['Live'] || 0) + (summary['Verified'] || 0)) / total;
    const pendingScore = ((summary['Awaiting Information'] || 0) + (summary['Under Review'] || 0)) / total;
    if (goodScore > 0.6) return '#22c55e'; // green-500
    if (goodScore > 0.3) return '#84cc16'; // lime-500
    if (pendingScore > 0.6) return '#f97316'; // orange-500
    if (pendingScore > 0.3) return '#f59e0b'; // amber-500
    return NODE_CONFIG['Supplier Cluster'].color; // default yellow
};

const FilterBar = ({ activeFilter, onFilterChange }: { activeFilter: string, onFilterChange: (filter: string) => void }) => {
    const filters = ["All", "Awaiting Info"];
    return (
        <div className="p-4 border-b border-slate-200">
            <div className="flex items-center justify-between gap-4">
                {filters.map(filter => (
                    <button
                        key={filter}
                        onClick={() => onFilterChange(filter)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors w-full ${
                            activeFilter === filter
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                        }`}
                    >
                        {filter}
                    </button>
                ))}
            </div>
        </div>
    );
};


const AgenticNetwork = () => {
    const [networkData, setNetworkData] = useState(generateInitialNetworkData);
    const [transform, setTransform] = useState({ x: 0, y: 0, scale: 0.8 });
    const [selectedNode, setSelectedNode] = useState(null);
    const [history, setHistory] = useState<any[]>([]);
    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const mapRef = useRef(null);
    const isPanning = useRef(false);
    const lastMousePos = useRef({ x: 0, y: 0 });
    const [activeFilter, setActiveFilter] = useState('All');
    const isInitialMount = useRef(true);

    const childToParentMap = useMemo(() => {
        const map = new Map();
        networkData.forEach(parent => {
            parent.connections.forEach(childId => {
                map.set(childId, parent.id);
            });
        });
        return map;
    }, [networkData]);

    const visibleNodes = useMemo(() => {
        if (activeFilter === 'All') {
            return networkData;
        }

        const targetNodeIds = new Set();
        if (activeFilter === 'Awaiting Info') {
            networkData.forEach(node => {
                // Any node with pending or nudged requests
                if (node.pendingRequests?.some(req => req.status === 'Pending' || req.status === 'Nudged')) {
                    targetNodeIds.add(node.id);
                }
                // Supplier clusters with suppliers that need attention
                if (node.type === 'Supplier Cluster' && node.suppliers?.some(sup => sup.status === 'Awaiting Information' || sup.status === 'Under Review')) {
                    targetNodeIds.add(node.id);
                }
            });
        }
        
        const finalVisibleIds = new Set(targetNodeIds);
        targetNodeIds.forEach(id => {
            let currentId = id;
            let parentId = childToParentMap.get(currentId);
            while (parentId) {
                finalVisibleIds.add(parentId);
                currentId = parentId;
                parentId = childToParentMap.get(currentId);
            }
        });
        
        if (finalVisibleIds.size > 0) {
           finalVisibleIds.add('levelplane');
        }

        return networkData.filter(node => finalVisibleIds.has(node.id));
    }, [activeFilter, networkData, childToParentMap]);

    const visibleNodeIds = useMemo(() => new Set(visibleNodes.map(n => n.id)), [visibleNodes]);


    const focusOnNode = useCallback((node) => {
        if (!mapRef.current || !node) return;
        const mapElement = mapRef.current;
        const { width, height } = mapElement.getBoundingClientRect();
        if (width === 0 || height === 0) return; // Avoid focusing on an un-rendered element
        const targetScale = 0.9;
        
        const newX = (width / 2) - (node.coords.x * targetScale);
        const newY = (height / 2) - (node.coords.y * targetScale);
        
        setTransform({ x: newX, y: newY, scale: targetScale });
    }, []);

    useEffect(() => {
        const levelplaneNode = networkData.find(n => n.id === 'levelplane');
        setSelectedNode(levelplaneNode);
        setHistory([]);
    }, []); 

    useEffect(() => {
        if (selectedNode) {
            // Defer focusing slightly on initial mount to allow modal animation to complete
            const delay = isInitialMount.current ? 100 : 0;
            const timer = setTimeout(() => {
                focusOnNode(selectedNode);
                if (isInitialMount.current) {
                    isInitialMount.current = false;
                }
            }, delay);
            return () => clearTimeout(timer);
        }
    }, [selectedNode, focusOnNode]);

    const handleSelectNodeFromMap = (node) => {
        if (selectedNode && node.id !== selectedNode.id) {
            setHistory(prev => [...prev, selectedNode]);
        }
        setSelectedNode(node);
    };
    
    const handleSelectNodeFromSidebar = (node) => {
        if (selectedNode && node.id !== selectedNode.id) {
            setHistory(prev => [...prev, selectedNode]);
        }
        setSelectedNode(node);
    };

    const handleGoBack = () => {
        if (history.length === 0) return;
        const lastNode = history[history.length - 1];
        setHistory(prev => prev.slice(0, -1));
        setSelectedNode(lastNode);
    };
    
    const handleSelectSupplier = (supplier) => setSelectedSupplier(supplier);
    const handleCloseSupplierModal = () => setSelectedSupplier(null);

    const handleNudgeRequest = useCallback((nodeId, requestId) => {
        setNetworkData(currentNetworkData => {
            const newNetworkData = currentNetworkData.map(node => {
                if (node.id === nodeId && node.pendingRequests) {
                    const newRequests = node.pendingRequests.map(req => 
                        req.id === requestId ? { ...req, status: 'Nudged' as const } : req
                    );
                    const updatedNode = { ...node, pendingRequests: newRequests };
                    if (selectedNode?.id === nodeId) {
                        setSelectedNode(updatedNode);
                    }
                    return updatedNode;
                }
                return node;
            });
            return newNetworkData;
        });
    }, [selectedNode?.id]);
    
    const handleNudgeSupplierRequest = useCallback((supplierId, requestId) => {
        setNetworkData(currentNetworkData => {
            const newNetworkData = currentNetworkData.map(node => {
                if (node.type === 'Supplier Cluster' && node.suppliers) {
                    const supplierIndex = node.suppliers.findIndex(s => s.id === supplierId);
                    if (supplierIndex !== -1) {
                        const newSuppliers = [...node.suppliers];
                        const supplierToUpdate = { ...newSuppliers[supplierIndex] };
                        
                        const newRequests = (supplierToUpdate.pendingRequests || []).map(req => 
                            req.id === requestId ? { ...req, status: 'Nudged' as const } : req
                        );
                        
                        supplierToUpdate.pendingRequests = newRequests;
                        newSuppliers[supplierIndex] = supplierToUpdate;

                        if (selectedSupplier && selectedSupplier.id === supplierId) {
                            setSelectedSupplier(supplierToUpdate);
                        }
                        
                        return { ...node, suppliers: newSuppliers };
                    }
                }
                return node;
            });
            return newNetworkData;
        });
    }, [selectedSupplier]);

    const handleWheel = useCallback((e) => {
        e.preventDefault();
        const scaleAmount = -e.deltaY * 0.001;
        const newScale = Math.min(Math.max(0.1, transform.scale + scaleAmount), 5);
        const rect = mapRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const worldX = (mouseX - transform.x) / transform.scale;
        const worldY = (mouseY - transform.y) / transform.scale;
        const newX = mouseX - worldX * newScale;
        const newY = mouseY - worldY * newScale;
        setTransform({ x: newX, y: newY, scale: newScale });
    }, [transform]);

    const handleMouseDown = useCallback((e) => {
        isPanning.current = true;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
    }, []);

    const handleMouseMove = useCallback((e) => {
        if (!isPanning.current) return;
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
        setTransform(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
    }, []);

    const handleMouseUp = useCallback(() => { isPanning.current = false; }, []);

    const handleReset = () => {
        const levelplaneNode = networkData.find(n => n.id === 'levelplane');
        setSelectedNode(levelplaneNode);
        setHistory([]);
        setActiveFilter('All');
        focusOnNode(levelplaneNode);
    };

    const handleZoom = (direction) => {
        const scaleAmount = direction * 0.2;
        const newScale = Math.min(Math.max(0.1, transform.scale + scaleAmount), 5);
        const rect = mapRef.current.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const worldX = (centerX - transform.x) / transform.scale;
        const worldY = (centerY - transform.y) / transform.scale;
        const newX = centerX - worldX * newScale;
        const newY = centerY - worldY * newScale;
        setTransform({ x: newX, y: newY, scale: newScale });
    };

    useEffect(() => {
        const mapElement = mapRef.current;
        if (!mapElement) return;
        mapElement.addEventListener('wheel', handleWheel, { passive: false });
        mapElement.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            mapElement.removeEventListener('wheel', handleWheel);
            mapElement.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [handleWheel, handleMouseDown, handleMouseMove, handleMouseUp]);
    
    return (
        <div className="network-container w-full h-full flex overflow-hidden">
            <div className="w-[350px] bg-white/80 backdrop-blur-sm border-r border-slate-200 flex-shrink-0 flex flex-col z-20">
                <div className="p-4 border-b border-slate-200">
                     <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-slate-900">Network Explorer</h2>
                        {history.length > 0 && (
                            <button onClick={handleGoBack} className="flex items-center gap-1 rounded-md px-2 py-1 -my-1 -mr-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 hover:bg-slate-100 transition-colors">
                                <ChevronLeftIcon className="w-4 h-4" />
                                <span>Back</span>
                            </button>
                        )}
                    </div>
                    <p className="text-sm text-slate-500">Select a node to view details</p>
                </div>
                 <FilterBar activeFilter={activeFilter} onFilterChange={setActiveFilter} />
                {selectedNode ? (
                    <div className="flex-1 p-4 overflow-y-auto">
                        <div className="mb-4">
                            <h3 className="text-lg font-semibold text-slate-900">{selectedNode.name}</h3>
                            <span style={{backgroundColor: selectedNode.type === 'Supplier Cluster' ? getClusterHealthColor(selectedNode.statusSummary) : NODE_CONFIG[selectedNode.type]?.color}} className="text-xs font-bold px-2 py-0.5 rounded-full text-white mt-1 inline-block">{selectedNode.type}</span>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed mb-4">{selectedNode.description}</p>
                        
                        {selectedNode.type === 'Supplier Cluster' ? (() => {
                            const allSuppliers = selectedNode.suppliers || [];
                            const filteredSuppliers = activeFilter === 'Awaiting Info'
                                ? allSuppliers.filter(s => s.status === 'Awaiting Information' || s.status === 'Under Review')
                                : allSuppliers;

                            return (
                                <div className="mt-6">
                                    <h4 className="font-semibold text-slate-700 mb-2">
                                        Suppliers in Cluster ({filteredSuppliers.length} / {allSuppliers.length})
                                    </h4>
                                    <div className="space-y-2 max-h-[calc(100vh-450px)] overflow-y-auto pr-2 -mr-2">
                                        {filteredSuppliers.length > 0 ? (
                                            filteredSuppliers.map(supplier => (
                                                <div key={supplier.id} className="bg-slate-100 p-3 rounded-md cursor-pointer hover:bg-slate-200 transition-colors" onClick={() => handleSelectSupplier(supplier)}>
                                                    <div className="flex justify-between items-center">
                                                        <p className="font-semibold text-slate-800 text-sm">{supplier.name}</p>
                                                        <StatusIndicator status={supplier.status} />
                                                    </div>
                                                    <p className="text-xs text-slate-500 mt-1">{supplier.capability}</p>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-xs text-slate-500 italic">No suppliers match the current filter.</p>
                                        )}
                                    </div>
                                </div>
                            );
                        })() : (
                            <div className="mt-6">
                                <h4 className="font-semibold text-slate-700 mb-2">Direct Connections ({selectedNode.connections.length})</h4>
                                <div className="space-y-2">
                                    {selectedNode.connections.map(connId => {
                                        const connNode = networkData.find(n => n.id === connId);
                                        if (!connNode) return null;
                                        return (
                                            <div key={connId} className="bg-slate-100 p-2 rounded-md text-sm cursor-pointer hover:bg-slate-200 transition-colors" onClick={() => handleSelectNodeFromSidebar(connNode)}>
                                                <p className="font-semibold text-slate-800">{connNode.name}</p>
                                                <p className="text-xs text-slate-500">{connNode.type}</p>
                                            </div>
                                        )
                                    })}
                                    {selectedNode.connections.length === 0 && <p className="text-xs text-slate-500">End of this data branch.</p>}
                                </div>
                            </div>
                        )}

                        { ['Chamber', 'Industry Association', 'Government Agency'].includes(selectedNode.type) && selectedNode.status && (
                            <div className="mt-6 pt-4 border-t border-slate-200">
                                <h4 className="font-semibold text-slate-700 mb-3">Partner Status</h4>
                                <div className="flex items-center gap-2 bg-slate-100 p-3 rounded-md">
                                    <div className={`w-3 h-3 rounded-full ${selectedNode.status === 'Live' ? 'bg-green-500' : 'bg-slate-500'}`}></div>
                                    <span className="text-slate-800 font-bold">{selectedNode.status}</span>
                                </div>

                                {selectedNode.pendingRequests && selectedNode.pendingRequests.length > 0 && (
                                    <>
                                        <h4 className="font-semibold text-slate-700 mt-4 mb-2">Pending Information ({selectedNode.pendingRequests.length})</h4>
                                        <div className="space-y-2">
                                            {selectedNode.pendingRequests.map(req => (
                                                <div key={req.id} className="bg-slate-100 p-3 rounded-md">
                                                    <p className="text-sm text-slate-600 mb-2">{req.text}</p>
                                                    <div className="flex justify-end items-center gap-3">
                                                        <span className={`text-xs font-bold ${req.status === 'Nudged' ? 'text-green-500' : 'text-amber-500'}`}>{req.status}</span>
                                                        <button 
                                                            onClick={() => handleNudgeRequest(selectedNode.id, req.id)}
                                                            disabled={req.status === 'Nudged'}
                                                            className="text-xs bg-indigo-600 text-white font-semibold px-2.5 py-1 rounded-md hover:bg-indigo-500 transition-colors disabled:bg-slate-500 disabled:cursor-not-allowed">
                                                            Nudge
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                    </div>
                ) : (
                    <div className="flex-1 p-4 flex items-center justify-center">
                        <p className="text-slate-500 text-center">
                             {activeFilter !== 'All' && visibleNodes.length === 0 
                                ? `No nodes match the filter "${activeFilter}".`
                                : 'No node selected.'
                            }
                        </p>
                    </div>
                )}
            </div>
            {/* Map Viewport */}
            <div ref={mapRef} className="network-map-viewport flex-1 relative overflow-hidden">
                <div className="network-map-pannable" style={{ transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`, transformOrigin: '0 0', width: `${MAP_WIDTH}px`, height: `${MAP_HEIGHT}px` }}>
                    <svg className="absolute top-0 left-0" width={MAP_WIDTH} height={MAP_HEIGHT} viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}>
                        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#f8fafc" />
                        <defs><pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M 80 0 L 0 0 0 80" fill="none" stroke="#e2e8f0" strokeWidth="1"/></pattern></defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                        <g>
                           {visibleNodes.map(node => {
                               const start = node.coords;
                               return node.connections.map(connId => {
                                   const endNode = networkData.find(n => n.id === connId);
                                   if (!endNode || !visibleNodeIds.has(endNode.id)) return null;
                                   const end = endNode.coords;
                                   const isSelectedConnection = selectedNode && (selectedNode.id === node.id || selectedNode.id === endNode.id);
                                   const nodeConfig = NODE_CONFIG[node.type] || {};
                                   const dynamicColor = node.type === 'Supplier Cluster' ? getClusterHealthColor(node.statusSummary) : nodeConfig.color;
                                   return (
                                       <path 
                                           key={`${node.id}-${connId}`}
                                           d={`M${start.x},${start.y} C${start.x},${(start.y + end.y)/2} ${end.x},${(start.y + end.y)/2} ${end.x},${end.y}`}
                                           stroke={isSelectedConnection ? (dynamicColor || NODE_CONFIG[endNode.type]?.color) : "#cbd5e1"}
                                           strokeWidth={isSelectedConnection ? "2.5" : "1.5"}
                                           fill="none" className="connection-line" style={{opacity: isSelectedConnection ? 0.9 : 0.4}}
                                       />
                                   )
                               })
                           })}
                        </g>
                    </svg>

                    {visibleNodes.map(node => {
                        const {x, y} = node.coords;
                        const isSelected = selectedNode && selectedNode.id === node.id;
                        const config = NODE_CONFIG[node.type];
                        if (!config) return null;
                        const dynamicColor = node.type === 'Supplier Cluster' ? getClusterHealthColor(node.statusSummary) : config.color;
                        const size = node.type === 'Supplier Cluster' ? 40 : 10 + node.tier * 5;
                        return (
                           <div key={node.id} className={`map-node type-${node.type.replace(' ', '-')} ${isSelected ? 'selected' : ''}`} style={{ left: `${x}px`, top: `${y}px`, '--node-glow-color': dynamicColor+'40' } as React.CSSProperties} onClick={() => handleSelectNodeFromMap(node)}>
                               <div className="map-node-label">{node.name}</div>
                               <div className="map-node-inner" style={{width: `${size}px`, height: `${size}px`, backgroundColor: dynamicColor, borderColor: dynamicColor+'80'}}>
                                  {node.type === 'Supplier Cluster' ? (
                                      <span className="font-bold select-none" style={{fontSize: `${Math.max(10, size/2.5)}px`}}>{node.suppliers.length}</span>
                                  ) : (
                                      transform.scale > 0.5 && React.cloneElement(config.icon, {style: {width: `${size/2}px`, height: `${size/2}px`}})
                                  )}
                               </div>
                               { (['Chamber', 'Industry Association', 'Government Agency'].includes(node.type) && node.status) &&
                                   <div className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-50 ${node.status === 'Live' ? 'bg-green-500' : 'bg-slate-500'}`} title={`Status: ${node.status}`}></div>
                               }
                               <div className="node-pulse-ring" style={{borderWidth: '2px', borderColor: dynamicColor, animationDelay: `${Math.random() * 2}s`}}></div>
                           </div>
                        )
                    })}
                </div>
            </div>

            <div className="absolute bottom-4 right-4 z-20 flex flex-col space-y-2">
                <button onClick={() => handleZoom(1)} className="bg-white/80 text-slate-600 p-2 rounded-md hover:bg-white transition-colors shadow-lg border border-slate-200"><MagnifyingGlassPlusIcon className="w-5 h-5"/></button>
                <button onClick={() => handleZoom(-1)} className="bg-white/80 text-slate-600 p-2 rounded-md hover:bg-white transition-colors shadow-lg border border-slate-200"><MagnifyingGlassMinusIcon className="w-5 h-5"/></button>
                <button onClick={handleReset} className="bg-white/80 text-slate-600 p-2 rounded-md hover:bg-white transition-colors shadow-lg border border-slate-200"><RefreshIcon className="w-5 h-5"/></button>
            </div>
            
             {selectedSupplier && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-4 animate-fade-in-sm" onClick={handleCloseSupplierModal}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                        <header className="p-4 border-b border-slate-200 flex justify-between items-center"><h3 className="font-bold text-lg text-slate-800">Supplier Details</h3><button onClick={handleCloseSupplierModal} className="text-slate-500 hover:text-slate-800 transition-colors"><XCircleIcon className="w-7 h-7" /></button></header>
                        <div className="p-6 bg-slate-50/70">
                            <div className="flex justify-between items-start">
                                <div><h3 className="text-xl font-bold text-slate-900">{selectedSupplier.name}</h3><p className="text-sm text-slate-500 mb-4">{selectedSupplier.location}</p></div>
                                <StatusIndicator status={selectedSupplier.status} isLarge={true} />
                            </div>
                            <div className="space-y-3 text-sm">
                                <div className="bg-white p-3 rounded-lg border"><p className="text-xs font-semibold text-slate-500 uppercase">Capability</p><p className="text-slate-800 font-medium">{selectedSupplier.capability}</p></div>
                                <div className="bg-white p-3 rounded-lg border"><p className="text-xs font-semibold text-slate-500 uppercase">Supplier Tier</p><p className="text-slate-800 font-medium">{selectedSupplier.tier}</p></div>
                                <div className="bg-white p-3 rounded-lg border"><p className="text-xs font-semibold text-slate-500 uppercase">Est. Employees</p><p className="text-slate-800 font-medium">{selectedSupplier.employees}</p></div>
                                <div className="bg-white p-3 rounded-lg border"><p className="text-xs font-semibold text-slate-500 uppercase">Contact Email</p><p className="text-indigo-600 font-medium break-all">{selectedSupplier.contact}</p></div>
                            </div>
                             {selectedSupplier.pendingRequests && selectedSupplier.pendingRequests.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-slate-200">
                                    <h4 className="font-semibold text-slate-800 mb-2">Pending Information ({selectedSupplier.pendingRequests.length})</h4>
                                    <div className="space-y-2">
                                        {selectedSupplier.pendingRequests.map(req => (
                                            <div key={req.id} className="bg-white p-3 rounded-lg border">
                                                <p className="text-sm text-slate-700 mb-2">{req.text}</p>
                                                <div className="flex justify-end items-center gap-3">
                                                    <span className={`text-xs font-bold ${req.status === 'Nudged' ? 'text-green-500' : 'text-amber-500'}`}>{req.status}</span>
                                                    <button 
                                                        onClick={() => handleNudgeSupplierRequest(selectedSupplier.id, req.id)}
                                                        disabled={req.status === 'Nudged'}
                                                        className="text-xs bg-indigo-600 text-white font-semibold px-2.5 py-1 rounded-md hover:bg-indigo-500 transition-colors disabled:bg-slate-500 disabled:cursor-not-allowed">
                                                        Nudge
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const HomepageSidebar = ({ onLogoClick, projects, onContinueProject }: { onLogoClick: () => void, projects: Project[], onContinueProject: (projectId: string) => void }) => {
    return (
        <aside className="fixed top-0 left-0 w-[320px] bg-white h-full p-4 flex flex-col border-r border-slate-200 z-30">
            <div className="pb-4 border-b border-slate-200 flex-shrink-0">
                <UserProfile onExit={onLogoClick} />
            </div>
            <div className="flex-1 overflow-y-auto mt-4 pr-2 -mr-2">
                 <ProjectList projects={projects} onContinueProject={onContinueProject} activeProjectId={null} />
            </div>
             <div className="mt-auto pt-4 border-t border-slate-200 flex-shrink-0">
                <p className="text-xs text-center text-slate-400">© 2025 Levelplane. All rights reserved.</p>
            </div>
        </aside>
    );
};

export const Homepage = ({ 
    onStartNewProject,
    onLogoClick,
    projects,
    onContinueProject,
}: { 
    onStartNewProject: () => void,
    onLogoClick: () => void,
    projects: Project[],
    onContinueProject: (projectId: string) => void,
}) => {
    const [isNetworkModalOpen, setIsNetworkModalOpen] = useState(false);
    const [isNegotiationModalOpen, setIsNegotiationModalOpen] = useState(false);
    const [negotiationInterestChecked, setNegotiationInterestChecked] = useState(false);
    const [negotiationInterestSubmitted, setNegotiationInterestSubmitted] = useState(false);
    
    const handleOpenNegotiationModal = () => {
        setNegotiationInterestChecked(false);
        setNegotiationInterestSubmitted(false);
        setIsNegotiationModalOpen(true);
    };

    const handleCloseNegotiationModal = () => {
        setIsNegotiationModalOpen(false);
    };

    const handleExpressNegotiationInterest = () => {
        // In a real app, this would trigger an API call.
        // For this simulation, we just update the UI state.
        setNegotiationInterestSubmitted(true);
    };

    return (
        <div className="bg-slate-50 min-h-screen font-sans flex">
            <HomepageSidebar onLogoClick={onLogoClick} projects={projects} onContinueProject={onContinueProject} />
            <main className="ml-[320px] flex-1 flex items-center justify-center p-4 md:p-8">
                <div className="max-w-6xl w-full text-center">
                    <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4">Agentic Hub</h1>
                    <p className="text-slate-500 mb-12 max-w-md mx-auto">Select an AI Teammate to start a new sourcing mission or supplier negotiation</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {/* Strategic Sourcing Teammate Card */}
                        <div className="bg-gradient-to-br from-indigo-50 to-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 text-left">
                            <div>
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                                            <CubeTransparentIcon className="w-8 h-8"/>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800">Strategic Sourcing Teammate</h3>
                                    </div>
                                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-100 text-green-800">Active</span>
                                </div>
                                <p className="text-base text-slate-600 mt-4 pl-1">Find the right region. Source the right suppliers.</p>
                            </div>
                            <button 
                                onClick={onStartNewProject}
                                className="mt-8 w-full text-center font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg py-3 transition-colors shadow-md"
                            >
                                Launch Agent
                            </button>
                        </div>

                        {/* AI Negotiation Teammate Card */}
                        <div 
                            onClick={handleOpenNegotiationModal}
                            className="bg-gradient-to-br from-teal-50 to-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 text-left cursor-pointer"
                        >
                            <div>
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center flex-shrink-0">
                                            <ScaleIcon className="w-8 h-8"/>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800">AI Negotiation Teammate</h3>
                                    </div>
                                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-amber-100 text-amber-800">Premium</span>
                                </div>
                                <p className="text-base text-slate-600 mt-4 pl-1">Empowers every buyer to negotiate like your best.</p>
                            </div>
                            <div 
                                className="mt-8 w-full text-center font-bold text-teal-700 bg-white border border-teal-300 hover:bg-teal-50 rounded-lg py-3 transition-colors shadow-sm"
                            >
                                Request Access
                            </div>
                        </div>

                         {/* Levelplane Data Network Card */}
                        <div className="bg-gradient-to-br from-sky-50 to-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 text-left">
                            <div>
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center flex-shrink-0">
                                            <GlobeIcon className="w-8 h-8"/>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800">Levelplane Agentic Network</h3>
                                    </div>
                                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-green-100 text-green-800">Live</span>
                                </div>
                                <p className="text-base text-slate-600 mt-4 pl-1">Connect to a global ecosystem of chambers, suppliers, and economic development agencies. Power your agents with verified, direct-from-source data.</p>
                            </div>
                            <button 
                                onClick={() => setIsNetworkModalOpen(true)}
                                className="mt-8 w-full text-center font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-lg py-3 transition-colors shadow-md"
                            >
                                Explore the Network
                            </button>
                        </div>
                    </div>
                </div>
            </main>
             <Modal isOpen={isNetworkModalOpen} onClose={() => setIsNetworkModalOpen(false)} title="The Levelplane Agentic Network" fullScreen={true}>
                <AgenticNetwork />
            </Modal>
             <Modal 
                isOpen={isNegotiationModalOpen} 
                onClose={handleCloseNegotiationModal} 
                title={negotiationInterestSubmitted ? "Thank You!" : "Enable AI Negotiation Teammate"}
            >
                <div className="p-8 text-center bg-slate-50/70">
                    {negotiationInterestSubmitted ? (
                        <>
                            <div className="w-16 h-16 mx-auto bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-5 ring-4 ring-green-200 animate-fade-in-sm">
                                <CheckCircleIcon className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-2">Interest Expressed</h2>
                            <p className="text-slate-600 max-w-md mx-auto mb-6">
                                Thank you, Anika. Your request to enable the AI Negotiation Teammate for AutoSphere Inc. has been received.
                            </p>
                            <div className="bg-white p-4 rounded-xl border border-slate-200 inline-block">
                                <p className="text-slate-600 text-sm">Vin from Levelplane will be in touch shortly.</p>
                            </div>
                            <button 
                                onClick={handleCloseNegotiationModal}
                                className="mt-8 w-full max-w-xs mx-auto text-center font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg py-3 transition-colors shadow-md"
                            >
                                Done
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="w-16 h-16 mx-auto bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mb-5 ring-4 ring-teal-200">
                                <ScaleIcon className="w-9 h-9" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 mb-2">Unlock Powerful Negotiation Insights</h2>
                            <p className="text-slate-600 max-w-lg mx-auto mb-8">
                                Our AI Negotiation Teammate empowers every buyer to negotiate like your best. It analyzes bids, provides data-driven counter-offer strategies, and helps you secure optimal terms.
                            </p>
                            <div className="bg-white p-6 rounded-xl border border-slate-200 text-left space-y-4">
                                <p className="text-slate-700 text-sm">To express interest in enabling this premium feature for <strong>AutoSphere Inc.</strong>, please confirm below.</p>
                                <div className="flex items-start space-x-3">
                                    <input
                                        id="interest-checkbox"
                                        type="checkbox"
                                        checked={negotiationInterestChecked}
                                        onChange={(e) => setNegotiationInterestChecked(e.target.checked)}
                                        className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 mt-0.5 cursor-pointer"
                                    />
                                    <label htmlFor="interest-checkbox" className="text-sm text-slate-600 cursor-pointer">
                                        Yes, please contact me (Anika Sharma) about enabling the AI Negotiation Teammate.
                                    </label>
                                </div>
                            </div>
                             <button 
                                onClick={handleExpressNegotiationInterest}
                                disabled={!negotiationInterestChecked}
                                className="mt-8 w-full max-w-xs mx-auto text-center font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg py-3 transition-colors shadow-md disabled:bg-slate-400 disabled:cursor-not-allowed"
                            >
                                Send Expression of Interest
                            </button>
                        </>
                    )}
                </div>
            </Modal>
        </div>
    );
};