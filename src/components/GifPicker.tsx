import React, { useState, useEffect } from 'react';
import { Search, Film, Loader2, ExternalLink } from 'lucide-react';
import { sanitizeHttpUrl } from '../utils/sanitize';

interface GifResult {
  id: string;
  title: string;
  url: string;
  previewUrl: string;
}

const CURATED_STEM_GIFS: GifResult[] = [
  {
    id: 'curated-1',
    title: 'Algorithm Matrix Flow',
    url: 'https://media.giphy.com/media/3o7TKTDnUxE0gpnPNe/giphy.gif',
    previewUrl: 'https://media.giphy.com/media/3o7TKTDnUxE0gpnPNe/200w.gif',
  },
  {
    id: 'curated-2',
    title: 'Neural Network Pulse',
    url: 'https://media.giphy.com/media/26tn33aiTi1jkl6H6/giphy.gif',
    previewUrl: 'https://media.giphy.com/media/26tn33aiTi1jkl6H6/200w.gif',
  },
  {
    id: 'curated-3',
    title: 'Coding Terminal Speedrun',
    url: 'https://media.giphy.com/media/LmNwrBhejkK9EFP504/giphy.gif',
    previewUrl: 'https://media.giphy.com/media/LmNwrBhejkK9EFP504/200w.gif',
  },
  {
    id: 'curated-4',
    title: 'Binary Data Stream',
    url: 'https://media.giphy.com/media/QHE5gWI0QjqF2/giphy.gif',
    previewUrl: 'https://media.giphy.com/media/QHE5gWI0QjqF2/200w.gif',
  },
  {
    id: 'curated-5',
    title: 'Server Rack Compute',
    url: 'https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/giphy.gif',
    previewUrl: 'https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/200w.gif',
  },
  {
    id: 'curated-6',
    title: 'Fourier Wave Visualization',
    url: 'https://media.giphy.com/media/l0MYB8Ory7Hqefo9a/giphy.gif',
    previewUrl: 'https://media.giphy.com/media/l0MYB8Ory7Hqefo9a/200w.gif',
  },
];

interface GifPickerProps {
  selectedUrl: string;
  onSelectGif: (url: string, title?: string) => void;
}

export const GifPicker: React.FC<GifPickerProps> = ({ selectedUrl, onSelectGif }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GifResult[]>(CURATED_STEM_GIFS);
  const [loading, setLoading] = useState(false);
  const [apiNotice, setApiNotice] = useState<string | null>(null);

  const giphyKey = import.meta.env.VITE_GIPHY_API_KEY as string | undefined;

  const searchGiphy = async (searchTerm: string) => {
    if (!giphyKey) {
      const q = searchTerm.trim().toLowerCase();
      if (!q) {
        setResults(CURATED_STEM_GIFS);
      } else {
        setResults(
          CURATED_STEM_GIFS.filter((g) => g.title.toLowerCase().includes(q))
        );
      }
      setApiNotice(
        'Showing curated STEM GIFs. Add VITE_GIPHY_API_KEY in .env to enable live Giphy search, or paste any GIF URL below.'
      );
      return;
    }

    setLoading(true);
    setApiNotice(null);
    try {
      const endpoint = searchTerm.trim()
        ? `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(
            giphyKey
          )}&q=${encodeURIComponent(searchTerm.trim())}&limit=12&rating=pg`
        : `https://api.giphy.com/v1/gifs/trending?api_key=${encodeURIComponent(
            giphyKey
          )}&limit=12&rating=pg`;

      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`Giphy API ${res.status}`);
      const json = await res.json();
      const mapped: GifResult[] = (json.data || [])
        .map((item: any) => {
          const safeUrl = sanitizeHttpUrl(
            item.images?.original?.url || item.images?.downsized_medium?.url
          );
          const safePreviewUrl = sanitizeHttpUrl(
            item.images?.fixed_width_small?.url || item.images?.fixed_width?.url
          );
          return {
            id: String(item.id || ''),
            title: typeof item.title === 'string' && item.title.trim() ? item.title : 'GIF',
            url: safeUrl || '',
            previewUrl: safePreviewUrl || safeUrl || '',
          };
        })
        .filter((g: GifResult) => Boolean(g.url));
      setResults(mapped.length > 0 ? mapped : CURATED_STEM_GIFS);
    } catch {
      setApiNotice('Could not reach Giphy API — showing curated STEM GIFs.');
      setResults(CURATED_STEM_GIFS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (giphyKey) {
      void searchGiphy('');
    }
  }, []);

  return (
    <div className="p-3.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--brand-accent)]">
          <Film className="w-3.5 h-3.5" />
          <span>Giphy GIF Picker (Embed by URL)</span>
        </div>
        <span className="text-[10px] font-mono text-[var(--text-muted)]">
          {giphyKey ? 'Powered by GIPHY' : 'Curated Presets'}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void searchGiphy(query);
              }
            }}
            placeholder="Search coding, algorithm, physics GIFs..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
          />
        </div>
        <button
          type="button"
          onClick={() => void searchGiphy(query)}
          className="px-3 py-1.5 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] text-xs font-mono text-[var(--brand-accent)] transition-colors"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Search'}
        </button>
      </div>

      {apiNotice && (
        <p className="text-[10px] font-mono text-[var(--text-muted)]">{apiNotice}</p>
      )}

      <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
        {results.map((gif) => {
          const safeImgSrc = sanitizeHttpUrl(gif.previewUrl || gif.url);
          if (!safeImgSrc) return null;
          const isSelected = selectedUrl === gif.url;
          return (
            <button
              key={gif.id}
              type="button"
              onClick={() => onSelectGif(gif.url, gif.title)}
              className={`relative rounded-lg overflow-hidden border aspect-video bg-black/40 group transition-all ${
                isSelected
                  ? 'border-[var(--brand-accent)] ring-2 ring-[var(--brand-accent)]/40'
                  : 'border-[var(--border-primary)] hover:border-[var(--brand-accent)]/60'
              }`}
              title={gif.title}
            >
              <img
                src={safeImgSrc}
                alt={gif.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 px-1.5 py-0.5 bg-black/75 text-[9px] font-mono text-white truncate opacity-0 group-hover:opacity-100 transition-opacity">
                {gif.title}
              </span>
            </button>
          );
        })}
      </div>

      {selectedUrl && (() => {
        const safeSelectedUrl = sanitizeHttpUrl(selectedUrl);
        return (
          <div className="flex items-center justify-between text-[10px] font-mono pt-1">
            <span
              className={`truncate max-w-[85%] ${
                safeSelectedUrl ? 'text-[var(--accent-success)]' : 'text-[var(--accent-danger)]'
              }`}
            >
              {safeSelectedUrl
                ? `Selected: ${safeSelectedUrl}`
                : 'Invalid GIF URL (must start with https:// or http://)'}
            </span>
            {safeSelectedUrl && (
              <a
                href={safeSelectedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[var(--brand-accent)] hover:underline shrink-0"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        );
      })()}
    </div>
  );
};
