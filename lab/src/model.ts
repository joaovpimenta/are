import { getActivePresetsByFamily, getPresetsByFamily, type PuzzleFamily } from '@are/engine/puzzles';
import type {
  AdventureSession,
  AdventureSessionSnapshot,
} from '@are/engine/session/adventureSession';
import type { AreTheme } from '@are/engine/theme';

export const LAB_PUZZLE_FAMILIES = [
  'code',
  'sequence',
  'toggle',
  'dial',
  'target',
] as const satisfies readonly PuzzleFamily[];

export const LAB_REQUIRED_MECHANISMS = [
  ...LAB_PUZZLE_FAMILIES,
  'primitives',
] as const;

export type LabMechanismId = typeof LAB_REQUIRED_MECHANISMS[number];
export type LabRouteId = 'overview' | LabMechanismId;

export type LabEntry = {
  id: LabMechanismId;
  title: string;
  artifact: string;
  family: string;
  description: string;
  instruction: string;
  solution: string;
  hints: readonly [string, string, string];
  accessibility: string;
};

function presetSummaryLabel(family: PuzzleFamily): string {
  const total = getPresetsByFamily(family).length;
  const active = getActivePresetsByFamily(family).length;
  const standby = total - active;
  return standby > 0 ? `${active} ativos · ${standby} standby` : `${active} ativos`;
}

export const LAB_ENTRIES: readonly LabEntry[] = [
  {
    id: 'code',
    title: 'CodeLock',
    artifact: `Códigos e credenciais (${presetSummaryLabel('code')})`,
    family: 'Puzzle · Code',
    description: 'Unifica Keypad numérico, palavra-chave e login em um único motor determinístico de validação textual/numérica.',
    instruction: 'Escolha um preset acima, digite o código ou credenciais e confirme.',
    solution: 'Cada preset exibe sua solução de teste logo abaixo ao ser selecionado.',
    hints: [
      'Alterne entre Keypad, Senha textual e Terminal de login.',
      'Presets marcados em Standby permanecem disponíveis para consulta.',
      'Complete todos os presets ativos para marcar a família como solved.',
    ],
    accessibility: 'Teclado numérico virtual e físico (0–9, Backspace, Enter) e inputs semânticos rotulados.',
  },
  {
    id: 'sequence',
    title: 'SequenceLock',
    artifact: `Ordem e padrões (${presetSummaryLabel('sequence')})`,
    family: 'Puzzle · Sequence',
    description: 'Motor único para símbolos, setas direcionais, cores, piano musical, esquema 3×3 por arrasto, matriz ordenada e bússola.',
    instruction: 'Selecione os elementos na ordem exata exigida pelo preset ativo.',
    solution: 'Veja a sequência alvo de cada variação no cartão de solução.',
    hints: [
      'Use Desfazer ou Limpar caso erre a sequência.',
      'No Esquema 3×3 você pode arrastar o dedo ou clicar nó por nó.',
      'Complete os 6 presets ativos da família para concluir.',
    ],
    accessibility: 'Todos os adaptadores (áudio, arrasto 3×3 e bússola) preservam botões DOM e leitura em texto.',
  },
  {
    id: 'toggle',
    title: 'ToggleLock',
    artifact: `Combinações binárias (${presetSummaryLabel('toggle')})`,
    family: 'Puzzle · Toggle',
    description: 'Validação por conjunto independente de ordem para interruptores direcionais e matrizes binárias 4×4.',
    instruction: 'Ligue apenas as chaves indicadas em qualquer ordem.',
    solution: 'Consulte a combinação de cada preset no painel de solução.',
    hints: [
      'A ordem em que você liga ou desliga nunca altera o resultado.',
      'No Quadro direcional a validação é automática; na Matriz 4×4 pressione Validar.',
      'Resolva os 2 presets ativos para concluir esta família.',
    ],
    accessibility: 'Botões com aria-pressed anunciando estado ligado/desligado e suporte a Espaço/Enter.',
  },
  {
    id: 'dial',
    title: 'DialLock',
    artifact: `Eixos e rotores (${presetSummaryLabel('dial')})`,
    family: 'Puzzle · Dial',
    description: 'Motor paramétrico para dial cíclico (9↔0), sintonizador linear com trava nos extremos e cipher de múltiplos rotores.',
    instruction: 'Ajuste o(s) eixo(s) até o alvo definido no preset selecionado.',
    solution: 'Dial: 07 · Sintonizador: 73 · Cipher: 7-3-1.',
    hints: [
      'No Seletor de cofre o anel gira de 9 para 0 e de 0 para 9.',
      'No Sintonizador a escala trava em 00 e 99 (sem wrap).',
      'Resolva os 3 presets ativos para concluir.',
    ],
    accessibility: 'Botões grandes (48 px), range slider sincronizado e setas do teclado.',
  },
  {
    id: 'target',
    title: 'TargetLock',
    artifact: `Coordenadas e GPS (${presetSummaryLabel('target')})`,
    family: 'Puzzle · Target',
    description: 'Validação espacial Haversine em metros para mapa virtual interativo e receptor GPS (em standby para análise).',
    instruction: 'Marque o ponto no mapa ou use a simulação explícita e pressione Validar.',
    solution: 'Centro do mapa (-19.9245, -43.9352) dentro de 180 m.',
    hints: [
      'Toque no mapa ou pressione Enter/Espaço nele para marcar o centro.',
      'A resposta informa a distância real em metros até o alvo.',
      'O preset de GPS real fica em Standby por depender de HTTPS e deslocamento físico.',
    ],
    accessibility: 'Ativação por teclado marca o centro do mapa; simulação explícita disponível no Lab.',
  },
  {
    id: 'primitives',
    title: 'Primitivas de Aventura',
    artifact: 'Sessão, Inventário, Diálogo e Pista',
    family: 'Engine · Primitivas',
    description: 'Componentes narrativos e de estado global da Engine separados das mecânicas puras de puzzle.',
    instruction: 'Colete os 3 artefatos no inventário, conclua o diálogo e revele a pista do arquivo.',
    solution: 'Inventário (3/3) + Diálogo concluído + Pista revelada.',
    hints: [
      'Clique em cada item da bandeja de inventário para registrá-lo na sessão.',
      'Avance o diálogo até Concluir.',
      'Pressione Revelar pista no arquivo magnético.',
    ],
    accessibility: 'Listas semânticas, regiões aria-live e diagnóstico integrado ao AdventureSession.',
  },
] as const;

export type LabRouteProps = {
  entry: LabEntry;
  theme: AreTheme;
  reducedMotion: boolean;
  resetVersion: number;
  session: AdventureSession;
  snapshot: AdventureSessionSnapshot;
  onReset?: () => void;
};

export function parseLabRoute(pathname: string): LabRouteId {
  const marker = '/lab/';
  const markerIndex = pathname.indexOf(marker);
  if (markerIndex === -1) return 'overview';
  const remainder = pathname.slice(markerIndex + marker.length).split('/').filter(Boolean)[0];
  return LAB_ENTRIES.some((entry) => entry.id === remainder) ? (remainder as LabMechanismId) : 'overview';
}

export function labRouteHref(id: LabRouteId, pathname: string): string {
  const marker = '/lab/';
  const markerIndex = pathname.indexOf(marker);
  const base = markerIndex === -1 ? '/lab/' : pathname.slice(0, markerIndex + marker.length);
  return id === 'overview' ? base : `${base}${id}/`;
}
