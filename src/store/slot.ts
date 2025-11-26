import { store } from '@simplestack/store'

export type Slot = {
    id: string;
    name: string;
    timeRange: number;
    color: string;
    isActive: boolean;
    endTime?: number; // Timestamp when timer ends
}

const SLOTS_KEY = 'SLOTS';

const loadFromStorage = (): Slot[] => {
    const stored = localStorage.getItem(SLOTS_KEY);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch {
            return [];
        }
    }
    return [];
};

const saveToStorage = (slots: Slot[]) => {
    localStorage.setItem(SLOTS_KEY, JSON.stringify(slots));
};

export const slotStore = store<Slot[]>(loadFromStorage())

// Timer store to track remaining seconds (updates every second)
export const timerStore = store<number>(0);

// Helper to add a new slot
export const addSlot = (slot: Omit<Slot, 'id' | 'endTime'>) => {
    slotStore.set((slots) => [
        ...slots,
        { ...slot, id: crypto.randomUUID(), isActive: false }
    ])
    saveToStorage(slotStore.get())
}

export const activateSlot = (id: string) => {
    const slot = slotStore.get().find(s => s.id === id);
    if (!slot || slot.isActive) return;
    
    const endTime = Date.now() + slot.timeRange * 60 * 1000; // Convert minutes to ms
    
    slotStore.set((slots) => slots.map(s => ({
        ...s,
        isActive: s.id === id,
        endTime: s.id === id ? endTime : undefined
    })))
    saveToStorage(slotStore.get())
    
    // Start the timer
    startTimer();
}

export const deactivateSlot = (id: string) => {
    slotStore.set((slots) => slots.map(slot => 
        slot.id === id ? { ...slot, isActive: false, endTime: undefined } : slot
    ))
    saveToStorage(slotStore.get())
    timerStore.set(0);
}

// Helper to remove a slot
export const removeSlot = (id: string) => {
    slotStore.set((slots) => slots.filter(slot => slot.id !== id))
    saveToStorage(slotStore.get())
}

// Timer interval reference
let timerInterval: ReturnType<typeof setInterval> | null = null;

const startTimer = () => {
    // Clear any existing interval
    if (timerInterval) clearInterval(timerInterval);
    
    const updateTimer = () => {
        const activeSlot = slotStore.get().find(s => s.isActive);
        if (!activeSlot?.endTime) {
            timerStore.set(0);
            if (timerInterval) clearInterval(timerInterval);
            return;
        }
        
        const remaining = Math.max(0, Math.floor((activeSlot.endTime - Date.now()) / 1000));
        timerStore.set(remaining);
        
        // Auto-deactivate when timer reaches 0
        if (remaining <= 0) {
            deactivateSlot(activeSlot.id);
            if (timerInterval) clearInterval(timerInterval);
        }
    };
    
    // Initial update
    updateTimer();
    
    // Update every second
    timerInterval = setInterval(updateTimer, 1000);
}

// Resume timer if there's an active slot on page load
const activeSlot = slotStore.get().find(s => s.isActive);
if (activeSlot?.endTime && activeSlot.endTime > Date.now()) {
    startTimer();
} else if (activeSlot) {
    // Timer expired while page was closed, deactivate
    deactivateSlot(activeSlot.id);
}

// Helper to format seconds as MM:SS
export const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}