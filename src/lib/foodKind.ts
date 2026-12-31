import type { Place } from '../api/places';
import type { FoodKind } from '../art/food';

/*
 * 가게에 어떤 음식 그림을 쓸지 — 업종·메뉴·가게 이름으로 정한다.
 * 규칙은 위에서부터 먼저 맞는 것: [그림, 업종에 있는 말, 메뉴·이름에 있는 말]
 * - 업종이 구체적이면(칼국수, 갈비, 냉면…) 메뉴와 달라도 업종을 따른다.
 * - 업종이 넓으면(BROAD) 또는 음식점이 아니면 메뉴 → 이름 → 업종 순(이름이 만두·김밥·막국수·우동집이면 이름 먼저). 아무것도 안 맞으면 한상.
 */
const RULES: [FoodKind, RegExp, RegExp][] = [
  ['pot_rice', /솥밥|돌솥/, /솥밥|돌솥|쌀밥/],
  ['gimbap', /김밥/, /김밥|주먹밥/],
  ['tteokbokki', /떡볶이/, /떡볶이|순대볶음|어묵|오뎅/],
  ['dumpling', /만두/, /만두|딤섬/],
  ['cold_noodle', /냉면/, /냉면|막국수|밀면|메밀|소바|김치말이/],
  ['pho', /아시아음식/, /쌀국수|팟타이|커리|카레/],
  ['ramen', /일본식라면|라면|멘야/, /라멘|우동|(^|[^가-힣])라면/],
  ['knife_noodle', /칼국수|수제비|국수/, /칼국수|수제비|국수|옹심이/],
  ['samgyetang', /삼계탕/, /삼계탕|닭한마리|백숙|닭곰탕/],
  ['dakgalbi', /닭요리/, /닭갈비|닭볶음|닭도리|찜닭/],
  ['chicken', /치킨|닭강정/, /치킨|통닭|닭강정/],
  ['tripe', /곱창,막창/, /곱창|막창|대창|양구이/],
  ['jokbal', /족발,보쌈/, /족발|보쌈|수육/],
  ['soup_rice', /국밥|해장국|곰탕|설렁탕|순대|감자탕|추어/, /국밥|해장국|곰탕|설렁탕|순대|감자탕|추어탕|육개장|닭개장|뭇국|미역국|도가니|선지/],
  ['grilled_fish', /장어/, /장어|생선|갈치|고등어|조기|굴비|황태|코다리|가자미|삼치/],
  ['crab', /게,대게|조개|굴,전복|아구/, /대게|꽃게|게장|조개|(^|[^동])굴(?!다리)|전복|아구|아귀|해물찜|낙지|주꾸미|새우/],
  ['stew', /찌개,전골|매운탕|두부|복어|샤브샤브/, /찌개|전골|매운탕|알탕|해물탕|두부|청국장|샤브|짜글이|복국/],
  ['sushi', /초밥|일식집|^음식점 > 일식$|롤/, /(^|[^해])초밥|스시|오마카세/],
  ['sashimi', /회$|참치회|해물,생선|수산물/, /(^|[^상])회$|물회|사시미|모둠회|생선회/],
  ['bulgogi', /불고기/, /불고기|두루치기|제육|주물럭|갈비찜/],
  ['grill', /육류,고기|스테이크|양꼬치|정육점/, /갈비|삼겹|목살|한우|등심|안심|구이|양꼬치|스테이크|오리/],
  ['cutlet', /돈까스|도시락/, /돈까스|돈가스|카츠|덮밥/],
  ['jajang', /중식|중화/, /짜장|자장면|짬뽕|탕수육|마라/],
  ['pizza', /피자/, /피자/],
  ['burger', /햄버거|패스트푸드|샌드위치|토스트/, /버거|샌드위치|토스트/],
  ['pasta', /양식|패밀리/, /파스타|리조또|뇨끼/],
  ['bread', /제과|도넛/, /빵|도넛|케이크|크루아상/],
  ['jeon', /술집|호프|포장마차/, /파전|빈대떡|부침|안주|전$/],
  ['dessert', /간식|떡,한과|디저트|아이스크림|초콜릿/, /빙수|팥죽|떡(?!갈비)|한과|호떡|아이스크림|젤라또/],
  ['coffee', /카페/, /커피|라떼/],
];
/** 이것만으로는 무슨 음식인지 모르는 넓은 업종 */
const BROAD = /^음식점( > (한식|분식|중식|일식|양식|술집|뷔페|퓨전요리.*|뷔페.*|기사식당|한식 > (국수|육류,고기|해물,생선)|일식 > 돈까스,우동))?$|한식뷔페/;

/** 이름에 있으면 그 집 대표 음식이 분명한 말 — 방송에 나온 메뉴보다 먼저 본다(이북만두 · 고향김밥) */
const SURE_NAME = /만두|김밥|막국수|우동/;

const byWords = (text: string) => RULES.find((r) => r[2].test(text))?.[0];

type Input = Pick<Place, 'name' | 'category' | 'appearances'>;
/** 한 번 고른 그림은 기억한다 — 채널·검색을 바꿀 때마다 4,000곳을 다시 고르지 않게 */
const picked = new WeakMap<Input, FoodKind>();

export function foodKind(place: Input): FoodKind {
  let k = picked.get(place);
  if (!k) picked.set(place, (k = pick(place)));
  return k;
}

/** 업종은 수백 가지뿐이라 한 번만 맞춰 본다(가게는 4천 곳) */
const categories = new Map<string, { kind?: FoodKind; broad: boolean }>();
function ofCategory(category: string) {
  let c = categories.get(category);
  if (!c) categories.set(category, (c = { kind: RULES.find((r) => r[1].test(category))?.[0], broad: BROAD.test(category) }));
  return c;
}

function pick(place: Input): FoodKind {
  const category = place.category ?? '';
  const { kind: byCategory, broad } = ofCategory(category);
  // 메뉴가 여럿이면 앞에 적힌 것부터
  const byMenu = () => {
    for (const a of place.appearances) {
      for (const m of a.menu?.split(/[,·/+&]/) ?? []) {
        const k = byWords(m.trim());
        if (k) return k;
      }
    }
    return undefined;
  };
  if (category.startsWith('음식점') && !broad && byCategory) return byCategory;
  if (SURE_NAME.test(place.name)) return byWords(place.name)!;
  return byMenu() ?? byWords(place.name) ?? byCategory ?? (/분식/.test(category) ? 'tteokbokki' : 'table');
}
