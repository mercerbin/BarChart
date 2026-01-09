import React from 'react';

interface ChartLegendProps {
    symbol: string;
    price: number | null;
    change?: number; // Optional for now
}

export const ChartLegend = ({ symbol, price }: ChartLegendProps) => {
    const displayPrice = price !== null ? price.toFixed(2) : '---';
    const isUp = price !== null && price >= 111.26; // Keeping the reference price logic for color for now

    return (
        <div className="px-4 py-2 border-b border-gray-800 bg-chart-bg flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="flex items-baseline gap-2">
                    <h2 className="text-xl font-bold text-text-primary">{symbol}</h2>
                    <span className="text-xs text-text-secondary px-1.5 py-0.5 rounded bg-gray-800">1D</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`text-2xl font-mono font-medium ${isUp ? 'text-chart-up' : 'text-chart-down'}`}>
                        {displayPrice}
                    </span>
                    <span className="text-xs text-text-secondary">USD</span>
                </div>
            </div>
        </div>
    );
};
