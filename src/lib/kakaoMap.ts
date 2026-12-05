import type { Place } from '../api/places';
import { programIcon } from './programIcons';

/*
 * 카카오 지도는 WebView 안에서 JavaScript SDK 로 그린다(RN 네이티브 라이브러리가 없음).
 * RN → 지도: injectJavaScript(script('setPlaces', ...))   지도 → RN: postMessage(JSON) → parseMapMessage
 * SDK 는 카카오 디벨로퍼스 [플랫폼 > Web] 에 등록한 도메인에서만 동작하므로 WebView baseUrl 을 MAP_BASE_URL 로 둔다.
 */
export const MAP_BASE_URL = 'https://matcast.api.adpilot.co.kr';

/** 이 지도 level 부터(숫자가 클수록 멀리) 가까운 핀을 묶어 개수로 보여 준다. 목록에서 고른 가게(level 3)·내 위치(level 5)는 낱개로 */
export const CLUSTER_MIN_LEVEL = 6;

/**
 * 핀 하나. color·label = 첫 프로그램 색·첫 글자, extra = 그 밖의 프로그램 수(+N), win = 1등으로 나온 적 있음,
 * colors = 이 가게의 프로그램 색 전부(묶음 알약의 색 점), name = 고르면 위에 뜨는 이름표.
 */
export type MapMarker = {
  id: number; lat: number; lng: number; name: string;
  color: string; label: string; extra: number; win: boolean; colors: string[];
  /** 첫 프로그램의 아이콘(SVG path 목록, lib/programIcons). 없으면 label(첫 글자) */
  icon: string[] | null;
};

export type MapMessage =
  | { type: 'ready' }
  | { type: 'select'; id: number }
  | { type: 'mapClick' }
  | { type: 'error'; message: string };

export const placesToMarkers = (places: Place[]): MapMarker[] =>
  places.map((p) => ({
    id: p.id,
    lat: p.lat,
    lng: p.lng,
    name: p.name,
    color: p.programs[0]?.color ?? '#FF6B3D',
    label: [...(p.programs[0]?.shortName ?? '')][0] ?? '',
    extra: Math.max(p.programs.length - 1, 0),
    win: p.appearances.some((a) => a.rank === 1),
    colors: p.programs.map((b) => b.color),
    icon: p.programs[0] ? (programIcon(p.programs[0].id)?.small ?? null) : null,
  }));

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

/** WebView 에 넣을 지도 페이지. 핀·묶음은 디자인 시안 A안(물방울 핀 + 숫자 알약, 핀 안은 프로그램 아이콘), 내 위치는 파란 점. */
export function buildMapHtml(jsKey: string): string {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
  html,body,#map{margin:0;padding:0;width:100%;height:100%}
  /* 지도 바탕(타일 그림)만 흑백으로 — 색은 가게 핀에만 남긴다(시안 E). 핀·묶음은 그림(img)이 아니라 영향 없음 */
  #map img{filter:grayscale(1) contrast(.92) brightness(1.05)}
  body{font-family:-apple-system,'Noto Sans KR',sans-serif}
  /* 핀(A안): 물방울 + 프로그램 첫 글자, +N(다른 프로그램), 1등 왕관. 고르면 핀은 그대로 두고 위에 이름표만 */
  .pin{position:relative;display:flex;flex-direction:column;align-items:center;padding:10px 14px 4px}
  .mk{position:relative}
  .drop{width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;
        box-shadow:0 2px 6px rgba(0,0,0,.28);box-sizing:border-box;display:flex;align-items:center;justify-content:center}
  .drop b{transform:rotate(45deg);font:900 12px sans-serif;color:#fff}
  .drop .ic{transform:rotate(45deg)}
  .plus{position:absolute;top:-9px;right:-14px;min-width:18px;height:18px;border-radius:9px;background:#14161F;color:#fff;
        font:700 10px/18px sans-serif;text-align:center;border:2px solid #fff;padding:0 2px;box-sizing:content-box}
  .win{position:absolute;top:-10px;right:-13px;width:20px;height:20px;border-radius:10px;background:#F5B800;border:2px solid #fff;
       display:flex;align-items:center;justify-content:center}
  .pin.won .plus{top:14px;right:-16px}
  .name{display:none;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:-2px;
        background:#14161F;color:#fff;font:700 12px sans-serif;border-radius:8px;padding:4px 9px;white-space:nowrap;
        box-shadow:0 2px 6px rgba(0,0,0,.25)}
  .pin.on .name{display:block}
  /* 묶음(A안): 흰 알약에 가게 수 + 프로그램 색 점, 200곳 이상은 검은 알약 */
  .pill{display:flex;align-items:center;gap:6px;background:#fff;border-radius:999px;border:2px solid #14161F;color:#14161F;
        box-shadow:0 2px 8px rgba(0,0,0,.2);font:900 13px sans-serif;padding:4px 10px;white-space:nowrap;cursor:pointer}
  .pill.m{font-size:15px;padding:6px 12px}.pill.l{font-size:17px;padding:7px 13px}
  .pill.xl{font-size:18px;padding:8px 14px;background:#14161F;color:#fff}
  .pill i{width:7px;height:7px;border-radius:4px;display:block}
  .dots{display:flex;gap:2px}
  /* 내 위치: 가게 핀(물방울)과 헷갈리지 않게 동그란 점 + 레이더처럼 퍼지는 물결 두 겹 */
  .me{position:relative;width:64px;height:64px;display:flex;align-items:center;justify-content:center;pointer-events:none}
  .me i{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;
        background:rgba(123,97,255,.20);border:1.5px solid rgba(123,97,255,.40);box-sizing:border-box;
        animation:mepulse 2.4s ease-out infinite;transform:scale(.25);opacity:0}
  .me i+i{animation-delay:1.2s}
  .me b{position:relative;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3);
        display:flex;align-items:center;justify-content:center}
  .me b::after{content:'';width:12px;height:12px;border-radius:50%;background:#7B61FF}
  @keyframes mepulse{0%{transform:scale(.25);opacity:.9}100%{transform:scale(1);opacity:0}}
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
    // 프로그램 아이콘(흰 선) — 값은 앱 안의 고정 목록이지만 innerHTML 대신 DOM 으로 만든다
    var NS='http://www.w3.org/2000/svg';
    var iconSvg=function(paths,size,sw){
      var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('width',size);svg.setAttribute('height',size);svg.setAttribute('viewBox','0 0 24 24');
      svg.setAttribute('fill','none');svg.setAttribute('stroke','#fff');svg.setAttribute('stroke-width',sw);
      svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('class','ic');
      paths.forEach(function(d){var path=document.createElementNS(NS,'path');path.setAttribute('d',d);svg.appendChild(path);});
      return svg;
    };
    // 축소하면 가까운 핀을 묶어 알약으로: 가게 수 + 많이 나온 프로그램 색 점(최대 3개). 누르면 그 구역으로 확대.
    var clusterer=new kakao.maps.MarkerClusterer({map:map,averageCenter:true,minLevel:${CLUSTER_MIN_LEVEL},gridSize:70,minClusterSize:2,disableClickZoom:true});
    var countText=function(n){return n>=1000?(Math.round(n/100)/10)+'천':String(n);};
    kakao.maps.event.addListener(clusterer,'clustered',function(clusters){
      clusters.forEach(function(c){
        var ms=c.getMarkers(),n=ms.length,tally={};
        ms.forEach(function(m){(m.__colors||[]).forEach(function(col){tally[col]=(tally[col]||0)+1;});});
        var top=Object.keys(tally).sort(function(a,b){return tally[b]-tally[a];}).slice(0,3);
        var el=document.createElement('div');
        el.className='pill'+(n>=200?' xl':n>=50?' l':n>=10?' m':'');
        var num=document.createElement('span');num.textContent=countText(n);el.appendChild(num);
        if(n<200&&top.length){var d=document.createElement('span');d.className='dots';
          top.forEach(function(col){var i=document.createElement('i');i.style.background=col;d.appendChild(i);});el.appendChild(d);}
        el.addEventListener('click',function(e){e.stopPropagation();map.setLevel(map.getLevel()-1,{anchor:c.getCenter()});});
        c.getClusterMarker().setContent(el);
      });
    });
    kakao.maps.event.addListener(map,'click',function(){post({type:'mapClick'});});
    window.setPlaces=function(list){
      clusterer.clear();overlays=[];pins={};
      list.forEach(function(p){
        var el=document.createElement('div');el.className='pin'+(p.win?' won':'');
        var name=document.createElement('span');name.className='name';name.textContent=p.name;el.appendChild(name);
        var mk=document.createElement('div');mk.className='mk';el.appendChild(mk);
        var drop=document.createElement('div');drop.className='drop';drop.style.background=p.color;
        if(p.icon&&p.icon.length){drop.appendChild(iconSvg(p.icon,16,2.6));}
        else{var b=document.createElement('b');b.textContent=p.label;drop.appendChild(b);}
        mk.appendChild(drop);
        if(p.extra>0){var plus=document.createElement('span');plus.className='plus';plus.textContent='+'+p.extra;mk.appendChild(plus);}
        if(p.win){var w=document.createElement('span');w.className='win';
          w.innerHTML='<svg width="12" height="12" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M3 18h18l-2-10-5 4-2-7-2 7-5-4z"/></svg>';
          mk.appendChild(w);}
        el.addEventListener('click',function(e){e.stopPropagation();post({type:'select',id:p.id});});
        // 물방울 끝(아래)이 가게 위치에 오도록
        var o=new kakao.maps.CustomOverlay({position:new kakao.maps.LatLng(p.lat,p.lng),content:el,yAnchor:1,clickable:true,zIndex:1});
        o.__colors=p.colors;overlays.push(o);pins[p.id]={el:el,o:o,won:p.win};
      });
      clusterer.addMarkers(overlays);
      window.setSelected(selected);
    };
    window.setSelected=function(id){
      selected=id;Object.keys(pins).forEach(function(k){var p=pins[k],on=String(id)===k;
        p.el.className='pin'+(p.won?' won':'')+(on?' on':'');p.o.setZIndex(on?10:1);});
    };
    window.setMe=function(lat,lng){
      if(me){me.setMap(null);}
      var el=document.createElement('div');el.className='me';el.innerHTML='<i></i><i></i><b></b>';
      me=new kakao.maps.CustomOverlay({position:new kakao.maps.LatLng(lat,lng),content:el,yAnchor:0.5,zIndex:5});me.setMap(map);
    };
    window.moveTo=function(lat,lng,level){map.setLevel(level);map.panTo(new kakao.maps.LatLng(lat,lng));};
    post({type:'ready'});
  });
})();
</script></body></html>`;
}
