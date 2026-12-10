import { NAME_PATTERN } from './edit-create-form.component';

describe('NAME_PATTERN', () => {
  it.each(['John', 'Іван', 'Їжак', 'Євген', 'Ґрета', 'Ольга', 'Фёдор'])('accepts %s', (name) => {
    expect(NAME_PATTERN.test(name)).toBe(true);
  });

  it.each(['', 'Anna-Maria', 'John1', 'Łukasz', 'O Brien'])('rejects "%s"', (name) => {
    expect(NAME_PATTERN.test(name)).toBe(false);
  });
});
