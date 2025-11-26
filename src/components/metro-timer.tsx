// Seven-segment LED digit segments
// Each segment: [a, b, c, d, e, f, g] - true means segment is ON
const DIGIT_SEGMENTS: Record<string, boolean[]> = {
    '0': [true, true, true, true, true, true, false],
    '1': [false, true, true, false, false, false, false],
    '2': [true, true, false, true, true, false, true],
    '3': [true, true, true, true, false, false, true],
    '4': [false, true, true, false, false, true, true],
    '5': [true, false, true, true, false, true, true],
    '6': [true, false, true, true, true, true, true],
    '7': [true, true, true, false, false, false, false],
    '8': [true, true, true, true, true, true, true],
    '9': [true, true, true, true, false, true, true],
    '-': [false, false, false, false, false, false, true],
};

interface LEDDigitProps {
    value: string;
    color?: string;
    size?: 'sm' | 'md' | 'lg';
}

// Single LED digit component
function LEDDigit({ value, color = '#ff6b35', size = 'md' }: LEDDigitProps) {
    const segments = DIGIT_SEGMENTS[value] || DIGIT_SEGMENTS['-'];
    
    const sizes = {
        sm: { width: 20, height: 36, thickness: 3, gap: 1 },
        md: { width: 32, height: 56, thickness: 5, gap: 2 },
        lg: { width: 48, height: 84, thickness: 7, gap: 3 },
    };
    
    const s = sizes[size];
    const segmentColor = color;
    const offColor = `${color}15`;

    return (
        <svg 
            width={s.width} 
            height={s.height} 
            viewBox={`0 0 ${s.width} ${s.height}`}
            className="drop-shadow-lg"
            style={{ filter: `drop-shadow(0 0 4px ${color}40)` }}
        >
            {/* Segment A - top */}
            <polygon
                points={`${s.gap + s.thickness},${s.gap} ${s.width - s.gap - s.thickness},${s.gap} ${s.width - s.gap - s.thickness * 1.5},${s.gap + s.thickness} ${s.gap + s.thickness * 1.5},${s.gap + s.thickness}`}
                fill={segments[0] ? segmentColor : offColor}
                style={segments[0] ? { filter: `drop-shadow(0 0 3px ${color})` } : {}}
            />
            {/* Segment B - top right */}
            <polygon
                points={`${s.width - s.gap},${s.gap + s.thickness} ${s.width - s.gap},${s.height / 2 - s.gap} ${s.width - s.gap - s.thickness},${s.height / 2 - s.thickness / 2} ${s.width - s.gap - s.thickness},${s.gap + s.thickness * 1.5}`}
                fill={segments[1] ? segmentColor : offColor}
                style={segments[1] ? { filter: `drop-shadow(0 0 3px ${color})` } : {}}
            />
            {/* Segment C - bottom right */}
            <polygon
                points={`${s.width - s.gap},${s.height / 2 + s.gap} ${s.width - s.gap},${s.height - s.gap - s.thickness} ${s.width - s.gap - s.thickness},${s.height - s.gap - s.thickness * 1.5} ${s.width - s.gap - s.thickness},${s.height / 2 + s.thickness / 2}`}
                fill={segments[2] ? segmentColor : offColor}
                style={segments[2] ? { filter: `drop-shadow(0 0 3px ${color})` } : {}}
            />
            {/* Segment D - bottom */}
            <polygon
                points={`${s.gap + s.thickness},${s.height - s.gap} ${s.width - s.gap - s.thickness},${s.height - s.gap} ${s.width - s.gap - s.thickness * 1.5},${s.height - s.gap - s.thickness} ${s.gap + s.thickness * 1.5},${s.height - s.gap - s.thickness}`}
                fill={segments[3] ? segmentColor : offColor}
                style={segments[3] ? { filter: `drop-shadow(0 0 3px ${color})` } : {}}
            />
            {/* Segment E - bottom left */}
            <polygon
                points={`${s.gap},${s.height / 2 + s.gap} ${s.gap + s.thickness},${s.height / 2 + s.thickness / 2} ${s.gap + s.thickness},${s.height - s.gap - s.thickness * 1.5} ${s.gap},${s.height - s.gap - s.thickness}`}
                fill={segments[4] ? segmentColor : offColor}
                style={segments[4] ? { filter: `drop-shadow(0 0 3px ${color})` } : {}}
            />
            {/* Segment F - top left */}
            <polygon
                points={`${s.gap},${s.gap + s.thickness} ${s.gap + s.thickness},${s.gap + s.thickness * 1.5} ${s.gap + s.thickness},${s.height / 2 - s.thickness / 2} ${s.gap},${s.height / 2 - s.gap}`}
                fill={segments[5] ? segmentColor : offColor}
                style={segments[5] ? { filter: `drop-shadow(0 0 3px ${color})` } : {}}
            />
            {/* Segment G - middle */}
            <polygon
                points={`${s.gap + s.thickness},${s.height / 2} ${s.gap + s.thickness * 1.5},${s.height / 2 - s.thickness / 2} ${s.width - s.gap - s.thickness * 1.5},${s.height / 2 - s.thickness / 2} ${s.width - s.gap - s.thickness},${s.height / 2} ${s.width - s.gap - s.thickness * 1.5},${s.height / 2 + s.thickness / 2} ${s.gap + s.thickness * 1.5},${s.height / 2 + s.thickness / 2}`}
                fill={segments[6] ? segmentColor : offColor}
                style={segments[6] ? { filter: `drop-shadow(0 0 3px ${color})` } : {}}
            />
        </svg>
    );
}

// Colon separator for time display
function LEDColon({ color = '#ff6b35', size = 'md', blink = true }: { color?: string; size?: 'sm' | 'md' | 'lg'; blink?: boolean }) {
    const sizes = { sm: 6, md: 10, lg: 14 };
    const dotSize = sizes[size];
    
    return (
        <div className={`flex flex-col gap-2 justify-center ${blink ? 'animate-pulse' : ''}`}>
            <div 
                className="rounded-full"
                style={{ 
                    width: dotSize, 
                    height: dotSize, 
                    backgroundColor: color,
                    boxShadow: `0 0 6px ${color}`
                }}
            />
            <div 
                className="rounded-full"
                style={{ 
                    width: dotSize, 
                    height: dotSize, 
                    backgroundColor: color,
                    boxShadow: `0 0 6px ${color}`
                }}
            />
        </div>
    );
}

interface MetroTimerProps {
    seconds: number;
    color?: string;
    size?: 'sm' | 'md' | 'lg';
    showBackground?: boolean;
}

export default function MetroTimer({ 
    seconds, 
    color = '#ff6b35', 
    size = 'md',
    showBackground = true 
}: MetroTimerProps) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    
    const minStr = mins.toString().padStart(2, '0');
    const secStr = secs.toString().padStart(2, '0');

    const content = (
        <div className="flex items-center gap-2">
            <LEDDigit value={minStr[0]} color={color} size={size} />
            <LEDDigit value={minStr[1]} color={color} size={size} />
            <LEDColon color={color} size={size} />
            <LEDDigit value={secStr[0]} color={color} size={size} />
            <LEDDigit value={secStr[1]} color={color} size={size} />
        </div>
    );

    if (!showBackground) {
        return content;
    }

    return (
        <div className="inline-flex items-center justify-center p-4 rounded-lg bg-black/90 border border-white/10">
            {content}
        </div>
    );
}