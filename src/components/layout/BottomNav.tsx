import Link from 'next/link';
import { Home, Search, BookOpen, Radio, User } from 'lucide-react';
import { auth } from '@/lib/auth';

export async function BottomNav() {
  const session = await auth();

  return (
    <nav className="fixed bottom-0 left-0 z-50 w-full h-16 bg-background/90 backdrop-blur border-t border-border md:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="flex h-full w-full justify-around items-center px-2">
        <Link href="/" className="flex flex-col items-center justify-center w-16 text-muted-foreground hover:text-foreground">
          <Home className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium">Home</span>
        </Link>
        <Link href="/guides" className="flex flex-col items-center justify-center w-16 text-muted-foreground hover:text-primary">
          <BookOpen className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium">Guides</span>
        </Link>
        <Link href="/live" className="flex flex-col items-center justify-center w-16 text-red-500 hover:text-red-400">
          <Radio className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium">Live</span>
        </Link>
        <Link href="/search" className="flex flex-col items-center justify-center w-16 text-muted-foreground hover:text-foreground">
          <Search className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium">Search</span>
        </Link>
        <Link href={session ? '/profile' : '/login'} className="flex flex-col items-center justify-center w-16 text-muted-foreground hover:text-foreground">
          <User className="w-5 h-5 mb-1" />
          <span className="text-[10px] font-medium">{session ? 'Profile' : 'Sign In'}</span>
        </Link>
      </div>
    </nav>
  );
}
