import { createElement as h } from 'react';

const list = { display: 'grid', gap: '0.75rem', minWidth: 0 };
const item = {
  display: 'grid',
  gap: '0.5rem',
  padding: '0.75rem',
  border: '1px solid rgba(128, 128, 128, 0.4)',
  borderRadius: '0.375rem',
};
const bar = { display: 'flex', gap: '0.75rem', alignItems: 'baseline' };
const action = {
  appearance: 'none',
  padding: 0,
  border: 0,
  background: 'none',
  font: 'inherit',
  fontSize: '0.8125rem',
  color: 'inherit',
  textDecoration: 'underline',
  textUnderlineOffset: '0.2em',
};
const label = { fontSize: '0.875rem', fontWeight: 600 };
const note = { fontSize: '0.8125rem', opacity: 0.7, margin: 0 };

const keysOf = (elements) => elements.map((element) => ({ key: element.key }));

function button(text, onClick, disabled = false) {
  return h(
    'button',
    {
      type: 'button',
      key: text,
      onClick,
      disabled,
      style: { ...action, opacity: disabled ? 0.35 : 1, cursor: disabled ? 'default' : 'pointer' },
    },
    text
  );
}

export function imageListInput(props) {
  const { elements } = props;

  const move = (from, to) => {
    if (to < 0 || to >= elements.length) return;
    const next = keysOf(elements);
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    props.onChange(next);
  };

  const remove = (index) => {
    props.onChange(keysOf(elements).filter((_, i) => i !== index));
  };

  const add = () => {
    props.onChange([...keysOf(elements), { key: undefined, value: null }]);
  };

  return h('div', { style: list }, [
    h('span', { key: 'label', style: label }, props.schema.label),
    props.schema.description
      ? h('p', { key: 'description', style: note }, props.schema.description)
      : null,
    ...elements.map((element, index) =>
      h('div', { key: element.key, style: item }, [
        h(element.schema.Input, {
          key: 'input',
          ...element,
          autoFocus: false,
          forceValidation: !!props.forceValidation,
        }),
        h('div', { key: 'bar', style: bar }, [
          h('span', { key: 'count', style: note }, `${index + 1} / ${elements.length}`),
          button('위로', () => move(index, index - 1), index === 0),
          button('아래로', () => move(index, index + 1), index === elements.length - 1),
          button('삭제', () => remove(index)),
        ]),
      ])
    ),
    h('div', { key: 'add', style: bar }, button('이미지 추가', add)),
  ]);
}
