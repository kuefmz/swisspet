/** The public GTM ID is configuration, never a credential. */
export function tagManagerBootstrap(containerId: string): string | null {
  if (!/^GTM-[A-Z0-9]+$/.test(containerId)) return null;
  const url = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
  return `(function(){
    if(window.__spcGtmLoaded)return;
    window.__spcGtmLoaded=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
    var script=document.createElement('script');
    script.async=true;
    script.src=${JSON.stringify(url)};
    document.head.appendChild(script);
  })();`;
}
