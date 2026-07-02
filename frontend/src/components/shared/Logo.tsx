import { Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  iconOnly?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const sizeMap = {
  sm: { icon: 'size-5', text: 'text-base' },
  md: { icon: 'size-6', text: 'text-lg' },
  lg: { icon: 'size-8', text: 'text-2xl' },
}

export function Logo({ className, iconOnly = false, size = 'md' }: LogoProps) {
  const sizes = sizeMap[size]

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="gradient-primary rounded-lg p-1.5 glow-sm">
        <Zap className={cn(sizes.icon, 'text-white fill-white')} />
      </div>
      {!iconOnly && (
        <span className={cn(sizes.text, 'font-bold tracking-tight')}>
          Lead<span className="gradient-text">Forge</span>{' '}
          <span className="text-muted-foreground font-medium">AI</span>
        </span>
      )}
    </div>
  )
}
