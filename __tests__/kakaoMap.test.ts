import { buildMapHtml, CLUSTER_MIN_LEVEL, FIT_MIN_LEVEL, parseMapMessage, placesToMarkers, script } from '../src/lib/kakaoMap';
import type { Place } from '../src/api/places';
import { FOOD_KINDS } from '../src/art/food';

const place: Place = {
  id: 7, name: '목포회관</script>', address: null, lat: 37.56, lng: 127.01, phone: null, kakaoPlaceId: 'k',
  programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#FF6B3D' }, { id: 'x', shortName: 'X', color: '#000000' }],
  appearances: [],
};

describe('buildMapHtml', () => {
  it('카카오 SDK 를 JS 키로 autoload=false 로 불러온다', () => {
    const html = buildMapHtml('ab cd');
    expect(html).toContain('//dapi.kakao.com/v2/maps/sdk.js?appkey=ab%20cd&libraries=clusterer&autoload=false');
    expect(html).toContain('kakao.maps.load(');
  });

  it('지도를 축소하면 가까운 핀을 묶어 개수로 보여 준다(클러스터, 누르면 확대)', () => {
    const html = buildMapHtml('k');
    expect(html).toContain('new kakao.maps.MarkerClusterer(');
    expect(html).toContain(`minLevel:${CLUSTER_MIN_LEVEL}`);
  });

  it('흰 원 핀(음식 그림·+N·1등 빨간 점·고르면 이름표), 묶음은 가게 수 알약', () => {
    const html = buildMapHtml('k');
    expect(html).toContain('.dot{');
    expect(html).toContain('.air{');
    expect(html).toContain("addListener(clusterer,'clustered'");
    expect(html).toContain('.pill{');
  });

  it('fitTo 는 지점들을 화면에 넣되 위아래 여백을 두고, FIT_MIN_LEVEL 보다 더 들어가지 않는다', () => {
    const html = buildMapHtml('k');
    expect(html).toContain('window.fitTo=function(points,padTop,padBottom)');
    expect(html).toContain('map.setBounds(b,padTop,40,padBottom,40)');
    expect(html).toContain(`map.setLevel(${FIT_MIN_LEVEL})`);
  });

  it('focusAbove 는 가게가 지도 가운데보다 offsetY 만큼 위에 보이게 옮긴다(반쯤 열린 시트에 가리지 않게)', () => {
    const html = buildMapHtml('k');
    expect(html).toContain('window.focusAbove=function(lat,lng,offsetY)');
    expect(html).toContain('new kakao.maps.Point(pt.x,pt.y+offsetY)');
  });

  it('카드를 넘길 때 쓰는 panTo 는 확대 수준을 두고, 묶음 단계면 낱개 핀이 보이게 확대한다', () => {
    const html = buildMapHtml('k');
    expect(html).toContain('window.panTo=function(lat,lng)');
    expect(html).toContain(`map.setLevel(${CLUSTER_MIN_LEVEL - 1})`);
  });

  it('검색 뒤 처음 누를 때 쓰는 zoomTo 는 멀리 볼 때만 확대한다(더 가까이 보고 있으면 멀어지지 않게)', () => {
    const html = buildMapHtml('k');
    expect(html).toContain('window.zoomTo=function(lat,lng,level){if(map.getLevel()>level){map.setLevel(level);}');
  });

  it('음식 그림은 종류마다 한 번만 넣고 핀은 번호로 가리킨다', () => {
    const html = buildMapHtml('k');
    expect(html.match(/data:image\/svg\+xml/g)).toHaveLength(FOOD_KINDS.length);
    expect(html).toContain("fd.className='fd f'+p.food");
    expect(html).toContain('prefers-reduced-motion');
  });
});

describe('placesToMarkers', () => {
  it('지도에 필요한 값만: 음식 그림 번호, 나머지 프로그램 수, 1등 여부', () => {
    expect(placesToMarkers([place])).toEqual([{
      id: 7, lat: 37.56, lng: 127.01, name: '목포회관</script>', food: FOOD_KINDS.indexOf('table'), extra: 1, win: false,
    }]);
  });

  it('어느 프로그램에서든 1등이면 win', () => {
    const won = { ...place, appearances: [{ programId: 'ttoganjip', programName: '또간집', episodeNo: 1, episodeTitle: '', region: '', videoId: null, rank: 1, menu: null }] };
    expect(placesToMarkers([won])[0].win).toBe(true);
  });
});

describe('script', () => {
  it('지도 함수 호출 문자열을 만들고 </script> 같은 문자를 안전하게 이스케이프한다', () => {
    const s = script('setPlaces', [[{ name: '</script>' }]]);
    expect(s).toBe('window.setPlaces && window.setPlaces([{"name":"\\u003c/script\\u003e"}]); true;');
  });
});

describe('parseMapMessage', () => {
  it('select / mapClick / ready / error 를 읽는다', () => {
    expect(parseMapMessage('{"type":"select","id":7}')).toEqual({ type: 'select', id: 7 });
    expect(parseMapMessage('{"type":"mapClick"}')).toEqual({ type: 'mapClick' });
    expect(parseMapMessage('{"type":"ready"}')).toEqual({ type: 'ready' });
    expect(parseMapMessage('{"type":"error","message":"x"}')).toEqual({ type: 'error', message: 'x' });
  });
  it('모르는 메시지·깨진 JSON 은 null', () => {
    expect(parseMapMessage('nope')).toBeNull();
    expect(parseMapMessage('{"type":"select","id":"7"}')).toBeNull();
    expect(parseMapMessage('{"type":"hack"}')).toBeNull();
  });
});
