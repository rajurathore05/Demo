
import React from 'react';
// A very basic markdown-to-html converter
const parseMarkdown = (text: string) => {
    let html = text
        // bold
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        // lists
        .replace(/^\* (.*$)/gm, '<ul class="list-disc list-inside"><li>$1</li></ul>')
        .replace(/<\/ul>\n<ul/g, ''); // Join consecutive list items
    return { __html: html };
};

interface MarkdownProps {
    content: string;
}

export const Markdown: React.FC<MarkdownProps> = ({ content }) => {
    return <div className="prose prose-invert text-white" dangerouslySetInnerHTML={parseMarkdown(content)} />;
};
