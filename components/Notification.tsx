
import React from 'react';

interface NotificationProps {
    message: string;
    type: 'success' | 'error';
}

const Notification: React.FC<NotificationProps> = ({ message, type }) => {
    const bgColor = type === 'success' ? 'bg-green-600' : 'bg-red-600';

    return (
        <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 p-4 rounded-lg text-white font-semibold shadow-lg z-50 transition-transform transform animate-bounce-in ${bgColor}`}>
            {message}
             <style>{`
                @keyframes bounce-in {
                    0% {
                        opacity: 0;
                        transform: translateX(-50%) scale(0.3);
                    }
                    50% {
                        opacity: 1;
                        transform: translateX(-50%) scale(1.05);
                    }
                    70% {
                        transform: translateX(-50%) scale(0.9);
                    }
                    100% {
                        transform: translateX(-50%) scale(1);
                    }
                }
                .animate-bounce-in {
                    animation: bounce-in 0.5s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default Notification;
