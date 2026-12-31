import type { Place } from '../api/places';
import { FOOD_KINDS, foodSvg } from '../art/food';
import { foodKind } from './foodKind';

/*
 * 카카오 지도는 WebView 안에서 JavaScript SDK 로 그린다(RN 네이티브 라이브러리가 없음).
 * RN → 지도: injectJavaScript(script('setPlaces', ...))   지도 → RN: postMessage(JSON) → parseMapMessage
 * SDK 는 카카오 디벨로퍼스 [플랫폼 > Web] 에 등록한 도메인에서만 동작하므로 WebView baseUrl 을 MAP_BASE_URL 로 둔다.
 */
export const MAP_BASE_URL = 'https://matcast.api.adpilot.co.kr';

/** 이 지도 level 부터(숫자가 클수록 멀리) 가까운 핀을 묶어 개수로 보여 준다. 목록에서 고른 가게(level 3)·내 위치(level 2)는 낱개로 */
export const CLUSTER_MIN_LEVEL = 6;

/** fitTo 로 맞출 때 이보다 더 가까이(숫자가 작게)는 확대하지 않는다 — 가게 두세 곳이 골목 하나에 몰려 있어도 주변이 보이게 */
export const FIT_MIN_LEVEL = 3;

/**
 * 핀 하나. food = 음식 그림 번호(FOOD_KINDS 순서 — 그림은 지도 페이지에 한 번만 넣고 번호로 가리킨다),
 * extra = 첫 방송 말고 다른 프로그램 수(+N), win = 1등으로 나온 적 있음(빨간 점), name = 고르면 위에 뜨는 이름표.
 */
export type MapMarker = { id: number; lat: number; lng: number; name: string; food: number; extra: number; win: boolean };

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
    food: FOOD_KINDS.indexOf(foodKind(p)),
    extra: Math.max(p.programs.length - 1, 0),
    win: p.appearances.some((a) => a.rank === 1),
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

/** 음식 그림 CSS — 핀이 몇천 개라도 그림은 종류마다 한 번만(배경 그림이라 브라우저가 그려 둔 것을 다시 쓴다) */
const foodCss = () => FOOD_KINDS.map((k, i) => `.f${i}{background-image:url("data:image/svg+xml,${encodeURIComponent(foodSvg(k)).replace(/'/g, '%27')}")}`).join('\n');

/** WebView 에 넣을 지도 페이지. 핀은 귤색 테두리 흰 원 + 음식 그림(1등 빨간 점), 묶음은 숫자 알약, 내 위치는 파란 점. */
export function buildMapHtml(jsKey: string): string {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
  html,body,#map{margin:0;padding:0;width:100%;height:100%}
  body{font-family:-apple-system,'Noto Sans KR',sans-serif}
  /* 핀: 귤색 테두리 흰 원 + 음식 그림 + 꼬리(끝이 가게 위치), 1등은 빨간 점, +N. 고르면 통통 커지고 위에 갈색 이름표 (theme.ts 와 같은 색) */
  .pin{position:relative;display:flex;flex-direction:column;align-items:center;padding:8px 14px 0}
  .mk{position:relative;width:40px;height:46px;transform-origin:50% 100%}
  .mk::before{content:'';position:absolute;left:50%;bottom:0;margin-left:-7px;border:7px solid transparent;border-top:9px solid #FF7A1F;border-bottom:0}
  .dot{position:absolute;left:0;top:0;width:40px;height:40px;border-radius:20px;background:#fff;border:3px solid #FF7A1F;box-sizing:border-box;box-shadow:0 3px 6px rgba(59,33,20,.28)}
  .fd{position:absolute;left:5px;top:4px;width:30px;height:30px;background-size:contain;background-repeat:no-repeat}
  .air{position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:7px;background:#D7262E;border:2px solid #fff}
  .plus{position:absolute;bottom:3px;right:-11px;min-width:16px;height:16px;border-radius:9px;background:#3B2114;color:#FFF6E6;
        font:800 10px/16px sans-serif;text-align:center;border:1.5px solid #fff;padding:0 2px;box-sizing:content-box}
  .pin.on .mk{transform:scale(1.35);animation:pop .5s ease-out}
  @keyframes pop{0%{transform:scale(1)}35%{transform:scale(1.55)}60%{transform:scale(1.25)}80%{transform:scale(1.41)}100%{transform:scale(1.35)}}
  .name{display:none;position:absolute;bottom:100%;left:50%;transform:translateX(-50%);margin-bottom:12px;
        background:#3B2114;color:#FFF6E6;font:800 12px sans-serif;border-radius:10px;padding:5px 10px;white-space:nowrap;
        box-shadow:0 3px 0 rgba(59,33,20,.25)}
  .pin.on .name{display:block}
  /* 묶음: 크림색 알약에 갈색 테두리 + 가게 수, 200곳 이상은 갈색 알약 */
  .pill{display:flex;align-items:center;background:#FFF6E6;border-radius:999px;border:2px solid #3B2114;color:#3B2114;
        box-shadow:0 2px 8px rgba(0,0,0,.2);font:900 13px sans-serif;padding:4px 11px;white-space:nowrap;cursor:pointer}
  .pill.m{font-size:15px;padding:6px 12px}.pill.l{font-size:17px;padding:7px 13px}
  .pill.xl{font-size:18px;padding:8px 14px;background:#3B2114;color:#fff}
  /* 내 위치: 가게 핀(귤색 원)과 헷갈리지 않게 파란 점 + 레이더처럼 퍼지는 물결 두 겹 */
  .me{position:relative;width:64px;height:64px;display:flex;align-items:center;justify-content:center;pointer-events:none}
  .me i{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;
        background:rgba(47,85,212,.18);border:1.5px solid rgba(47,85,212,.40);box-sizing:border-box;
        animation:mepulse 2.4s ease-out infinite;transform:scale(.25);opacity:0}
  .me i+i{animation-delay:1.2s}
  .me b{position:relative;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3);
        display:flex;align-items:center;justify-content:center}
  .me b::after{content:'';width:12px;height:12px;border-radius:50%;background:#2F55D4}
  @media (prefers-reduced-motion:reduce){.pin.on .mk{animation:none}.me i{animation:none;transform:scale(.8);opacity:.6}}
  ${foodCss()}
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
    var pins={},left=[],me=null,selected=null;
    // 축소하면 가까운 핀을 묶어 알약으로(가게 수). 누르면 그 구역으로 확대.
    var clusterer=new kakao.maps.MarkerClusterer({map:map,averageCenter:true,minLevel:${CLUSTER_MIN_LEVEL},gridSize:70,minClusterSize:2,disableClickZoom:true});
    var countText=function(n){return n>=1000?(Math.round(n/100)/10)+'천':String(n);};
    kakao.maps.event.addListener(clusterer,'clustered',function(clusters){
      clusters.forEach(function(c){
        var n=c.getMarkers().length;
        var el=document.createElement('div');
        el.className='pill'+(n>=200?' xl':n>=50?' l':n>=10?' m':'');
        el.textContent=countText(n);
        el.addEventListener('click',function(e){e.stopPropagation();map.setLevel(map.getLevel()-1,{anchor:c.getCenter()});});
        c.getClusterMarker().setContent(el);
      });
    });
    kakao.maps.event.addListener(map,'click',function(){post({type:'mapClick'});});
    window.setPlaces=function(list){
      clusterer.clear();pins={};left=list;
      setTimeout(sync,0); // 바로 뒤에 오는 fitTo·moveTo 가 먼저 — 보일 곳의 핀만 만들게
    };
    // 핀은 화면(둘레 반 칸 더)에 들어온 가게만 그때 만든다. 4천 개를 한 번에 만들면 휴대폰이 멈춘다. 만든 것은 그대로 둔다
    function sync(){
      if(!left.length){return;}
      var b=map.getBounds(),sw=b.getSouthWest(),ne=b.getNorthEast();
      var y=(ne.getLat()-sw.getLat())/2,x=(ne.getLng()-sw.getLng())/2,add=[],rest=[];
      left.forEach(function(p){
        var near=p.lat>=sw.getLat()-y&&p.lat<=ne.getLat()+y&&p.lng>=sw.getLng()-x&&p.lng<=ne.getLng()+x;
        if(near){add.push(pin(p));}else{rest.push(p);}
      });
      left=rest;
      if(add.length){clusterer.addMarkers(add);}
    }
    kakao.maps.event.addListener(map,'idle',sync);
    function pin(p){
        var el=document.createElement('div');el.className=p.id===selected?'pin on':'pin';
        var name=document.createElement('span');name.className='name';name.textContent=p.name;el.appendChild(name);
        var mk=document.createElement('div');mk.className='mk';el.appendChild(mk);
        var dot=document.createElement('div');dot.className='dot';
        var fd=document.createElement('i');fd.className='fd f'+p.food;
        mk.appendChild(dot);mk.appendChild(fd);
        if(p.extra>0){var plus=document.createElement('span');plus.className='plus';plus.textContent='+'+p.extra;mk.appendChild(plus);}
        if(p.win){var w=document.createElement('span');w.className='air';mk.appendChild(w);}
        el.addEventListener('click',function(e){e.stopPropagation();post({type:'select',id:p.id});});
        // 꼬리 끝이 가게 위치에 오도록
        var o=new kakao.maps.CustomOverlay({position:new kakao.maps.LatLng(p.lat,p.lng),content:el,yAnchor:1,clickable:true,zIndex:p.id===selected?10:1});
        pins[p.id]={el:el,o:o};
        return o;
    }
    // 바뀐 핀 둘만 고친다(핀이 몇천 개라 전부 훑지 않게)
    window.setSelected=function(id){
      var off=pins[selected],on=pins[id];
      if(off&&off!==on){off.el.className='pin';off.o.setZIndex(1);}
      if(on){on.el.className='pin on';on.o.setZIndex(10);}
      selected=id;
    };
    window.setMe=function(lat,lng){
      if(me){me.setMap(null);}
      var el=document.createElement('div');el.className='me';el.innerHTML='<i></i><i></i><b></b>';
      me=new kakao.maps.CustomOverlay({position:new kakao.maps.LatLng(lat,lng),content:el,yAnchor:0.5,zIndex:5});me.setMap(map);
    };
    // 가까이 확대하며 옮기기(검색 결과를 처음 눌렀을 때, 내 위치 버튼). 이미 더 가까이 보고 있으면 그대로 둔다
    window.zoomTo=function(lat,lng,level){if(map.getLevel()>level){map.setLevel(level);}map.panTo(new kakao.maps.LatLng(lat,lng));};
    window.moveTo=function(lat,lng,level){map.setLevel(level);map.panTo(new kakao.maps.LatLng(lat,lng));};
    // 여러 지점(내 위치 + 가까운 가게)이 한 화면에 들어오게. 위(채널 바)·아래(가게 카드)에 가리는 만큼 여백을 둔다.
    // 지점끼리 아주 가까우면 너무 들어가지 않게 FIT_MIN_LEVEL 까지만 확대
    window.fitTo=function(points,padTop,padBottom){
      if(!points||!points.length){return;}
      var b=new kakao.maps.LatLngBounds();
      points.forEach(function(p){b.extend(new kakao.maps.LatLng(p.lat,p.lng));});
      map.setBounds(b,padTop,40,padBottom,40);
      if(map.getLevel()<${FIT_MIN_LEVEL}){map.setLevel(${FIT_MIN_LEVEL});}
    };
    // 가게를 화면 위쪽(가리지 않는 곳)에 오게 옮기기: offsetY 만큼 지도 가운데보다 위에 보이게 한다(px, 확대 수준은 그대로)
    window.focusAbove=function(lat,lng,offsetY){
      var proj=map.getProjection(),pt=proj.containerPointFromCoords(new kakao.maps.LatLng(lat,lng));
      map.panTo(proj.coordsFromContainerPoint(new kakao.maps.Point(pt.x,pt.y+offsetY)));
    };
    // 확대 수준은 그대로 두고 옮기기(아래 가게 카드를 넘길 때). 너무 멀리 보고 있으면(묶음 단계) 낱개 핀이 보이게 확대
    window.panTo=function(lat,lng){if(map.getLevel()>=${CLUSTER_MIN_LEVEL}){map.setLevel(${CLUSTER_MIN_LEVEL - 1});}map.panTo(new kakao.maps.LatLng(lat,lng));};
    post({type:'ready'});
  });
})();
</script></body></html>`;
}
