
import React from 'react';
import { EducationSection } from '../types';

interface EducationViewProps {
    content: EducationSection[];
}

const EducationView: React.FC<EducationViewProps> = ({ content }) => {
    return (
        <div className="max-w-4xl mx-auto space-y-6">
             <h2 className="text-3xl font-bold text-center mb-8 text-white">Crypto Trading 101</h2>
            {content.map((section, index) => (
                <div key={index} className="bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-bold mb-2 text-blue-400">{section.title}</h3>
                    <p className="text-gray-300 leading-relaxed">{section.content}</p>
                </div>
            ))}
        </div>
    );
};

export default EducationView;
