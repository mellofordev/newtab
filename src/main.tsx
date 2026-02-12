import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './lib/inspo-api'
import App from './App.tsx'
import { SidebarProvider } from './components/ui/sidebar.tsx'
import { AppSidebar } from './components/app-sidebar.tsx'
import { ThemeProvider } from './components/theme-provider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <SidebarProvider defaultOpen={false}>
        <AppSidebar />
        <main>
          <App />
        </main>
      </SidebarProvider>
    </ThemeProvider>
  </StrictMode>,
)
