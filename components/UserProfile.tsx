
import React, { useState, useEffect } from 'react';
import { StarIcon, ChevronLeftIcon, XCircleIcon } from './icons';

const Modal = ({ isOpen, onClose, children, title }: { isOpen: boolean; onClose: () => void; children: React.ReactNode; title?: string; }) => {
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
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 animate-fade-in-sm" onClick={onClose} aria-modal="true" role="dialog">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 flex justify-between items-center flex-shrink-0">
                    <h3 className="font-bold text-lg text-slate-800">{title}</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 transition-colors" aria-label="Close modal">
                        <XCircleIcon className="w-7 h-7" />
                    </button>
                </header>
                <div className="overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
};


export const AutoSphereLogo = () => (
    <span className="font-bold text-xl italic text-slate-800" style={{ fontFamily: '"Times New Roman", Times, serif' }}>AutoSphere</span>
);

const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="mb-8 last:mb-0">
        <h4 className="text-lg font-bold text-slate-800 border-b border-slate-200 pb-2 mb-4">{title}</h4>
        <div className="space-y-3">
            {children}
        </div>
    </div>
);

const InfoPair = ({ label, children }: { label: string, children: React.ReactNode }) => (
    <div className="flex flex-col sm:flex-row py-1">
        <dt className="text-sm font-medium text-slate-500 w-52 flex-shrink-0">{label}</dt>
        <dd className="text-sm text-slate-800 mt-1 sm:mt-0">{children}</dd>
    </div>
);

const ListItem = ({ children }: { children: React.ReactNode }) => (
    <div className="flex items-start">
        <span className="text-indigo-500 mr-2.5 mt-1 text-lg leading-none">&#8226;</span>
        <span className="text-sm text-slate-800 flex-1">{children}</span>
    </div>
);

const DocumentItem = ({ children }: { children: React.ReactNode }) => (
    <div className="flex items-center text-sm text-slate-700 bg-slate-100 p-3 rounded-md border border-slate-200">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-slate-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        {children}
    </div>
);


const ProfileModal = ({ isOpen, onClose }: {isOpen: boolean, onClose: () => void}) => {
    const [activeTab, setActiveTab] = useState('Overview');
    const tabs = ['Overview', 'Capabilities', 'Compliance', 'Business', 'Documents'];

    const renderContent = () => {
        switch (activeTab) {
            case 'Overview':
                return (
                    <>
                        <Section title="User Profile">
                             <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center flex-shrink-0 ring-4 ring-violet-200">
                                    <span className="text-3xl font-bold text-violet-700">AS</span>
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">Anika Sharma</h3>
                                    <p className="text-slate-500">Senior Buyer</p>
                                    <div className="flex items-center gap-1 mt-1">
                                        <StarIcon className="w-5 h-5 text-yellow-500" />
                                        <span className="text-sm font-medium text-slate-600">Top Rated Buyer</span>
                                    </div>
                                </div>
                            </div>
                        </Section>
                        <Section title="Company Information">
                             <div className="flex items-center gap-4 mb-4">
                                <AutoSphereLogo />
                            </div>
                            <InfoPair label="Company Name">AutoSphere Inc.</InfoPair>
                            <InfoPair label="Description">A global leader in automotive parts manufacturing and distribution, specializing in high-performance components for the modern vehicle.</InfoPair>
                            <InfoPair label="Headquarters">Stuttgart, Germany</InfoPair>
                            <InfoPair label="Industry">Automotive Parts Manufacturing</InfoPair>
                            <InfoPair label="Founded">1982</InfoPair>
                            <InfoPair label="Employees">15,000+ Globally</InfoPair>
                            <InfoPair label="Website"><a href="https://example.com" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">autosphere.com</a></InfoPair>
                        </Section>
                    </>
                );
            case 'Capabilities':
                return (
                    <>
                        <Section title="Technical Capabilities">
                           <ListItem>CNC Machining (5-axis, multi-spindle)</ListItem>
                           <ListItem>Injection Molding (Thermoplastics, thermosets)</ListItem>
                           <ListItem>Casting (Aluminum, Iron)</ListItem>
                           <ListItem>Stamping & Forming</ListItem>
                           <ListItem>Robotic Assembly & Welding</ListItem>
                           <ListItem>Advanced Material Science (Composites, alloys)</ListItem>
                        </Section>
                        <Section title="Technical Capacity">
                            <InfoPair label="Manufacturing Footprint">25 facilities across 12 countries.</InfoPair>
                            <InfoPair label="Production Volume">10 million+ units annually.</InfoPair>
                            <InfoPair label="Engineering Team">500+ design and process engineers.</InfoPair>
                            <InfoPair label="Key Equipment">DMG Mori, Haas, KraussMaffei, Fanuc Robotics.</InfoPair>
                        </Section>
                         <Section title="Approach to Project Scopes">
                            <ListItem>Dedicated project management teams for new client onboarding.</ListItem>
                            <ListItem>Advanced Product Quality Planning (APQP) process for all new parts.</ListItem>
                            <ListItem>Collaborative design-for-manufacturing (DFM) workshops to ensure efficiency and quality.</ListItem>
                        </Section>
                    </>
                );
            case 'Compliance':
                return (
                    <>
                        <Section title="Quality Management">
                            <ListItem>ISO 9001:2015 Certified</ListItem>
                            <ListItem>IATF 16949:2016 Certified for the automotive industry</ListItem>
                            <ListItem>Six Sigma & Lean Manufacturing principles implemented across all facilities</ListItem>
                        </Section>
                        <Section title="Health & Safety">
                            <ListItem>ISO 45001 Certified for Occupational Health & Safety</ListItem>
                            <ListItem>Global 'Goal Zero' safety program aiming for zero workplace incidents</ListItem>
                            <ListItem>Regular third-party safety audits and continuous training programs</ListItem>
                        </Section>
                        <Section title="Environment & Sustainability">
                            <ListItem>ISO 14001 Certified for Environmental Management</ListItem>
                            <ListItem>Committed to carbon neutrality in operations by 2040</ListItem>
                            <ListItem>Achieved 95% waste recycling rate across all global facilities</ListItem>
                        </Section>
                        <Section title="Corporate Compliance">
                            <ListItem>Fully compliant with GDPR for data handling and privacy</ListItem>
                            <ListItem>Strict adherence to international anti-bribery and corruption laws (e.g., FCPA, UK Bribery Act)</ListItem>
                            <ListItem>Enforced Supplier Code of Conduct, ensuring ethical sourcing practices</ListItem>
                        </Section>
                    </>
                );
            case 'Business':
                 return (
                    <>
                        <Section title="Financial Performance & Accounts">
                           <InfoPair label="Revenue (2023)">€4.2 Billion</InfoPair>
                           <InfoPair label="Credit Rating">A+ (S&P Global)</InfoPair>
                           <InfoPair label="Stock Ticker">AUTOS (Frankfurt Stock Exchange)</InfoPair>
                           <InfoPair label="Accounts Access">Financial accounts and annual reports are available upon request under a Non-Disclosure Agreement.</InfoPair>
                        </Section>
                        <Section title="Contract History and Customer Details">
                            <ListItem>Long-term, preferred supplier for major global OEMs including Volkswagen Group, BMW, Ford, and General Motors.</ListItem>
                            <ListItem>Proven track record on large-scale, multi-year platform contracts with stringent delivery and quality requirements.</ListItem>
                            <ListItem>Consistently maintain a 98.5% on-time delivery (OTD) rate.</ListItem>
                             <InfoPair label="Customer References">Available upon formal request during the procurement process.</InfoPair>
                        </Section>
                        <Section title="Sub-contractors and Suppliers">
                            <ListItem>Maintain a globally diversified and resilient Tier-2 supplier base.</ListItem>
                            <ListItem>Rigorous supplier vetting, auditing, and performance management program in place.</ListItem>
                            <ListItem>Focus on supply chain transparency and dual-sourcing strategies for all critical materials and components.</ListItem>
                        </Section>
                    </>
                );
            case 'Documents':
                return (
                     <Section title="Schedule of Documents and Policies">
                         <p className="text-sm text-slate-600 mb-4">The following documents are maintained and available upon request, subject to relevance and confidentiality agreements.</p>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <DocumentItem>Corporate Compliance Policy</DocumentItem>
                            <DocumentItem>Modern Slavery Statement</DocumentItem>
                            <DocumentItem>Quality Management System Manual</DocumentItem>
                            <DocumentItem>Health & Safety Policy</DocumentItem>
                            <DocumentItem>Environmental Policy</DocumentItem>
                            <DocumentItem>Audited Financial Statements (Annual Report)</DocumentItem>
                            <DocumentItem>Certificate of Incorporation</DocumentItem>
                            <DocumentItem>Insurance Certificates (Public & Product Liability)</DocumentItem>
                            <DocumentItem>Supplier Code of Conduct</DocumentItem>
                            <DocumentItem>Data Protection & Privacy Policy</DocumentItem>
                         </div>
                     </Section>
                );
            default:
                return null;
        }
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Company & User Profile">
            <div className="border-b border-slate-200 px-2 sm:px-6 bg-white sticky top-0 z-10">
                <nav className="-mb-px flex space-x-2 sm:space-x-6" aria-label="Tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`whitespace-nowrap py-3 px-2 sm:px-4 border-b-2 font-semibold text-sm transition-colors focus:outline-none ${
                                activeTab === tab
                                    ? 'border-indigo-500 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>
            <div className="p-6 bg-slate-50/70">
                {renderContent()}
            </div>
        </Modal>
    );
};

export const UserProfile = ({ onExit }: { onExit: () => void }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    return (
        <>
            <div className="bg-white rounded-lg border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
                <div 
                    onClick={() => setIsModalOpen(true)}
                    className="p-3 cursor-pointer hover:bg-slate-50/70 rounded-t-lg"
                    role="button"
                    aria-label="View user profile"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center font-bold text-violet-700 text-sm ring-2 ring-white">
                            AS
                        </div>
                        <div className="flex-grow">
                            <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-slate-800">Anika Sharma</span>
                                <StarIcon className="w-4 h-4 text-yellow-500" />
                            </div>
                            <span className="text-sm text-slate-500">Senior Buyer</span>
                        </div>
                        <div className="flex-shrink-0">
                            <AutoSphereLogo />
                        </div>
                    </div>
                </div>
                
                <div className="border-t border-slate-200"></div>

                <button 
                    onClick={onExit} 
                    className="p-3 w-full flex items-center justify-between cursor-pointer hover:bg-slate-50/70 rounded-b-lg group"
                    role="button"
                    aria-label="Go to dashboard"
                >
                    <span className="font-bold text-xl text-slate-700">Levelplane</span>
                    <ChevronLeftIcon className="w-5 h-5 text-slate-500 group-hover:text-indigo-600 transition-colors" />
                </button>
            </div>
            <ProfileModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </>
    );
};
