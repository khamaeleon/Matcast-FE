import type { Place } from '../api/places';

/*
 * 카카오 지도는 WebView 안에서 JavaScript SDK 로 그린다(RN 네이티브 라이브러리가 없음).
 * RN → 지도: injectJavaScript(script('setPlaces', ...))   지도 → RN: postMessage(JSON) → parseMapMessage
 * SDK 는 카카오 디벨로퍼스 [플랫폼 > Web] 에 등록한 도메인에서만 동작하므로 WebView baseUrl 을 MAP_BASE_URL 로 둔다.
 */
export const MAP_BASE_URL = 'https://matcast.api.adpilot.co.kr';

/** 이 지도 level 부터(숫자가 클수록 멀리) 가까운 핀을 묶어 개수로 보여 준다. 목록에서 고른 가게(level 3)·내 위치(level 5)는 낱개로 */
export const CLUSTER_MIN_LEVEL = 6;

export type MapMarker = { id: number; lat: number; lng: number; color: string; count: number };

export type MapMessage =
  | { type: 'ready' }
  | { type: 'select'; id: number }
  | { type: 'mapClick' }
  | { type: 'error'; message: string };

export const placesToMarkers = (places: Place[]): MapMarker[] =>
  places.map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, color: p.programs[0]?.color ?? '#FF6B3D', count: p.programs.length }));

/** 지도 안의 전역 함수 호출. 값은 JSON 으로 넣고 '<' '>' 를 이스케이프해 문자열이 스크립트를 깨지 못하게 한다. */
export function script(fn: string, args: unknown[]): string {
  const json = args.map((a) => JSON.stringify(a).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')).join(', ');
  return `window.${fn} && window.${fn}(${json}); true;`;
}

export function parseMapMessage(data: string): MapMessage | null {
  try {
    const m = JSON.parse(data);
    if (m?.type === 'ready' || m?.type === 'mapClick') return { type: m.type };
    if (m?.type === 'select' && typeof m.id === 'number') return { type: 'select', id: m.id };
    if (m?.type === 'error' && typeof m.message === 'string') return { type: 'error', message: m.message };
    return null;
  } catch {
    return null;
  }
}

/** WebView 에 넣을 지도 페이지. 핀은 프로그램 색 원(여러 프로그램이면 숫자), 축소하면 묶음 개수, 내 위치는 파란 점. */
export function buildMapHtml(jsKey: string): string {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
  html,body,#map{margin:0;padding:0;width:100%;height:100%}
  .pin{width:26px;height:26px;border-radius:13px;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);
       color:#fff;font:700 12px/20px -apple-system,sans-serif;text-align:center;box-sizing:border-box}
  .pin.on{transform:scale(1.25)}
  .me{width:16px;height:16px;border-radius:8px;background:#2D7BFF;border:3px solid #fff;box-shadow:0 0 0 6px rgba(45,123,255,.25)}
</style>
<script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(jsKey)}&libraries=clusterer&autoload=false"></script>
</head><body><div id="map"></div><script>
(function(){
  var post=function(m){window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify(m));};
  window.onerror=function(msg){post({type:'error',message:String(msg)});};
  if(!window.kakao||!kakao.maps){post({type:'error',message:'카카오 지도 SDK 를 불러오지 못했어요(JS 키·도메인 등록 확인)'});return;}
  kakao.maps.load(function(){
    var map=new kakao.maps.Map(document.getElementById('map'),{center:new kakao.maps.LatLng(37.5663,126.9779),level:6});
    var pins={},overlays=[],me=null,selected=null;
    // 축소하면 가까운 핀을 묶어 개수로(누르면 그 구역으로 확대). 개수에 따라 원 크기만 커진다.
    var bubble=function(size,font){return{width:size+'px',height:size+'px',lineHeight:size+'px',borderRadius:(size/2)+'px',
      background:'rgba(194,65,12,.88)',color:'#fff',textAlign:'center',font:'800 '+font+'px -apple-system,sans-serif',
      border:'3px solid #fff',boxShadow:'0 1px 5px rgba(0,0,0,.3)',boxSizing:'border-box'};};
    var clusterer=new kakao.maps.MarkerClusterer({map:map,averageCenter:true,minLevel:${CLUSTER_MIN_LEVEL},gridSize:70,minClusterSize:2,
      calculator:[10,50,200],styles:[bubble(36,12),bubble(44,13),bubble(52,14),bubble(60,15)]});
    kakao.maps.event.addListener(map,'click',function(){post({type:'mapClick'});});
    window.setPlaces=function(list){
      clusterer.clear();overlays=[];pins={};
      list.forEach(function(p){
        var el=document.createElement('div');el.className='pin';el.style.background=p.color;
        el.textContent=p.count>1?String(p.count):'';
        el.addEventListener('click',function(e){e.stopPropagation();post({type:'select',id:p.id});});
        var o=new kakao.maps.CustomOverlay({position:new kakao.maps.LatLng(p.lat,p.lng),content:el,yAnchor:0.5,clickable:true});
        overlays.push(o);pins[p.id]=el;
      });
      clusterer.addMarkers(overlays);
      window.setSelected(selected);
    };
    window.setSelected=function(id){
      selected=id;Object.keys(pins).forEach(function(k){pins[k].className='pin'+(String(id)===k?' on':'');});
    };
    window.setMe=function(lat,lng){
      if(me){me.setMap(null);}
      var el=document.createElement('div');el.className='me';
      me=new kakao.maps.CustomOverlay({position:new kakao.maps.LatLng(lat,lng),content:el,yAnchor:0.5});me.setMap(map);
    };
    window.moveTo=function(lat,lng,level){map.setLevel(level);map.panTo(new kakao.maps.LatLng(lat,lng));};
    post({type:'ready'});
  });
})();
</script></body></html>`;
}
