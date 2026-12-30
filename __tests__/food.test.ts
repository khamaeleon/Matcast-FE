import type { Appearance, Place } from '../src/api/places';
import { FOOD_KINDS, FOOD_LABEL, foodSvg, foodTile } from '../src/art/food';
import { ICONS, iconSvg, PROGRAM_ART } from '../src/art/icons';
import { broadcastPill, placeLine } from '../src/lib/carousel';
import { contrast } from '../src/lib/color';
import { foodKind } from '../src/lib/foodKind';
import { foodPhotoUri } from '../src/lib/foodPhoto';
import { PROGRAM_COLORS } from '../src/lib/programColors';
import { programIcon } from '../src/lib/programIcons';
import { themeFor } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const ap = (o: Partial<Appearance> = {}): Appearance => ({ programId: 'ttoganjip', programName: '또간집', episodeNo: 105, episodeTitle: '', region: '영월', videoId: null, rank: null, menu: null, ...o });
const place = (name: string, category: string | null, ...menus: string[]): Place => ({
  id: 1, name, category, address: '강원 영월군', lat: 0, lng: 0, phone: null, kakaoPlaceId: null,
  programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#000000' }], appearances: menus.length ? menus.map((menu) => ap({ menu })) : [ap()],
});
const kindOf = (name: string, category: string | null, ...menus: string[]) => FOOD_LABEL[foodKind(place(name, category, ...menus))];

describe('foodKind — 실제 가게', () => {
  it.each([
    ['박가네', '음식점 > 한식', ['단종 수라상(어수리나물솥밥)'], '솥밥'],
    ['마차갈비', '음식점 > 한식 > 육류,고기 > 갈비', ['돼지갈비'], '고기구이'],
    ['주문진막국수', '음식점 > 한식 > 국수', ['물막국수·수육'], '냉면·막국수'],
    ['박서방춘천닭갈비', '음식점 > 한식 > 육류,고기 > 닭요리', ['철판닭갈비'], '닭갈비'],
    ['잉꼬칼국수', '음식점 > 한식 > 국수 > 칼국수', ['칼국수'], '칼국수'],
    ['춘심이네 본점', '음식점 > 한식 > 해물,생선', ['갈치구이'], '생선구이'],
    ['우동 카덴', '음식점 > 일식 > 돈까스,우동', ['일본우동'], '라멘·우동'],
    ['삼보식당', '음식점 > 한식 > 해물,생선', ['옥돔뭇국', '옥돔구이&갈치조림'], '국밥'],
    ['꽃새우영번지', '음식점 > 한식 > 해물,생선', ['새우', '독도새우&간장꽃새우밥&꽃새우라면'], '게·조개'],
    ['백담황태구이', '음식점 > 한식 > 해물,생선', ['황태구이 정식'], '생선구이'],
    ['까시', '음식점 > 한식 > 해물,생선', ['삼치구이'], '생선구이'],
    ['나들목 맛집', '음식점 > 한식 > 해물,생선', ['해초밥상'], '회'],
    ['이북만두', '음식점 > 한식', ['김치올드보이특집(김치요리)', '김치말이밥&굴림만두&고기전'], '만두'],
    ['굴다리', '음식점 > 한식', [], '한상'],
    ['충남쌀상회', null, [], '한상'],
    ['최영경할매빈대떡', '음식점 > 한식', ['빈대떡&김치'], '전·안주'],
  ])('%s', (name, category, menus, want) => expect(kindOf(name, category, ...menus)).toBe(want));

  it('구체적인 업종은 메뉴보다 먼저, 아무것도 모르면 한상', () => {
    expect(kindOf('아무개', '음식점 > 한식 > 냉면', '왕만두')).toBe('냉면·막국수');
    expect(kindOf('아무개', '음식점 > 한식')).toBe('한상');
    expect(kindOf('아무개', null)).toBe('한상');
  });
});

describe('그림·아이콘', () => {
  it('음식 그림 31종이 모두 그림·이름·바탕색을 갖고, 서로 다르다', () => {
    expect(FOOD_KINDS).toHaveLength(31);
    expect(new Set(FOOD_KINDS.map(foodSvg)).size).toBe(31);
    for (const k of FOOD_KINDS) {
      expect(foodSvg(k)).not.toMatch(/undefined|NaN/);
      expect(FOOD_LABEL[k]).toBeTruthy();
      for (const mode of ['white', 'dark'] as const) expect(themeFor(mode).tiles[foodTile(k)]).toMatch(/^#/);
    }
  });
  it('17개 프로그램 모두 새 아이콘이 있고, 모르는 프로그램은 없다(첫 글자로 대신)', () => {
    expect(Object.keys(PROGRAM_COLORS)).toHaveLength(17);
    for (const id of Object.keys(PROGRAM_COLORS)) expect(programIcon(id)).toBeTruthy();
    expect(programIcon('new_show')).toBeNull();
  });
  it('아이콘의 두 색 자리를 모두 채운다', () => {
    for (const art of [...Object.values(ICONS), ...Object.values(PROGRAM_ART)]) expect(iconSvg(art, '#111111', '#222222')).not.toMatch(/[{}]/);
  });
});

it.each(['white', 'dark'] as const)('%s 테마: 글자는 바탕 위에서 대비 4.5 이상', (mode) => {
  const t = themeFor(mode);
  for (const [fg, bg] of [[t.text, t.bg], [t.text, t.card], [t.text, t.soft], [t.sub, t.bg], [t.sub, t.card], [t.sub, t.soft], [t.onBrand, t.brand], [t.onPill, t.pill], [t.accent, t.card], [t.accent, t.bg], [t.accent, t.brandSoft], [t.danger, t.card]]) {
    expect({ fg, bg, ok: contrast(fg, bg) >= 4.5 }).toEqual({ fg, bg, ok: true });
  }
});

describe('foodPhotoUri', () => {
  const photo = { url: '/food-photos/a.jpg', thumbUrl: '/food-photos/a-s.jpg', credit: null };
  it('크기에 맞는 주소, 사진이 없거나 예전 캐시면 null', () => {
    expect(foodPhotoUri({ foodPhoto: photo }, 'large')).toMatch(/\/food-photos\/a\.jpg$/);
    expect(foodPhotoUri({ foodPhoto: photo }, 'thumb')).toMatch(/\/food-photos\/a-s\.jpg$/);
    expect(foodPhotoUri({ foodPhoto: null }, 'thumb')).toBeNull();
    expect(foodPhotoUri({}, 'thumb')).toBeNull();
  });
});

describe('방송 배지와 카드 줄', () => {
  it('프로그램·회차·순위. 1등 회차가 있으면 그것', () => {
    expect(broadcastPill({ ...place('a', null), appearances: [ap({ episodeNo: 3 }), ap({ rank: 1 })] })).toBe('또간집 105화 1등');
    expect(broadcastPill({ ...place('a', null), appearances: [ap({ episodeNo: 0 })] })).toBe('또간집');
    expect(broadcastPill({ ...place('a', null), appearances: [] })).toBeNull();
  });
  it('지역·메뉴가 없으면 업종 → 주소', () => {
    expect(placeLine(place('a', null, '솥밥'))).toBe('영월, 솥밥');
    const none = { ...place('a', '음식점 > 한식 > 갈비'), appearances: [ap({ region: '' })] };
    expect(placeLine(none)).toBe('갈비');
    expect(placeLine({ ...none, category: null })).toBe('강원 영월군');
  });
});
