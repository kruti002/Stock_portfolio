import React from 'react';

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    title?: string;
}

export default function GlassCard({ children, className = '', title }: GlassCardProps) {
    return (
        <div className={`glass-card ${className}`} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {title && <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-secondary)' }}>{title}</h3>}
            {children}
        </div>
    );
}
