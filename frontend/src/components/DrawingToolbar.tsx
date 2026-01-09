
import {
    TrendingUp,
    Percent,
    Circle,
    ArrowUp,
    Type,
    CalendarRange,
    Magnet,
    Lock,
    Maximize2,
    Minimize2
} from 'lucide-react';

interface Props {
    activeTool: string | null;
    onToolSelect: (tool: string | null) => void;
    isMagnetEnabled: boolean;
    setIsMagnetEnabled: (val: boolean) => void;
    isLocked: boolean;
    setIsLocked: (val: boolean) => void;
    onMaximize: () => void;
    onMinimize: () => void;
    isMaximized: boolean;
}

export const DrawingToolbar = ({
    activeTool,
    onToolSelect,
    isMagnetEnabled,
    setIsMagnetEnabled,
    isLocked,
    setIsLocked,
    onMaximize,
    onMinimize,
    isMaximized
}: Props) => {

    const tools = [
        { id: 'trend', icon: TrendingUp, title: 'Trend Line' },
        { id: 'fib', icon: Percent, title: 'Retracement' },
        { id: 'ellipse', icon: Circle, title: 'Ellipse' },
        { id: 'arrow', icon: ArrowUp, title: 'Arrow Up' },
        { id: 'text', icon: Type, title: 'Text / Annotation' },
        { id: 'date', icon: CalendarRange, title: 'Date Range' },
    ];

    const toggleTool = (id: string) => {
        onToolSelect(activeTool === id ? null : id);
    };

    return (
        <div className="w-14 border-r border-gray-800 bg-chart-panel flex flex-col items-center py-4 gap-4 z-[100]">

            {/* Main Drawing Tools */}
            {tools.map(tool => (
                <button
                    key={tool.id}
                    onClick={() => toggleTool(tool.id)}
                    className={`p-2 rounded transition-colors group relative ${activeTool === tool.id
                        ? 'text-accent-primary bg-gray-800'
                        : 'text-text-secondary hover:text-text-primary hover:bg-gray-800'
                        }`}
                    title={tool.title}
                >
                    <tool.icon size={24} />
                </button>
            ))}

            <div className="w-6 h-px bg-gray-700 my-1"></div>

            {/* Snap to closest price (Magnet) */}
            <button
                onClick={() => setIsMagnetEnabled(!isMagnetEnabled)}
                className={`p-2 rounded transition-colors group relative ${isMagnetEnabled
                    ? 'text-accent-primary bg-gray-800'
                    : 'text-text-secondary hover:text-text-primary hover:bg-gray-800'
                    }`}
                title="Snap to Price"
            >
                <Magnet size={24} />
            </button>

            {/* Lock/Unlock All */}
            <button
                onClick={() => setIsLocked(!isLocked)}
                className={`p-2 rounded transition-colors group relative ${isLocked
                    ? 'text-accent-primary bg-gray-800'
                    : 'text-text-secondary hover:text-text-primary hover:bg-gray-800'
                    }`}
                title={isLocked ? "Unlock All Drawings" : "Lock All Drawings"}
            >
                <Lock size={24} />
            </button>

            <div className="flex-1"></div>

            {/* Maximize / Minimize */}
            {!isMaximized ? (
                <button
                    onClick={onMaximize}
                    className="p-2 text-text-secondary hover:text-text-primary hover:bg-gray-800 rounded transition-colors group relative"
                    title="Maximize"
                >
                    <Maximize2 size={24} />
                </button>
            ) : (
                <button
                    onClick={onMinimize}
                    className="p-2 text-text-secondary hover:text-text-primary hover:bg-gray-800 rounded transition-colors group relative"
                    title="Minimize"
                >
                    <Minimize2 size={24} />
                </button>
            )}

        </div>
    );
};
