
import React, { useState } from 'react';
import { Project, WorkflowStep } from '../types';
import { CubeTransparentIcon, MagnifyingGlassIcon } from './icons';

export const ProjectList = ({
    projects,
    onContinueProject,
    activeProjectId,
}: {
    projects: Project[];
    onContinueProject: (projectId: string) => void;
    activeProjectId?: string | null;
}) => {
    const [searchQuery, setSearchQuery] = useState('');

    // Filter for initiated projects and then by the search query
    const allSourcingProjects = projects.filter(p => p.commodity);
    const filteredProjects = allSourcingProjects.filter(p =>
        p.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.region.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div>
            <div className="relative mb-4">
                <MagnifyingGlassIcon className="w-5 h-5 text-slate-400 absolute top-1/2 left-3 -translate-y-1/2 pointer-events-none" />
                <input
                    type="text"
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-md focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
            </div>
            
            <div>
                <div className="flex items-center gap-2 px-2.5 mb-2">
                    <CubeTransparentIcon className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-xs font-semibold uppercase text-slate-500">
                        Strategic Sourcing
                    </h3>
                </div>
                {filteredProjects.length > 0 ? (
                    <div className="space-y-1">
                        {filteredProjects.map(p => (
                            <button 
                                key={p.id} 
                                onClick={() => onContinueProject(p.id)} 
                                className={`w-full text-left p-2.5 rounded-md transition-colors group ${activeProjectId === p.id ? 'bg-slate-200' : 'hover:bg-slate-100'}`}
                            >
                                <div className="flex justify-between items-center">
                                    <p className={`text-sm truncate ${activeProjectId === p.id ? 'font-semibold text-slate-800' : 'font-medium text-slate-700'}`}>{p.projectName}</p>
                                    {p.stage === WorkflowStep.COMPLETE ? (
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">Complete</span>
                                    ) : (
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">In Progress</span>
                                    )}
                                </div>
                                <p className={`text-xs mt-1 ${activeProjectId === p.id ? 'text-slate-600' : 'text-slate-500'}`}>{p.region}</p>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="px-2.5 py-4 text-center">
                        <p className="text-sm text-slate-500">
                            {allSourcingProjects.length > 0 ? "No projects match your search." : "Start a mission to see your projects here."}
                        </p>
                    </div>
                )}
            </div>
            {/* A placeholder for future AI Teammates */}
            {/* <div className="mt-6">
                <div className="flex items-center gap-2 px-2.5 mb-2">
                    <ScaleIcon className="w-5 h-5 text-slate-500" />
                    <h3 className="text-xs font-semibold uppercase text-slate-400">
                        AI Negotiation (No Active Projects)
                    </h3>
                </div>
            </div> */}
        </div>
    );
};
