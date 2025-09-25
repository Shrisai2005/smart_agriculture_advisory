import { Sprout } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Logo = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-2", className)}>
    <Sprout className="h-6 w-6 text-primary transition-transform duration-300 group-hover:scale-110" />
    <span className="text-xl font-bold tracking-wider font-headline text-foreground">Krishimitra</span>
  </div>
);
