import {
    Search, ChevronDown, Clock, Calendar, BarChart2, Layers,
    BarChartHorizontal, AlignLeft, TrendingUp, Mountain, Minus, Columns,
    List, LayoutGrid, ScatterChart, GitCompare, Sigma, LayoutTemplate,
    Square, Rows, Check
} from 'lucide-react';

interface TopbarProps {
    chartType?: string;
    onChartTypeChange?: (type: string) => void;
    timeframe?: string;
    onTimeframeChange?: (tf: string) => void;
    duration?: string;
    onDurationChange?: (dur: string) => void;
    activeIndicators?: Array<{ id: string, type: string }>;
    onAddIndicator?: (type: string) => void;
    onRemoveIndicator?: (id: string) => void;
}

export const Topbar = ({
    chartType = 'Candle',
    onChartTypeChange,
    timeframe = '5m',
    onTimeframeChange,
    duration = '1Y',
    onDurationChange,
    activeIndicators = [],
    onAddIndicator,
    onRemoveIndicator
}: TopbarProps) => {

    // Helper to get icon based on type
    const getChartIcon = () => {
        switch (chartType) {
            case 'Bar (OHLC)': return <BarChartHorizontal size={20} className="text-text-secondary rotate-90" />;
            case 'HLC': return <AlignLeft size={20} className="text-text-secondary rotate-90" />;
            case 'Line': return <TrendingUp size={20} className="text-text-secondary" />;
            case 'Area': return <Mountain size={20} className="text-text-secondary" />;
            case 'Baseline': return <Minus size={20} className="text-text-secondary" />;
            case 'Hollow Candle': return <Columns size={20} className="text-text-secondary" />;
            case 'Heikin Ashi': return <List size={20} className="text-text-secondary" />;
            case 'Renko': return <LayoutGrid size={20} className="text-text-secondary" />;
            case 'Scatter': return <ScatterChart size={20} className="text-text-secondary" />;
            default: return <BarChart2 size={20} className="text-text-secondary" />;
        }
    };

    return (
        <div className="h-12 bg-chart-bg border-b border-gray-800 flex items-center px-4 gap-4">
            {/* 1. Search Bar */}
            <div className="relative group w-40">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-accent-primary" size={18} />
                <input
                    type="text"
                    placeholder="Search..."
                    className="w-full bg-gray-900 border border-gray-700 rounded py-1 pl-8 pr-2 text-xs text-text-primary focus:border-accent-primary outline-none transition-all"
                />
            </div>

            <div className="h-6 w-px bg-gray-800 mx-2" />

            {/* 2. Dropdown 1: Timeframe */}
            <div className="relative flex items-center gap-1 cursor-pointer hover:bg-gray-800 px-2 py-1 rounded transition-colors group z-50">
                <Clock size={20} className="text-text-secondary" />
                <span className="text-sm font-medium text-text-primary">{timeframe}</span>
                <ChevronDown size={14} className="text-text-secondary" />

                <div className="absolute top-full left-0 mt-1 w-48 bg-chart-panel border border-gray-700 rounded shadow-xl hidden group-hover:block">
                    <div className="p-2 space-y-2">
                        <div>
                            <div className="text-xs font-semibold text-text-secondary mb-1 px-2">Minutes</div>
                            <div className="grid grid-cols-4 gap-1">
                                {['1', '5', '10', '15', '30'].map(m => (
                                    <div key={m} onClick={() => onTimeframeChange?.(`${m}m`)} className="text-center py-1 hover:bg-gray-700 rounded text-xs cursor-pointer text-text-primary">{m}m</div>
                                ))}
                            </div>
                        </div>
                        <div className="border-t border-gray-700 my-1"></div>
                        <div>
                            <div className="text-xs font-semibold text-text-secondary mb-1 px-2">Hours</div>
                            <div className="grid grid-cols-4 gap-1">
                                {['1', '2', '4'].map(h => (
                                    <div key={h} onClick={() => onTimeframeChange?.(`${h}h`)} className="text-center py-1 hover:bg-gray-700 rounded text-xs cursor-pointer text-text-primary">{h}h</div>
                                ))}
                            </div>
                        </div>
                        <div className="border-t border-gray-700 my-1"></div>
                        <div>
                            <div className="text-xs font-semibold text-text-secondary mb-1 px-2">Standard</div>
                            <div className="flex flex-col">
                                {['Daily', 'Weekly', 'Monthly', 'Quarterly'].map(s => (
                                    <div key={s} onClick={() => onTimeframeChange?.(s)} className="px-2 py-1 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary">{s}</div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Dropdown 2: Duration */}
            <div className="relative flex items-center gap-1 cursor-pointer hover:bg-gray-800 px-2 py-1 rounded transition-colors group z-40">
                <Calendar size={20} className="text-text-secondary" />
                <span className="text-sm font-medium text-text-primary">{duration}</span>
                <ChevronDown size={14} className="text-text-secondary" />

                <div className="absolute top-full left-0 mt-1 w-48 bg-chart-panel border border-gray-700 rounded shadow-xl hidden group-hover:block">
                    <div className="p-2 space-y-2">
                        <div>
                            <div className="text-xs font-semibold text-text-secondary mb-1 px-2">Months</div>
                            <div className="grid grid-cols-4 gap-1">
                                {['1', '2', '3', '4', '6', '9'].map(m => (
                                    <div key={m} onClick={() => onDurationChange?.(`${m}M`)} className="text-center py-1 hover:bg-gray-700 rounded text-xs cursor-pointer text-text-primary">{m}M</div>
                                ))}
                            </div>
                        </div>
                        <div className="border-t border-gray-700 my-1"></div>
                        <div onClick={() => onDurationChange?.('YTD')} className="px-2 py-1 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary">Year-to-Date</div>
                        <div className="border-t border-gray-700 my-1"></div>
                        <div>
                            <div className="text-xs font-semibold text-text-secondary mb-1 px-2">Years</div>
                            <div className="grid grid-cols-4 gap-1">
                                {['1', '2', '3', '5'].map(y => (
                                    <div key={y} onClick={() => onDurationChange?.(`${y}Y`)} className="text-center py-1 hover:bg-gray-700 rounded text-xs cursor-pointer text-text-primary">{y}Y</div>
                                ))}
                            </div>
                        </div>
                        <div className="border-t border-gray-700 my-1"></div>
                        <div className="px-2 py-1 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary">Date Range...</div>
                    </div>
                </div>
            </div>

            {/* 4. Dropdown 3: Chart Style */}
            <div className="relative flex items-center gap-1 cursor-pointer hover:bg-gray-800 px-2 py-1 rounded transition-colors group z-30">
                {getChartIcon()}
                <span className="text-sm font-medium text-text-primary">{chartType}</span>
                <ChevronDown size={14} className="text-text-secondary" />

                <div className="absolute top-full left-0 mt-1 w-56 bg-chart-panel border border-gray-700 rounded shadow-xl hidden group-hover:block">
                    <div className="p-2 grid grid-cols-1 gap-0.5">
                        <div onClick={() => onChartTypeChange?.('Candle')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <BarChart2 size={20} className="text-text-secondary" />
                            <span>Candle</span>
                        </div>
                        <div onClick={() => onChartTypeChange?.('Bar (OHLC)')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <BarChartHorizontal size={20} className="text-text-secondary rotate-90" />
                            <span>Bar (OHLC)</span>
                        </div>
                        <div onClick={() => onChartTypeChange?.('HLC')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <AlignLeft size={20} className="text-text-secondary rotate-90" />
                            <span>HLC</span>
                        </div>
                        <div onClick={() => onChartTypeChange?.('Line')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <TrendingUp size={20} className="text-text-secondary" />
                            <span>Line</span>
                        </div>
                        <div onClick={() => onChartTypeChange?.('Area')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <Mountain size={20} className="text-text-secondary" />
                            <span>Area</span>
                        </div>
                        <div onClick={() => onChartTypeChange?.('Baseline')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <Minus size={20} className="text-text-secondary" />
                            <span>Baseline</span>
                        </div>
                        <div className="border-t border-gray-700 my-1"></div>
                        <div onClick={() => onChartTypeChange?.('Hollow Candle')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <Columns size={20} className="text-text-secondary" />
                            <span>Hollow Candle</span>
                        </div>
                        <div onClick={() => onChartTypeChange?.('Heikin Ashi')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <List size={20} className="text-text-secondary" />
                            <span>Heikin Ashi</span>
                        </div>
                        <div onClick={() => onChartTypeChange?.('Renko')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <LayoutGrid size={20} className="text-text-secondary" />
                            <span>Renko</span>
                        </div>
                        <div onClick={() => onChartTypeChange?.('Scatter')} className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <ScatterChart size={20} className="text-text-secondary" />
                            <span>Scatter</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="h-6 w-px bg-gray-800 mx-2" />

            {/* 5. Dropdown: Indicators */}
            <div className="relative flex items-center gap-1 cursor-pointer hover:bg-gray-800 px-2 py-1 rounded transition-colors group z-50">
                <Layers size={20} className="text-text-secondary" />
                <span className="text-sm font-medium text-text-primary">Indicators</span>
                <ChevronDown size={14} className="text-text-secondary" />
                {activeIndicators.length > 0 && <span className="flex h-2 w-2 rounded-full bg-accent-primary absolute top-1 right-1"></span>}

                <div className="absolute top-full left-0 mt-1 w-56 bg-chart-panel border border-gray-700 rounded shadow-xl hidden group-hover:block max-h-96 overflow-y-auto">
                    <div className="p-2 space-y-1">
                        <div className="text-xs font-semibold text-text-secondary mb-1 px-2">Trend</div>
                        {['SMA', 'EMA', 'Bollinger Bands', 'Alligator', 'Camarilla Pivots'].map(indType => {
                            const active = activeIndicators.find(i => i.type === indType);
                            return (
                                <div
                                    key={indType}
                                    onClick={() => active ? onRemoveIndicator?.(active.id) : onAddIndicator?.(indType)}
                                    className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center justify-between"
                                >
                                    <span>{indType}</span>
                                    {active && <Check size={18} className="text-accent-primary" />}
                                </div>
                            );
                        })}
                        <div className="border-t border-gray-700 my-1"></div>
                        <div className="text-xs font-semibold text-text-secondary mb-1 px-2">Oscillators</div>
                        {['RSI', 'MACD', 'ATR'].map(indType => {
                            const active = activeIndicators.find(i => i.type === indType);
                            return (
                                <div
                                    key={indType}
                                    onClick={() => active ? onRemoveIndicator?.(active.id) : onAddIndicator?.(indType)}
                                    className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center justify-between"
                                >
                                    <span>{indType}</span>
                                    {active && <Check size={18} className="text-accent-primary" />}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* 6. Button: Compare */}
            <button className="flex items-center gap-1 cursor-pointer hover:bg-gray-800 px-2 py-1 rounded transition-colors text-text-primary">
                <GitCompare size={20} className="text-text-secondary" />
                <span className="text-sm font-medium">Compare</span>
            </button>

            {/* 7. Button: f(x) */}
            <button className="flex items-center gap-1 cursor-pointer hover:bg-gray-800 px-2 py-1 rounded transition-colors text-text-primary">
                <Sigma size={20} className="text-text-secondary" />
                <span className="text-sm font-medium">f(x)</span>
            </button>

            {/* 8. Dropdown: Grid */}
            <div className="relative flex items-center gap-1 cursor-pointer hover:bg-gray-800 px-2 py-1 rounded transition-colors group z-20">
                <LayoutTemplate size={20} className="text-text-secondary" />
                <span className="text-sm font-medium text-text-primary">Grid</span>
                <ChevronDown size={14} className="text-text-secondary" />

                <div className="absolute top-full left-0 mt-1 w-48 bg-chart-panel border border-gray-700 rounded shadow-xl hidden group-hover:block">
                    <div className="p-2 space-y-1">
                        <div className="text-xs font-semibold text-text-secondary mb-1 px-2">Chart Layout</div>
                        <div className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <Square size={20} className="text-text-secondary" />
                            <span>Single</span>
                        </div>
                        <div className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <Columns size={20} className="text-text-secondary" />
                            <span>2 Columns</span>
                        </div>
                        <div className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <Rows size={20} className="text-text-secondary" />
                            <span>2 Rows</span>
                        </div>
                        <div className="px-2 py-1.5 hover:bg-gray-700 rounded text-sm cursor-pointer text-text-primary flex items-center gap-3">
                            <LayoutGrid size={20} className="text-text-secondary" />
                            <span>4 Grid</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* 9. Button: Settings */}
            <button className="flex items-center gap-1 cursor-pointer hover:bg-gray-800 px-2 py-1 rounded transition-colors text-text-primary border-l border-gray-800 pl-4">
                <Clock size={20} className="text-text-secondary" />
                <span className="text-sm font-medium">Settings</span>
            </button>

        </div>
    );
};
