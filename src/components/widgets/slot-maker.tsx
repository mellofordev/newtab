import { Box, ChevronRightIcon, Clock, Flower, Palette, Plus } from "lucide-react";
import { Button } from "../ui/button";
import { Dialog, DialogHeader, DialogTrigger, DialogContent, DialogFooter, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";
import { Slider } from "@/components/ui/slider"
import React, { useState } from "react";
import { useStoreValue } from "@simplestack/store/react";
import { addSlot, slotStore, timerStore, formatTime, type Slot } from "@/store/slot";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../ui/item";
import SlotDialog from "../slot-dialog";

const COLORS = [
    { name: "red", value: "#ef4444" },
    { name: "blue", value: "#3b82f6" },
    { name: "green", value: "#22c55e" },
    { name: "yellow", value: "#eab308" },
];
export default function SlotMaker() {
    const [currentStep, setCurrentStep] = useState(0);
    const [open, setOpen] = useState(false);
    const slots = useStoreValue(slotStore);
    const remainingSeconds = useStoreValue(timerStore);
    
    // Form state
    const [name, setName] = useState("");
    const [timeRange, setTimeRange] = useState(33);
    const [color, setColor] = useState(COLORS[0].value);
    const resetForm = () => {
        setName("");
        setTimeRange(33);
        setColor(COLORS[0].value);
        setCurrentStep(0);
    };

    const handleSlot = () => {
        addSlot({ name, timeRange, color, isActive: false });
        console.log('slot created:', { name, timeRange, color });
        resetForm();
        setOpen(false);
    };

    const handleOpenChange = (isOpen: boolean) => {
        setOpen(isOpen);
        if (!isOpen) resetForm();
    };

    const steps = [{
        id: 1,
        title: 'Create new slot',
        icon: Box,
        content: (
            <Input
                placeholder="Name your slot"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />
        ),
        footer: <Button onClick={() => setCurrentStep(currentStep + 1)} disabled={!name.trim()}>Next</Button>
    }, {
        id: 2,
        title: 'Time Range',
        icon: Clock,
        content: (
            <div className="w-full space-y-2">
                <Slider
                    value={[timeRange]}
                    onValueChange={(val) => setTimeRange(val[0])}
                    max={100}
                    step={1}
                />
                <p className="text-center text-sm text-muted-foreground">{timeRange} minutes</p>
            </div>
        ),
        footer: <Button onClick={() => setCurrentStep(currentStep + 1)}>Next</Button>
    },
    {
        id: 3,
        title: 'Pick a color',
        icon: Palette,
        content: (
            <div className="flex flex-row justify-center items-center gap-2">
                {COLORS.map((c) => (
                    <button
                        key={c.name}
                        onClick={() => setColor(c.value)}
                        className={`w-10 h-10 rounded-full transition-all ${color === c.value ? 'ring-2 ring-offset-2 ring-primary scale-110' : ''
                            }`}
                        style={{ backgroundColor: c.value }}
                    />
                ))}
            </div>
        ),
        footer: <Button onClick={() => handleSlot()}>Finish</Button>
    }
    ];

    return (
        <div className="flex flex-col items-center gap-3">
            <div className="flex flex-row flex-wrap justify-center items-center gap-3 w-full">
                {slots?.map((slot: Slot) => (
                    <SlotDialog key={slot.id} slot={slot}>
                        <Item 
                            size="sm" 
                            variant={'outline'} 
                            className="min-w-[200px] cursor-pointer transition-all"
                            style={slot.isActive ? { 
                                boxShadow: `0 0 0 1px var(--background), 0 0 0 1.6px ${slot.color}` 
                            } : undefined}
                        >
                            <ItemMedia>
                                <Flower 
                                    className={`size-5 ${slot.isActive ? 'animate-pulse' : ''}`} 
                                    style={{ color: slot.color }} 
                                />
                            </ItemMedia>
                            <ItemContent className="flex flex-row gap-3">
                                <ItemTitle>{slot.name}</ItemTitle>
                                <ItemDescription className="font-extralight">
                                    {slot.isActive && remainingSeconds 
                                        ? formatTime(remainingSeconds) 
                                        : `${slot.timeRange} min`
                                    }
                                </ItemDescription>
                            </ItemContent>
                            <ItemActions className="transition-transform group-hover:translate-x-1">
                                <ChevronRightIcon className="size-4" />
                            </ItemActions>
                        </Item>
                    </SlotDialog>
                ))}
            </div>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogTrigger asChild>
                    <Button variant={'ghost'}><Plus className="w-4 h-4" /> create slot</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader className="flex flex-col justify-center items-center">
                        {steps[currentStep].icon && React.createElement(steps[currentStep].icon, { className: "size-20 font-light" })}
                        <DialogTitle className="font-instrument-serif text-2xl font-light">{steps[currentStep].title}</DialogTitle>
                    </DialogHeader>
                    {steps[currentStep].content}
                    <DialogFooter>
                        {steps[currentStep].footer}
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}