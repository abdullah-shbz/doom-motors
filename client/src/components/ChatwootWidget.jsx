import React, { useEffect } from 'react';
// import { MessageCircle } from 'lucide-react';

/**
- Loads the self-hosted Chatwoot Community Edition Website Widget when
- VITE_CHATWOOT_BASE_URL and VITE_CHATWOOT_WEBSITE_TOKEN are configured,
- and renders the signature floating WhatsApp quick-chat button.
 */
export default function ChatwootWidget() {
  useEffect(() => {
    const baseUrl = import.meta.env.VITE_CHATWOOT_BASE_URL;
    const websiteToken = import.meta.env.VITE_CHATWOOT_WEBSITE_TOKEN;

    if (!baseUrl || !websiteToken || websiteToken.startsWith('your_')) {
      return;
    }

    window.chatwootSettings = {
      hideMessageBubble: false,
      position: 'right',
      locale: 'en',
      type: 'standard',
    };

    const existing = document.getElementById('chatwoot-sdk-script');
    if (existing) return;

    const script = document.createElement('script');
    script.id = 'chatwoot-sdk-script';
    script.src = `${baseUrl.replace(/\/$/, '')}/packs/js/sdk.js`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.chatwootSDK) {
        window.chatwootSDK.run({
          websiteToken,
          baseUrl: baseUrl.replace(/\/$/, ''),
        });
      }
    };
    document.body.appendChild(script);
  }, []);

  // const whatsappNum = import.meta.env.VITE_WHATSAPP_NUMBER || '923344424882';

  return null;

  /*
  return (
    <a
      href={`https://wa.me/${whatsappNum}?text=${encodeURIComponent(
        'Salam DOOM Motors! I need help finding car accessories.'
      )}`}
      target="_blank"
      rel="noreferrer"
      title="Chat on WhatsApp (0334-4424882)"
      className="fixed bottom-24 right-5 z-40 w-12 h-12 rounded-full bg-[#25D366] hover:bg-green-600 text-white shadow-xl flex items-center justify-center transition transform hover:scale-105"
    >
      <MessageCircle className="w-6 h-6" />
    </a>
  );
  */
}