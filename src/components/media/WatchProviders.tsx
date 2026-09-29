import { ProviderAvailabilityData } from '@/providers/types';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

interface WatchProvidersProps {
  providers?: ProviderAvailabilityData[];
  title: string;
}

export function WatchProviders({ providers, title }: WatchProvidersProps) {
  const streamProviders = providers?.filter(p => p.type === 'STREAM' || p.type === 'FREE');
  const rentBuyProviders = providers?.filter(p => p.type === 'RENT' || p.type === 'BUY');

  return (
    <div className="w-full bg-zinc-900/50 rounded-2xl border border-white/5 overflow-hidden flex flex-col md:flex-row">
      <div className="p-6 md:w-1/2 border-b md:border-b-0 md:border-r border-white/5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-green-500" />
          <h3 className="text-lg font-bold">Where to Watch (Legal)</h3>
        </div>
        
        {streamProviders && streamProviders.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {streamProviders.map((p, i) => (
              <a 
                key={`${p.providerExternalId}-${i}`}
                href={p.providerName.toLowerCase().includes('amazon') ? `https://www.amazon.com/gp/video/storefront?tag=placeholder-affiliate-20` : '#'} 
                target="_blank" 
                rel="noopener noreferrer"
                className="group relative"
                title={`Watch on ${p.providerName}`}
              >
                {p.logoPath ? (
                  <Image 
                    src={`https://image.tmdb.org/t/p/original${p.logoPath}`} 
                    alt={p.providerName}
                    width={48}
                    height={48}
                    className="rounded-lg ring-1 ring-white/10 group-hover:ring-primary transition-all shadow-lg"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-zinc-800 flex items-center justify-center text-[10px] text-center p-1 leading-tight ring-1 ring-white/10 group-hover:ring-primary transition-all">
                    {p.providerName}
                  </div>
                )}
              </a>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Not currently streaming for free in your region.</p>
        )}
      </div>

      <div className="p-6 md:w-1/2 space-y-4 bg-gradient-to-br from-indigo-950/20 to-purple-950/20">
        <h3 className="text-lg font-bold text-white/90">Geo-blocked?</h3>
        <p className="text-sm text-muted-foreground">
          If {title} isn't available in your country, unlock it securely using a VPN.
        </p>
        <Link 
          href="https://go.expressvpn.com/c/placeholder/placeholder/placeholder" 
          target="_blank"
          className="inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors h-10 px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 w-full md:w-auto"
        >
          Get ExpressVPN <ExternalLink className="w-4 h-4 ml-2" />
        </Link>
      </div>
    </div>
  );
}
