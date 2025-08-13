import React, { useState, useEffect } from 'react';
import { WorkflowStep, Project } from '../types';
import { SparklesIcon, ClipboardListIcon, SlidersHorizontalIcon, AdjustmentsHorizontalIcon, DocumentArrowUpIcon, PencilIcon } from './icons';
import { UserProfile } from './UserProfile';
import { ProjectList } from './ProjectList';

const NavItem = ({ icon, title, stage: navStage, activeStage, updateProject, enabled }) => {
    const isCurrent = activeStage === navStage;
    
    return (
        <button 
            onClick={() => updateProject({ stage: navStage })}
            disabled={!enabled || isCurrent}
            className={`w-full flex items-center p-2.5 rounded-md text-left transition-colors ${
                isCurrent ? 'bg-slate-200 text-slate-800 font-semibold' : 
                enabled ? 'text-slate-700 hover:bg-slate-100' : 
                'text-slate-400 cursor-not-allowed'
            }`}
        >
            <div className={`w-8 h-8 rounded-md flex items-center justify-center mr-3 flex-shrink-0 bg-slate-100 ${
                isCurrent ? 'text-indigo-600' : 
                enabled ? 'text-slate-600' : 
                'text-slate-400'
            }`}>
                {icon}
            </div>
            <span className="flex-1 text-sm">{title}</span>
        </button>
    );
};

const EditableProjectName = ({ project, updateProject }: { project: Project, updateProject: (updates: Partial<Project>) => void }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(project.projectName || '');

    useEffect(() => {
        setName(project.projectName || '');
    }, [project.projectName]);

    const handleSave = () => {
        if (name.trim() && name !== project.projectName) {
            updateProject({ projectName: name.trim() });
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSave();
        } else if (e.key === 'Escape') {
            setName(project.projectName || '');
            setIsEditing(false);
        }
    };
    
    if (isEditing) {
        return (
            <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                className="w-full p-1 -m-1 text-sm font-semibold text-slate-800 bg-white rounded-md border border-indigo-400 focus:ring-1 focus:ring-indigo-500 outline-none"
                autoFocus
            />
        );
    }
    
    return (
        <div className="flex justify-between items-center group -m-1 p-1">
            <h4 className="font-semibold text-slate-800 truncate pr-2" title={project.projectName}>
                {project.projectName || 'New Project'}
            </h4>
            <button 
                onClick={() => setIsEditing(true)}
                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-indigo-600 transition-opacity flex-shrink-0"
                aria-label="Edit project name"
            >
                <PencilIcon className="w-4 h-4" />
            </button>
        </div>
    );
};

export const ProjectSidebar = ({ 
    project,
    projects,
    onContinueProject,
    updateProject, 
    onExit 
}: { 
    project: Project | null,
    projects: Project[],
    onContinueProject: (projectId: string) => void,
    updateProject: (updates: Partial<Project>) => void, 
    onExit: () => void 
}) => {
    
    const navItems = [
        { icon: <SparklesIcon className="w-5 h-5" />, title: "Regional Intelligence", stage: WorkflowStep.REGIONAL_INTELLIGENCE },
        { icon: <DocumentArrowUpIcon className="w-5 h-5" />, title: "Provide Project Details", stage: WorkflowStep.PROJECT_DETAILS_INPUT },
        { icon: <ClipboardListIcon className="w-5 h-5" />, title: "Supplier Strategy", stage: WorkflowStep.PROJECT_STRATEGY },
        { icon: <AdjustmentsHorizontalIcon className="w-5 h-5" />, title: "Configuration", stage: WorkflowStep.CONFIGURATION },
        { icon: <SlidersHorizontalIcon className="w-5 h-5" />, title: "AI Verification & Shortlist", stage: WorkflowStep.SHORTLISTING_AGENT },
    ];

    const currentStage = project?.stage || WorkflowStep.FORM_INPUT;
    const highestStageReached = project?.highestStageReached || currentStage;
    
    return (
        <div className="bg-white h-full p-4 flex flex-col border-r border-slate-200">
            <div className="pb-4 border-b border-slate-200 flex-shrink-0">
                <UserProfile onExit={onExit} />
            </div>

            <div className="flex-1 overflow-y-auto mt-4 pt-4 border-t border-slate-200 pr-2 -mr-2">
                <div className="mb-6">
                    <ProjectList projects={projects} onContinueProject={onContinueProject} activeProjectId={project?.id || null} />
                </div>
                
                {project && (
                    <div className="pt-6 border-t border-slate-200">
                        <div className="mb-6">
                            <h3 className="px-2.5 mb-2 text-xs font-semibold uppercase text-slate-400">Active Project</h3>
                            <div className="bg-slate-100 rounded-lg p-3 text-sm">
                                <EditableProjectName project={project} updateProject={updateProject} />
                                <p className="text-xs text-slate-500">{project.region || "Global"}</p>
                                {project.regionalReport?.version && <p className="text-xs text-indigo-600 font-medium mt-1">Report v{project.regionalReport.version}</p>}
                            </div>
                        </div>
                        
                        <div>
                            <h3 className="px-2.5 mb-2 text-xs font-semibold uppercase text-slate-400">Workflow</h3>
                            <div className="space-y-1">
                                {navItems.map(item => {
                                    let isEnabled = false;
                                    if (project) {
                                        const canNavigateToStage = highestStageReached >= item.stage;
                                        const isSkippedRegionalStep = item.stage === WorkflowStep.REGIONAL_INTELLIGENCE && project.regionalIntelligenceSkipped;
                                        isEnabled = canNavigateToStage && !isSkippedRegionalStep;
                                    }

                                    return (<NavItem 
                                        key={item.title}
                                        icon={item.icon}
                                        title={item.title}
                                        stage={item.stage}
                                        activeStage={currentStage}
                                        updateProject={updateProject}
                                        enabled={isEnabled}
                                    />);
                                })}
                                <div className={`w-full flex items-center p-2.5 rounded-md text-left ${currentStage === WorkflowStep.COMPLETE ? 'text-slate-700' : 'text-slate-400'}`}>
                                    <div className={`w-8 h-8 rounded-md flex items-center justify-center mr-3 flex-shrink-0 bg-slate-100 ${currentStage === WorkflowStep.COMPLETE ? 'text-green-600' : 'text-slate-400'}`}>
                                        <SparklesIcon className="w-5 h-5"/>
                                    </div>
                                    <span className={`flex-1 text-sm ${currentStage === WorkflowStep.COMPLETE && 'font-semibold'}`}>Complete</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            
            <div className="mt-auto pt-4 border-t border-slate-200 flex-shrink-0">
                <button onClick={onExit} className="w-full text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors p-2 rounded-md bg-indigo-50 hover:bg-indigo-100 flex items-center justify-center">
                    &larr; Exit Project View
                </button>
            </div>
        </div>
    );
};