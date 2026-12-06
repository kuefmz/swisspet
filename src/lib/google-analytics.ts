import { locales, pageIds, pathFor } from "./routing";
/** Only static page metadata and allowlisted actions enter GA. Never pass form values. */
export function googleAnalyticsBootstrap(id: string): string | null {
  if (!/^G-[A-Z0-9]{6,20}$/.test(id)) return null;
  const paths = [
    "/",
    ...locales.flatMap((l) => pageIds.map((id) => pathFor(l, id))),
  ];
  return `(function(){
    if(${JSON.stringify(paths)}.indexOf(location.pathname)<0)return;
    if(window.__spcGaLoaded)return;
    window.__spcGaLoaded=true;
    var id=${JSON.stringify(id)};
    window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    var clean='https://swisspetcremation.ch'+location.pathname;
    window.gtag('config',id,{send_page_view:false,page_location:clean,page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false,ignore_referrer:true});
    window.gtag('event','page_view',{send_to:id,page_location:clean,page_referrer:'',page_title:document.title});
    document.addEventListener('click',function(e){
      var link=e.target.closest&&e.target.closest('a[data-event]');
      if(!link||window['ga-disable-'+id])return;
      var name=link.getAttribute('data-event');
      if(['whatsapp_click','click_to_call','language_change'].indexOf(name)<0)return;
      window.gtag('event',name,{send_to:id,page_location:clean,page_referrer:'',language:document.documentElement.lang});
    });
    window.addEventListener('spc:analytics',function(e){
      if(!window['ga-disable-'+id]&&e.detail&&e.detail.event==='form_saved')window.gtag('event','form_saved',{send_to:id,page_location:clean,page_referrer:'',language:document.documentElement.lang});
    });
    var script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(script);
  })();`;
}
