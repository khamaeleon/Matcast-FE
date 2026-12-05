import { PROGRAM_ICONS, programIcon } from '../src/lib/programIcons';

it('여섯 프로그램 모두 아이콘(큰 것·작은 것)이 있다', () => {
  for (const id of ['ttoganjip', 'tasty_guys', 'baekban', 'life_master', 'three_kings', 'wednesday_food']) {
    expect(PROGRAM_ICONS[id].paths.length).toBeGreaterThan(0);
    expect(PROGRAM_ICONS[id].small.length).toBeGreaterThan(0);
  }
});

it('모르는 프로그램은 아이콘 없음(첫 글자로 대신)', () => expect(programIcon('new_show')).toBeNull());
