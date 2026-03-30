import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface Props {
  url: string;
  prefillEmail?: string;
}

export function CalendlyEmbed({ url, prefillEmail }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    script.async = true;
    document.body.appendChild(script);
    script.onload = () => setLoading(false);
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  return (
    <div className="relative w-full bg-white rounded-xl shadow-sm border border-gray-100">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50/50 z-10">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      )}
      <div
        ref={containerRef}
        className="calendly-inline-widget w-full"
        style={{ minWidth: '320px', height: '700px' }}
        data-url={`${url}?hide_event_type_details=1&hide_gdpr_banner=1&primary_color=2563eb${prefillEmail ? `&email=${encodeURIComponent(prefillEmail)}` : ''}`}
      />
    </div>
  );
}
```

