


import React from 'react';
import { ProjectSidebar } from './ProjectSidebar';
import { ProjectWorkspace } from './HeroSection';
import { ProjectAiTeammate } from './ModuleSelector';
import { Project, WorkflowStep, AiMessage, DetailedCommodity } from '../types';

export const SupplierFinderWorkflow = ({ 
    project,
    projects,
    onContinueProject,
    onExit,
    onInitiateProject,
    updateProject,
    onAddResearchRequest,
    onAnalyzeProjectDetails,
    addMessage,
    onGenerateConfigDefinitions,
    onGenerateRegionalUnderstanding,
    onSkipToDetails,
    onProceedToDetailsInput,
    onSendMessage,
}: {
    project: Project | null;
    projects: Project[];
    onContinueProject: (projectId: string) => void;
    onExit: () => void;
    onInitiateProject: (projectId: string, commodity: string, region: string, criteria: string) => Promise<void>;
    updateProject: (projectId: string, updates: Partial<Project>) => void;
    onAddResearchRequest: (projectId: string, topic: string, text: string) => void;
    onAnalyzeProjectDetails: (projectId: string, commodities: DetailedCommodity[], regionOverride?: string) => Promise<void>;
    addMessage: (projectId: string, actor: AiMessage['actor'], text: string, status?: AiMessage['status']) => void;
    onGenerateConfigDefinitions: (projectId: string) => Promise<void>;
    onGenerateRegionalUnderstanding: (projectId: string) => Promise<void>;
    onSkipToDetails: (projectId: string, commodity: string, region: string, criteria: string) => void;
    onProceedToDetailsInput: (projectId: string) => void;
    onSendMessage: (projectId: string, message: string) => Promise<void>;
}) => {

    const updateCurrentProject = (updates: Partial<Project>) => {
        if (project) {
            updateProject(project.id, updates);
        }
    };

    return (
        <div className="flex h-screen max-h-screen bg-slate-50 overflow-hidden">
            <div className="w-[320px] flex-shrink-0">
                <ProjectSidebar 
                    project={project}
                    projects={projects}
                    onContinueProject={onContinueProject}
                    onExit={onExit} 
                    updateProject={updateCurrentProject}
                />
            </div>
            <main className="flex-1 overflow-y-auto bg-white">
                <ProjectWorkspace 
                    project={project}
                    onInitiateProject={onInitiateProject}
                    updateProject={updateProject}
                    onAddResearchRequest={onAddResearchRequest}
                    onAnalyzeProjectDetails={onAnalyzeProjectDetails}
                    addMessage={addMessage}
                    onGenerateConfigDefinitions={onGenerateConfigDefinitions}
                    onGenerateRegionalUnderstanding={onGenerateRegionalUnderstanding}
                    onSkipToDetails={onSkipToDetails}
                    onProceed={onProceedToDetailsInput}
                    onExit={onExit}
                />
            </main>
            <div className="w-[400px] flex-shrink-0">
                <ProjectAiTeammate 
                    project={project}
                    onSendMessage={onSendMessage}
                />
            </div>
        </div>
    );
};