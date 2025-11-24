import { Box, Clock, Palette, Plus } from "lucide-react";
import { Button } from "../ui/button";
import { Dialog, DialogHeader, DialogTrigger,DialogContent, DialogFooter, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";
import { Slider } from "@/components/ui/slider"
import React,{ useState } from "react";
export default function SlotMaker(){
    const [currentStep,setCurrentStep] = useState(0);
    const [open,setOpen] = useState(false);
    const handleSlot=()=>{
        console.log('slot created');
        setCurrentStep(0);
        setOpen(false);
    }
    const steps=[{
        id:1,
        title:'Create new slot',
        icon:Box,
        content:<Input placeholder="Name your slot"/>,
        footer:<Button onClick={()=>setCurrentStep(currentStep+1)}>Next</Button>
    },{
        id:2,
        title:'Time Range',
        icon:Clock,
        content:<Slider defaultValue={[33]} max={100} step={1} />,
        footer:<Button onClick={()=>setCurrentStep(currentStep+1)}>Next</Button>
    },
    {
        id:3,
        title:'Pick a color',
        icon:Palette,
        content:<div>
            <div className="flex flex-row justify-center items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-red-500"></div>
                <div className="w-10 h-10 rounded-full bg-blue-500"></div>
                <div className="w-10 h-10 rounded-full bg-green-500"></div>
                <div className="w-10 h-10 rounded-full bg-yellow-500"></div>
            </div>
        </div>,
        footer:<Button onClick={()=>handleSlot()}>Finish</Button>
    }
    ]
    return(
        <div>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button variant={'ghost'}><Plus className="w-4 h-4"/> creat slot</Button>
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