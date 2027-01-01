import { Miniature } from '../hardware/Exhibit';
import { evidence } from '../hardware/models/evidence';
import { useFeedback } from '../hardware/feedback';
import { Evidence } from './Evidence';
import { book, Icon } from '../folio/Book';
import * as stylex from '@stylexjs/stylex';
import { type ReactNode, useState } from 'react';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';

export type InventoryItem = {
  id: string;
  label: string;
  description: string;
  symbol?: string;
  icon?: 'key' | 'film' | 'map';
  illustration?: ReactNode;
  collected?: boolean;
};

type InventoryPanelProps = {
  items: readonly InventoryItem[];
  selectedId?: string | null;
  theme: AreTheme;
  onSelect?: (item: InventoryItem) => void;
};

const styles = stylex.create({
  heading: { margin: 0, fontSize: 22 },
  list: { display: 'grid', gridTemplateColumns: { default: 'repeat(3, minmax(0, 1fr))', '@media (max-width: 560px)': 'minmax(0, 1fr)' }, gap: 8, margin: 0, padding: 0, listStyle: 'none' },
  item: { width: '100%', height: '100%', display: 'grid', justifyItems: 'center', gap: 7, backgroundColor: 'var(--print-light)', borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--print-rule)', padding: 12, lineHeight: 1.2, '@media (max-width: 560px)': { gridTemplateColumns: '76px minmax(0, 1fr)', justifyItems: 'start', textAlign: 'left', gap: 12, padding: 8 }, ':hover': { textDecoration: 'none', color: 'var(--print-wine)' } },
  selected: { boxShadow: 'inset 0 0 0 3px var(--print-wine)', color: 'var(--print-wine)' },
  description: { display: 'block', marginTop: 5, fontSize: 14, fontWeight: 500 },
  inspection: { display: 'grid', gap: 6, padding: '14px 4px 0', borderTopWidth: 3, borderTopStyle: 'double', borderTopColor: 'var(--print-rule)', overflowWrap: 'anywhere' },
  detail: { margin: 0, fontSize: 18 },
});

export function InventoryPanel({ items, selectedId, theme, onSelect }: InventoryPanelProps) {
  const sound = useFeedback();
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const activeId = selectedId === undefined ? inspectedId : selectedId;
  const collectedCount = items.filter((item) => item.collected === true).length;
  const variables = toObjectThemeStyle(theme);
  const selected = items.find((item) => item.id === activeId);

  return (
    <section {...stylex.props(book.paper, book.note)} style={variables} aria-label="Inventário">
      <h3 {...stylex.props(book.line, styles.heading)}>
        <span>Inventário</span>
        <span {...stylex.props(book.rubric)}>{collectedCount}/{items.length} encontrados</span>
      </h3>
      {items.length === 0 ? (
        <p {...stylex.props(styles.detail)}>Nenhum objeto descoberto.</p>
      ) : (
        <ul {...stylex.props(styles.list)}>
          {items.map((item) => (
            <li key={item.id}>
              <button
                {...stylex.props(book.bare, styles.item, activeId === item.id ? styles.selected : undefined)}
                type="button"
                aria-pressed={activeId === item.id}
                data-collected={item.collected === true}
                onClick={() => {
                  const completes = onSelect && item.collected === false && collectedCount + 1 === items.length;
                  const inspect = activeId === item.id ? false : 'lift';
                  sound('pin', false, completes ? 'success' : item.collected === false ? 'pin' : inspect);
                  if (selectedId === undefined) setInspectedId(item.id);
                  onSelect?.(item);
                }}
              >
                {item.icon ? <Miniature theme={theme} pieces={evidence(item.icon)} /> : <span {...stylex.props(book.seal)} aria-hidden="true">{item.symbol ?? <Icon name="inventory" />}</span>}
                <span>
                  <span>{item.label}</span>
                  <span {...stylex.props(styles.description)}>{item.collected ? 'Encontrado · inspecionar' : 'Inspecionar objeto'}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div aria-live="polite" aria-atomic="true">
        {selected && <div {...stylex.props(styles.inspection)}><strong {...stylex.props(book.rubric)}>{selected.label}</strong><p {...stylex.props(styles.detail)}>{selected.description}</p></div>}
      </div>
      {selected && <Evidence item={selected} theme={theme} />}
    </section>
  );
}
