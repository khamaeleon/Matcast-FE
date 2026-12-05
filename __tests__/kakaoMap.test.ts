import { buildMapHtml, CLUSTER_MIN_LEVEL, parseMapMessage, placesToMarkers, script } from '../src/lib/kakaoMap';
import type { Place } from '../src/api/places';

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
});

describe('placesToMarkers', () => {
  it('지도에 필요한 값만, 핀 색은 첫 프로그램 색, 프로그램 수 포함', () => {
    expect(placesToMarkers([place])).toEqual([{ id: 7, lat: 37.56, lng: 127.01, color: '#FF6B3D', count: 2 }]);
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
