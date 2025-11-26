import { useStoreValue } from "@simplestack/store/react";
import { slotStore, timerStore, type Slot } from "@/store/slot";

const BREAK_PADDING_MINUTES = 5; // Break time between slots

type Segment = {
    id: string;
    name: string;
    width: number; // percentage of total bar
    minutes: number;
    color: string;
    isBreak: boolean;
    isActive: boolean;
    progress: number; // 0-100 for active slots
};

export default function DayProgress() {
    const slots = useStoreValue(slotStore);
    const remainingSeconds = useStoreValue(timerStore);

    // Calculate total time (all slots + breaks between them + end break)
    const calculateTotalMinutes = (): number => {
        if (!slots || slots.length === 0) return BREAK_PADDING_MINUTES;
        
        const slotsTime = slots.reduce((sum: number, slot: Slot) => sum + slot.timeRange, 0);
        const breaksCount = slots.length; // breaks between slots + 1 at end
        return slotsTime + (breaksCount * BREAK_PADDING_MINUTES);
    };

    // Build segments from slots
    const buildSegments = (): Segment[] => {
        const totalMinutes = calculateTotalMinutes();

        if (!slots || slots.length === 0) {
            return [{
                id: 'break-full',
                name: 'Break',
                width: 100,
                minutes: BREAK_PADDING_MINUTES,
                color: '#3b82f6',
                isBreak: true,
                isActive: false,
                progress: 0
            }];
        }

        const segments: Segment[] = [];

        slots.forEach((slot: Slot, index: number) => {
            const slotWidth = (slot.timeRange / totalMinutes) * 100;
            
            // Calculate progress for active slot
            let progress = 0;
            if (slot.isActive && slot.endTime && remainingSeconds !== undefined) {
                const totalSeconds = slot.timeRange * 60;
                const elapsed = totalSeconds - remainingSeconds;
                progress = (elapsed / totalSeconds) * 100;
            }

            segments.push({
                id: slot.id,
                name: slot.name,
                width: slotWidth,
                minutes: slot.timeRange,
                color: slot.color,
                isBreak: false,
                isActive: slot.isActive,
                progress
            });

            // Add break segment after each slot
            segments.push({
                id: `break-${index}`,
                name: 'Break',
                width: (BREAK_PADDING_MINUTES / totalMinutes) * 100,
                minutes: BREAK_PADDING_MINUTES,
                color: '#3b82f6',
                isBreak: true,
                isActive: false,
                progress: 0
            });
        });

        return segments;
    };

    const segments = buildSegments();
    const totalMinutes = calculateTotalMinutes();

    return (
        <div className="w-full">
            {/* Total time display */}
            <div className="text-center text-8xl font-instrument-serif text-white drop-shadow-[0_0_20px_rgba(0,0,0,0.8)] mb-2">
                {(totalMinutes / 60).toFixed(1)} hrs
            </div>

            {/* Progress bar */}
            <div className="relative h-10 w-full rounded-3xl overflow-hidden flex border p-1">
                {segments.map((segment) => (
                    <div
                        key={segment.id}
                        className={`relative h-full overflow-hidden transition-all`}
                        style={{ 
                            width: `${segment.width}%`,
                            minWidth: segment.width > 0 ? '4px' : '0'
                        }}
                        title={`${segment.name} - ${segment.minutes} min`}
                    >
                        {/* Background */}
                        <div 
                            className={`absolute inset-0 ${segment.isBreak ? 'opacity-30' : 'opacity-30'}`}
                            style={{ backgroundColor: segment.color }}
                        />
                        
                        {/* Progress fill for active slots */}
                        {segment.isActive && (
                            <div 
                                className="absolute inset-y-0 left-0 transition-all duration-1000"
                                style={{ 
                                    width: `${segment.progress}%`,
                                    backgroundColor: segment.color,
                                    opacity: 0.9
                                }}
                            />
                        )}

                        {/* Dashed pattern for breaks */}
                        {segment.isBreak && (
                            <div 
                                className="absolute inset-0 opacity-40"
                                style={{
                                    backgroundImage: `repeating-linear-gradient(
                                        110deg,
                                        transparent,
                                        transparent 4px,
                                        white 1px,
                                        white 6px
                                    )`
                                }}
                            />
                        )}

                        {/* Active indicator pulse */}
                        {segment.isActive && (
                            <div 
                                className="absolute inset-0 animate-pulse"
                                style={{ 
                                    backgroundColor: segment.color,
                                    opacity: 0.2
                                }}
                            />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}