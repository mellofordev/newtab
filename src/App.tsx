
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"
import SlotMaker from "./components/widgets/slot-maker"
import DayProgress from "./components/widgets/day-progress"
function App() {
  const { open } = useSidebar()

  return (
    <div 
      className={`fixed inset-0 flex items-center justify-center transition-all duration-200 ease-linear overflow-hidden [background:radial-gradient(125%_125%_at_50%_10%,#000_40%,#63e_100%)] ${
        open ? 'm-2 rounded-3xl' : ''
      }`}
      style={{
        // backgroundImage: 'url(https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        left: open ? '16rem' : '0',
        width: open ? 'calc(100% - 16rem - 1.25rem)' : '100%',
      }}
    >
      <div 
        className={`fixed z-50 transition-all duration-200 ease-linear ${
          open ? 'top-6 left-[calc(16rem+1.25rem)]' : 'top-4 left-4'
        }`}
      >
        <SidebarTrigger/>
      </div>
      <div className="flex flex-col justify-center items-center gap-4">
      {/* <Clock/> */}
      <DayProgress/>
      <SlotMaker/>
      </div>
    </div>
  )
}

export default App
