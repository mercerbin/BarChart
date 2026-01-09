import React, { useRef, useState } from 'react';
import { ChartComponent } from './components/ChartComponent';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Topbar } from './components/Topbar';
import { MainNavigation } from './components/MainNavigation';
import { ChartLegend } from './components/ChartLegend';
import { DrawingToolbar } from './components/DrawingToolbar';
import { useWebSocket } from './hooks/useWebSocket';

function App() {
  const { lastMessage } = useWebSocket('ws://localhost:8000/ws');
  const [chartType, setChartType] = useState('Candle');
  const [timeframe, setTimeframe] = useState('5m');
  const [duration, setDuration] = useState('1Y');

  // Indicator State
  const [activeIndicators, setActiveIndicators] = useState<Array<{ id: string, type: string }>>([]);

  // Drawing & Utility State
  const [activeDrawingTool, setActiveDrawingTool] = useState<string | null>(null);
  const [isMagnetEnabled, setIsMagnetEnabled] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const handleAddIndicator = (type: string) => {
    setActiveIndicators(prev => [...prev, { id: `${type}-${Date.now()}`, type }]);
  };

  const handleRemoveIndicator = (id: string) => {
    setActiveIndicators(prev => prev.filter(i => i.id !== id));
  };

  // Basic safe price default or extraction
  const currentPrice = lastMessage?.price ?? null;

  return (
    <div className={`flex flex-col h-full bg-chart-bg text-text-primary ${isMaximized ? 'fixed inset-0 z-[100]' : ''}`}>
      {!isMaximized && <MainNavigation />}
      <main className="flex-1 flex overflow-hidden">

        {/* Left Toolbar */}
        <DrawingToolbar
          activeTool={activeDrawingTool}
          onToolSelect={setActiveDrawingTool}
          isMagnetEnabled={isMagnetEnabled}
          setIsMagnetEnabled={setIsMagnetEnabled}
          isLocked={isLocked}
          setIsLocked={setIsLocked}
          onMaximize={() => setIsMaximized(true)}
          onMinimize={() => setIsMaximized(false)}
          isMaximized={isMaximized}
        />

        {/* Chart Area - Full Width */}
        <div className="flex-1 flex flex-col relative min-w-0">
          {!isMaximized && (
            <ChartLegend symbol="AAPL" price={currentPrice} />
          )}
          <Topbar
            chartType={chartType}
            onChartTypeChange={setChartType}
            timeframe={timeframe}
            onTimeframeChange={setTimeframe}
            duration={duration}
            onDurationChange={setDuration}
            activeIndicators={activeIndicators}
            onAddIndicator={handleAddIndicator}
            onRemoveIndicator={handleRemoveIndicator}
          />
          <div className="flex-1 relative">
            <ErrorBoundary>
              <ChartComponent
                lastMessage={lastMessage}
                chartType={chartType}
                timeframe={timeframe}
                duration={duration}
                activeIndicators={activeIndicators}
                onRemoveIndicator={handleRemoveIndicator}
                activeDrawingTool={activeDrawingTool}
                isMagnetEnabled={isMagnetEnabled}
                isLocked={isLocked}
              />
            </ErrorBoundary>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
