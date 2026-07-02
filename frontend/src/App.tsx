import { ThemeProvider } from '@/components/shared/ThemeProvider'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppRouter } from '@/router'

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <TooltipProvider>
        <AppRouter />
      </TooltipProvider>
    </ThemeProvider>
  )
}
