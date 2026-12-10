import { NAME_PATTERN, PASSWORD_RULES } from './edit-create-form.component';

describe('NAME_PATTERN', () => {
  it.each(['John', 'Іван', 'Їжак', 'Євген', 'Ґрета', 'Ольга', 'Фёдор'])('accepts %s', name => {
    expect(NAME_PATTERN.test(name)).toBe(true);
  });

  it.each(['', 'Anna-Maria', 'John1', 'Łukasz', 'O Brien'])('rejects "%s"', name => {
    expect(NAME_PATTERN.test(name)).toBe(false);
  });
});

describe('PASSWORD_RULES', () => {
  const missing = (password: string) =>
    PASSWORD_RULES.filter(rule => !rule.test.test(password)).map(rule => rule.hint);

  it('lists only the rules a password misses', () => {
    expect(missing('Qwerty1!')).toEqual([]);
    expect(missing('qwerty1!')).toEqual(['one uppercase letter']);
    expect(missing('QWERTY')).toEqual(['one lower letter', 'one number', 'one symbol @#$!%*?&']);
    expect(missing('Qwerty1! ')).toEqual(['only Latin letters, digits and @#$!%*?&']);
  });
});
