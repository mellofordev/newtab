import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Flower2, Pause, Play, Trash2 } from "lucide-react";
import type { Slot } from "@/store/slot";
import { activateSlot, deactivateSlot, removeSlot, timerStore } from "@/store/slot";
import { useState } from "react";
import { useStoreValue } from "@simplestack/store/react";
import MetroTimer from "./metro-timer";

interface SlotDialogProps {
    slot: Slot;
    children: React.ReactNode;
}

export default function SlotDialog({ slot, children }: SlotDialogProps) {
    const [open, setOpen] = useState(false);
    const remainingSeconds = useStoreValue(timerStore);

    const handleDelete = () => {
        removeSlot(slot.id);
        setOpen(false);
    };
    const handleActivate =()=>{
        if(slot.isActive) 
            deactivateSlot(slot.id) 
        else activateSlot(slot.id);
    }
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader className="flex flex-col">
                    <div className="flex flex-row items-center">
                    <Flower2 className="size-8" style={{ color: slot.color }} />
                    <DialogTitle className="font-instrument-serif text-3xl font-light">
                        {slot.name}
                    </DialogTitle>
                    </div>
                </DialogHeader>

                {/* Slot details */}
                <div className="flex flex-col gap-4 py-6">
                            <MetroTimer 
                                seconds={slot.isActive ?  remainingSeconds : slot.timeRange} 
                                color={slot.color} 
                                size="sm"
                            />
                </div>

                <DialogFooter className="flex flex-row gap-2 sm:justify-between border-t border-dashed pt-2">
                    <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={handleDelete}
                        className="gap-2 text-destructive"
                    >
                        <Trash2 className="size-4" />
                        Delete
                    </Button>
                    <Button 
                        size={"sm"}
                        variant={slot.isActive ? 'outline':'default'}
                        onClick={handleActivate}
                        className={slot.isActive ? 'text-destructive' : ''}
                        >
                        {slot.isActive ? <Pause className="size-4" /> : <Play className="size-4" />}
                        {slot.isActive ? 'Deactivate':'Activate'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}