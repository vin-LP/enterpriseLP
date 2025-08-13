
import React, { useRef, useEffect, useState } from 'react';
import { AiMessage, Project } from '../types';
import { SparklesIcon, LoadingSpinner, CheckCircleIcon, RefreshIcon, ExpandIcon, UserCircleIcon } from './icons';

const MessageIcon = ({ actor, status }: { actor: AiMessage['actor'], status: AiMessage['status'] }) => {
    if (status === 'pending') {
        return <LoadingSpinner className="w-5 h-5 text-indigo-600" />;
    }
    if (status === 'complete') {
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
    }
    if (actor === 'AI') {
        return <SparklesIcon className="w-5 h-5 text-indigo-500" />;
    }
    if (actor === 'User') {
        return <UserCircleIcon className="w-6 h-6 text-slate-500" />;
    }
    return <div className="w-4 h-4 bg-gray-300 rounded-full" />; // System
};

const AiTeammateMessage = ({ msg }: { msg: AiMessage }) => {
    let actorColor: string;
    let messageAlignment: string;
    let iconOrder: string;

    switch (msg.actor) {
        case 'AI':
            actorColor = 'text-indigo-800 bg-indigo-50 border-indigo-100';
            messageAlignment = 'items-start';
            iconOrder = 'space-x-3';
            break;
        case 'User':
            actorColor = 'text-gray-800 bg-white border-slate-200';
            messageAlignment = 'items-start flex-row-reverse';
            iconOrder = 'space-x-3 space-x-reverse';
            break;
        default: // System
             return (
                <div className="text-center text-xs text-slate-500 py-2">
                    <span>{msg.text}</span>
                    <time className="ml-2">({msg.timestamp})</time>
                </div>
            );
    }
    
    return (
        <div className={`flex ${messageAlignment} ${iconOrder} animate-fade-in-sm`}>
            <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <MessageIcon actor={msg.actor} status={msg.status} />
            </div>
            <div className={`flex-1 rounded-lg px-3 py-2 text-sm border ${actorColor} max-w-[85%]`}>
                 <p className="whitespace-pre-wrap">{msg.status === 'pending' ? '...' : msg.text}</p>
                <time className="text-xs text-gray-500 mt-1 block">{msg.timestamp}</time>
            </div>
        </div>
    );
};


const Tabs = ({ activeTab, setActiveTab }) => {
    const TABS = ["Actions", "Chat"];
    return (
        <div className="border-b border-slate-200">
            <nav className="-mb-px flex space-x-6 px-4" aria-label="Tabs">
                {TABS.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`${
                            activeTab === tab
                                ? 'border-indigo-500 text-indigo-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                        } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors focus:outline-none`}
                    >
                        {tab}
                    </button>
                ))}
            </nav>
        </div>
    );
};

export const ProjectAiTeammate = ({ project, onSendMessage }: { project: Project | null, onSendMessage: (projectId: string, message: string) => Promise<void>}) => {
    const [activeTab, setActiveTab] = React.useState("Chat");
    const [chatInput, setChatInput] = useState('');
    const messagesEndRef = useRef<null | HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'; // Reset height before calculating
            const scrollHeight = textareaRef.current.scrollHeight;
            textareaRef.current.style.height = `${scrollHeight}px`; // Set to new scroll height
        }
    }, [chatInput]);
    
    useEffect(() => {
        setTimeout(scrollToBottom, 100);
    }, [project?.messages]);

    useEffect(() => {
        if (activeTab === 'Chat' && textareaRef.current) {
            textareaRef.current.focus();
        }
    }, [activeTab]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (chatInput.trim() && project) {
            onSendMessage(project.id, chatInput.trim());
            setChatInput('');
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            // We can cast the event type as our handleSend function is compatible
            handleSend(e as any);
        }
    };

    const messages = project?.messages || [];

    return (
        <div className="bg-white h-full flex flex-col border-l border-slate-200">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                <h2 className="font-semibold text-lg text-slate-900">AI Teammate</h2>
                <div className="flex items-center space-x-3">
                    <button className="text-slate-400 hover:text-slate-600 transition-colors">
                        <RefreshIcon className="w-5 h-5"/>
                    </button>
                     <button className="text-slate-400 hover:text-slate-600 transition-colors">
                        <ExpandIcon className="w-5 h-5"/>
                    </button>
                </div>
            </div>
            <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="flex-1 p-4 overflow-y-auto bg-slate-50/50">
                 {messages.length > 0 ? (
                    <div className="space-y-5">
                        {messages.map((msg) => <AiTeammateMessage key={msg.id} msg={msg} />)}
                        <div ref={messagesEndRef} />
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center text-center">
                        <p className="text-sm text-slate-400">AI actions will appear here.</p>
                    </div>
                )}
            </div>
            <div className="p-4 border-t border-slate-200 bg-white">
                <form onSubmit={handleSend}>
                    <div className="flex items-end gap-2 border border-slate-300 rounded-xl focus-within:ring-2 focus-within:ring-indigo-400/50 focus-within:border-indigo-500 transition-all bg-white shadow-sm p-1">
                        <textarea
                            ref={textareaRef}
                            rows={1}
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={activeTab === 'Chat' ? "Send a message..." : "Chat is disabled"}
                            disabled={activeTab !== 'Chat' || !project}
                            className="flex-1 w-full bg-transparent border-none focus:ring-0 focus:outline-none resize-none text-sm text-slate-800 placeholder-slate-400 p-2"
                            style={{ maxHeight: '120px' }}
                        />
                        <button
                            type="submit"
                            disabled={!chatInput.trim() || activeTab !== 'Chat' || !project}
                            className="flex-shrink-0 w-9 h-9 mb-0.5 rounded-lg flex items-center justify-center transition-all duration-200 disabled:opacity-40 disabled:scale-95 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            aria-label="Send message"
                        >
                           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                              <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                           </svg>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
