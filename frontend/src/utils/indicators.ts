export const calculateSMA = (data: { time: number; close: number }[], period: number) => {
    const smaData = [];
    for (let i = 0; i < data.length; i++) {
        if (i < period - 1) {
            continue;
        }
        let sum = 0;
        for (let j = 0; j < period; j++) {
            sum += data[i - j].close;
        }
        smaData.push({
            time: data[i].time,
            value: sum / period,
        });
    }
    return smaData;
};

export const calculateEMA = (data: { time: number; close: number }[], period: number) => {
    const emaData = [];
    const k = 2 / (period + 1);

    // Start with SMA for the first point
    let sum = 0;
    if (data.length < period) return [];

    for (let j = 0; j < period; j++) {
        sum += data[j].close;
    }
    let prevEma = sum / period;

    // We can only start outputting EMA after the first period is done, or we backfill.
    // Standard approach: First EMA value = SMA of first 'period' candles.
    // Then EMA = (Close - prevEMA) * k + prevEMA

    // Push the initial point
    emaData.push({ time: data[period - 1].time, value: prevEma });

    for (let i = period; i < data.length; i++) {
        const close = data[i].close;
        const ema = (close - prevEma) * k + prevEma;
        emaData.push({ time: data[i].time, value: ema });
        prevEma = ema;
    }
    return emaData;
};

export const calculateBollingerBands = (data: { time: number; close: number }[], period: number = 20, multiplier: number = 2) => {
    const bbData: { time: number; upper: number; middle: number; lower: number }[] = [];

    for (let i = 0; i < data.length; i++) {
        if (i < period - 1) continue;

        // Calculate SMA (Middle Band)
        let sum = 0;
        for (let j = 0; j < period; j++) {
            sum += data[i - j].close;
        }
        const middle = sum / period;

        // Calculate Standard Deviation
        let sumSqDiff = 0;
        for (let j = 0; j < period; j++) {
            sumSqDiff += Math.pow(data[i - j].close - middle, 2);
        }
        const stdDev = Math.sqrt(sumSqDiff / period);

        const upper = middle + (multiplier * stdDev);
        const lower = middle - (multiplier * stdDev);

        bbData.push({
            time: data[i].time,
            upper,
            middle,
            lower
        });
    }
    return bbData;
};

// Bill Williams Alligator
// Jaw (Blue): 13-period SMMA (Smoothed Moving Average), shifted 8 bars into future
// Teeth (Red): 8-period SMMA, shifted 5 bars into future
// Lips (Green): 5-period SMMA, shifted 3 bars into future
// Note: SMMA is similar to EMA but with different weighting.
// SMMA_i = (Sum_1 / n) for first, then (PrevSum - PrevSMMA + Close) / n
// Or more simply: SMMA = (PrevSMMA * (n - 1) + Close) / n 
const calculateSMMA = (data: { time: number; close: number }[], period: number) => {
    const smmaData = [];
    if (data.length < period) return [];

    let sum = 0;
    for (let j = 0; j < period; j++) {
        sum += data[j].close;
    }
    let prevSmma = sum / period;

    // First value at index = period - 1
    smmaData.push({ scaleIndex: period - 1, value: prevSmma });

    for (let i = period; i < data.length; i++) {
        const close = data[i].close;
        const smma = (prevSmma * (period - 1) + close) / period;
        smmaData.push({ scaleIndex: i, value: smma });
        prevSmma = smma;
    }
    return smmaData;
};

export const calculateAlligator = (data: { time: number; close: number }[]) => {
    const p = {
        jawPeriod: 13,
        jawShift: 8,
        teethPeriod: 8,
        teethShift: 5,
        lipsPeriod: 5,
        lipsShift: 3
    };

    const jawRaw = calculateSMMA(data, p.jawPeriod);
    const teethRaw = calculateSMMA(data, p.teethPeriod);
    const lipsRaw = calculateSMMA(data, p.lipsPeriod);

    const result = {
        jaw: [] as { time: number; value: number }[],
        teeth: [] as { time: number; value: number }[],
        lips: [] as { time: number; value: number }[]
    };

    const addToSeries = (raw: { scaleIndex: number, value: number }[], shift: number, target: { time: number, value: number }[]) => {
        raw.forEach(item => {
            const outputIndex = item.scaleIndex + shift;
            if (outputIndex < data.length) {
                target.push({ time: data[outputIndex].time, value: item.value });
            }
        });
    };

    addToSeries(jawRaw, p.jawShift, result.jaw);
    addToSeries(teethRaw, p.teethShift, result.teeth);
    addToSeries(lipsRaw, p.lipsShift, result.lips);

    return result;
};

// RSI
export const calculateRSI = (data: { time: number; close: number }[], period: number = 14) => {
    if (data.length <= period) return [];

    const rsiData = [];
    let gains = 0;
    let losses = 0;

    // First average gain/loss
    for (let i = 1; i <= period; i++) {
        const change = data[i].close - data[i - 1].close;
        if (change > 0) gains += change;
        else losses += Math.abs(change);
    }

    let avgGain = gains / period;
    let avgLoss = losses / period;

    // First RSI
    let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    let rsi = 100 - (100 / (1 + rs));
    rsiData.push({ time: data[period].time, value: rsi });

    // Subsequent
    for (let i = period + 1; i < data.length; i++) {
        const change = data[i].close - data[i - 1].close;
        let gain = change > 0 ? change : 0;
        let loss = change < 0 ? Math.abs(change) : 0;

        avgGain = ((avgGain * (period - 1)) + gain) / period;
        avgLoss = ((avgLoss * (period - 1)) + loss) / period;

        rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi = 100 - (100 / (1 + rs));
        rsiData.push({ time: data[i].time, value: rsi });
    }
    return rsiData;
};


// Camarilla Pivots
// Requires High, Low, Close of the PREVIOUS session (usually Day).
// Since we might be on a timeframe where we don't naturally strictly separate days in this array,
// we will assume the User passes in the High, Low, Close of the "Reference Period".
// But typically users want to see pivots for the current day based on yesterday.
// For this implementation, we will export a function that accepts H, L, C and returns levels,
// which the UI can draw as static lines or a series of constant lines.
export const calculateCamarillaLevels = (high: number, low: number, close: number) => {
    const range = high - low;
    const r4 = close + range * 1.1 / 2;
    const r3 = close + range * 1.1 / 4;
    const r2 = close + range * 1.1 / 6;
    const r1 = close + range * 1.1 / 12;
    const s1 = close - range * 1.1 / 12;
    const s2 = close - range * 1.1 / 6;
    const s3 = close - range * 1.1 / 4;
    const s4 = close - range * 1.1 / 2;

    return { r4, r3, r2, r1, s1, s2, s3, s4 };
};

// MACD
export const calculateMACD = (data: { time: number; close: number }[], fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) => {
    // 1. Calculate Fast EMA
    const fastEMA = calculateEMA(data, fastPeriod);
    // 2. Calculate Slow EMA
    const slowEMA = calculateEMA(data, slowPeriod);

    // Align them by time. slowEMA will be shorter.
    // Map time -> value
    const fastMap = new Map(fastEMA.map(i => [i.time, i.value]));

    const macdLine = [];
    for (const s of slowEMA) {
        const fVal = fastMap.get(s.time);
        if (fVal !== undefined) {
            macdLine.push({ time: s.time, close: fVal - s.value }); // Structure as 'close' for EMA input
        }
    }

    // 3. Signal Line = EMA of MACD Line
    const signalLine = calculateEMA(macdLine, signalPeriod);

    // 4. Histogram = MACD - Signal
    const signalMap = new Map(signalLine.map(s => [s.time, s.value]));

    const result = [];
    for (const m of macdLine) {
        const sVal = signalMap.get(m.time);
        if (sVal !== undefined) {
            result.push({
                time: m.time,
                macd: m.close,
                signal: sVal,
                histogram: m.close - sVal
            });
        }
    }
    return result;
};

// ATR
export const calculateATR = (data: { time: number; high: number; low: number; close: number }[], period = 14) => {
    if (data.length <= period) return [];

    const trValues = [];
    // TR = max(high-low, abs(high-prevClose), abs(low-prevClose))
    // First TR is simply high-low
    trValues.push(data[0].high - data[0].low);

    for (let i = 1; i < data.length; i++) {
        const high = data[i].high;
        const low = data[i].low;
        const prevClose = data[i - 1].close;

        const tr = Math.max(
            high - low,
            Math.abs(high - prevClose),
            Math.abs(low - prevClose)
        );
        trValues.push(tr);
    }

    // Now Wilder's Smoothing for ATR
    // Init ATR = Average of first 'period' TRs
    let sum = 0;
    for (let i = 0; i < period; i++) sum += trValues[i];
    let prevAtr = sum / period;

    const result = [];
    // Push first one at index = period-1 in original data? 
    // trValues[0] corresponds to data[0]. 
    // We consumed trValues[0]...trValues[period-1].
    result.push({ time: data[period - 1].time, value: prevAtr });

    for (let i = period; i < trValues.length; i++) {
        const currentTr = trValues[i];
        // ATR = (PrevATR * (n-1) + CurrentTR) / n
        const atr = (prevAtr * (period - 1) + currentTr) / period;
        result.push({ time: data[i].time, value: atr });
        prevAtr = atr;
    }
    return result;
};
