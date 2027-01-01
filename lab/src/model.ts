import type {
  AdventureSession,
  AdventureSessionSnapshot,
} from '@are/engine/session/adventureSession';
import type { AreTheme } from '@are/engine/theme';

export const LAB_REQUIRED_MECHANISMS = [
  'keypad',
  'dial',
  'inventory',
  'dialogue',
  'sequence',
  'switches',
  'reveal',
  'tuner',
  'levers',
  'cipher',
  'locks',
] as const;

export type LabMechanismId = typeof LAB_REQUIRED_MECHANISMS[number] | 'feedback';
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

export const LAB_ENTRIES: readonly LabEntry[] = [
  {
    id: 'keypad',
    title: 'Keypad',
    artifact: 'Calculadora mecânica',
    family: 'Interface',
    description: 'A fita de uma calculadora registra o código descoberto no ambiente.',
    instruction: 'Digite quatro números e confirme em OK.',
    solution: '1984',
    hints: ['Observe o ano marcado no arquivo.', 'Use os quatro algarismos no painel.', 'Digite 1984 e pressione OK.'],
    accessibility: 'Use Tab para percorrer as teclas ou digite o código e pressione Enter.',
  },
  {
    id: 'dial',
    title: 'Dial',
    artifact: 'Seletor de cofre',
    family: 'Espacial',
    description: 'Cofre de latão com dez posições e um puxador de encaixe.',
    instruction: 'Gire o puxador pela ponta vermelha ou toque em um número.',
    solution: '07',
    hints: ['Procure a etiqueta do rolo de filme.', 'Use o primeiro algarismo da banda indicada na etiqueta.', 'Aponte a marca vermelha para o 7.'],
    accessibility: 'Use Tab para alcançar o aro e as setas para girar. Cada encaixe produz um clique e, em aparelhos compatíveis, uma vibração.',
  },
  {
    id: 'inventory',
    title: 'Inventory',
    artifact: 'Bandeja de evidências',
    family: 'Observação',
    description: 'Objetos descobertos permanecem disponíveis para inspeção e uso posterior.',
    instruction: 'Selecione os três objetos para descobrir o que guardam.',
    solution: 'Chave de latão, rolo de filme e planta dobrada.',
    hints: ['Há três evidências na bandeja.', 'Toque em cada item uma vez.', 'Colete os três artefatos.'],
    accessibility: 'Lista semântica com botões, estado pressionado e descrições textuais.',
  },
  {
    id: 'dialogue',
    title: 'Dialogue',
    artifact: 'Canal da operadora',
    family: 'Social',
    description: 'Uma transmissão curta fornece orientação narrativa sem sair do mundo.',
    instruction: 'Avance pelas mensagens e encerre a transmissão.',
    solution: 'Duas falas e Concluir.',
    hints: ['Escute toda a transmissão.', 'Use Continuar até a última fala.', 'Pressione Concluir após a segunda fala.'],
    accessibility: 'Texto persistente, ordem de foco previsível e controles nativos.',
  },
  {
    id: 'sequence',
    title: 'Sequence',
    artifact: 'Estojo de sinetes',
    family: 'Lógica',
    description: 'Uma matriz registra uma ordem descoberta na planta da sala.',
    instruction: 'Selecione cada símbolo uma vez na ordem correta.',
    solution: '◼ → ◇ → △ → ✦',
    hints: ['A planta contém quatro marcas.', 'Leia as marcas no sentido indicado.', 'Escolha ◼, ◇, △ e ✦.'],
    accessibility: 'Botões rotulados informam símbolo, posição e seleção.',
  },
  {
    id: 'switches',
    title: 'Switch bank',
    artifact: 'Comutador de latão',
    family: 'Espacial',
    description: 'Quatro interruptores reproduzem a orientação encontrada no mapa.',
    instruction: 'Ajuste cada direção para ligado ou desligado.',
    solution: 'NORTE ligado, LESTE desligado, SUL ligado, OESTE desligado.',
    hints: ['Compare o mapa com o quadro.', 'Somente duas direções recebem energia.', 'Ligue NORTE e SUL.'],
    accessibility: 'Botões anunciam direção e estado; não dependem somente de cor.',
  },
  {
    id: 'reveal',
    title: 'Reveal',
    artifact: 'Carta lacrada',
    family: 'Observação',
    description: 'O lacre protege a mensagem da estação até que alguém abra a carta.',
    instruction: 'Toque no lacre para abrir a carta.',
    solution: 'Revelar a pista 07.',
    hints: ['Observe o envelope.', 'O lacre guarda a transcrição.', 'Pressione Revelar pista.'],
    accessibility: 'O conteúdo revelado é anunciado por uma região ao vivo.',
  },
  {
    id: 'feedback',
    title: 'Feedback',
    artifact: 'Diagnóstico da sala',
    family: 'Confirmação',
    description: 'O console resume o estado real da sessão e confirma a conclusão.',
    instruction: 'Resolva todos os mecanismos obrigatórios.',
    solution: 'Todos os resultados da sessão em solved.',
    hints: ['Consulte os estados na navegação.', 'Cada mecanismo obrigatório precisa confirmar sucesso.', 'Complete todas as rotas de teste.'],
    accessibility: 'Mensagens usam texto e aria-live, não apenas cor ou animação.',
  },
  {
    id: 'tuner',
    title: 'Signal tuner',
    artifact: 'Rádio de ondas curtas',
    family: 'Interface',
    description: 'Um receptor analógico encontra a frequência da transmissão perdida.',
    instruction: 'Deslize pela escala. Para o ajuste fino, toque ou arraste os botões do rádio.',
    solution: 'Banda 73',
    hints: ['A frequência aparece no relatório rasgado.', 'Ajuste a banda lentamente.', 'Sintonize 73.'],
    accessibility: 'Ajuste a frequência com as setas do teclado ou com os botões do rádio.',
  },
  {
    id: 'levers',
    title: 'Lever console',
    artifact: 'Distribuidor de energia',
    family: 'Espacial',
    description: 'Alavancas mecânicas roteiam energia pelas direções da estação.',
    instruction: 'Puxe cada alavanca ou toque na manopla para mudar a posição.',
    solution: 'N e S ligados; E e W desligados.',
    hints: ['O diagrama destaca dois eixos.', 'As direções opostas compartilham energia.', 'Ligue N e S.'],
    accessibility: 'Use Tab e a barra de espaço. Cada alavanca anuncia a posição atual.',
  },
  {
    id: 'cipher',
    title: 'Cipher rotor',
    artifact: 'Decodificador de cilindros',
    family: 'Linguagem',
    description: 'Três rotores numéricos abrem um arquivo cifrado da estação.',
    instruction: 'Arraste os cilindros ou toque no número que quer trazer para o centro.',
    solution: '731',
    hints: ['Três dígitos aparecem em evidências separadas.', 'Cada coluna é um rotor independente.', 'Ajuste para 7, 3 e 1.'],
    accessibility: 'Cada rotor anuncia o número e tem comandos para aumentar ou diminuir.',
  },
  {
    id: 'locks',
    title: '14 cadeados Three.js',
    artifact: 'Arquivo de mecanismos espaciais',
    family: 'Lógica / Interface',
    description: 'Os 14 tipos da seção “Experimente você mesmo” aparecem como objetos Three.js diegéticos em seções independentes, com mecânica, instrução e solução próprias.',
    instruction: 'Escolha um cadeado no índice. Consulte a solução de teste abaixo do objeto se precisar.',
    solution: 'Complete as 14 seções; cada uma documenta sua própria solução de teste.',
    hints: ['Use o índice para saltar até um cadeado.', 'Cada seção explica a interação específica.', 'Abra “Solução de teste” na seção do cadeado.'],
    accessibility: 'Toque na peça ou percorra suas partes com Tab. Use Enter ou espaço para acioná-las. Áudio e GPS têm alternativas visuais ou simuladas no Lab.',
  },
] as const;

export type LabRouteProps = {
  entry: LabEntry;
  theme: AreTheme;
  reducedMotion: boolean;
  resetVersion: number;
  session: AdventureSession;
  snapshot: AdventureSessionSnapshot;
};

export function parseLabRoute(pathname: string): LabRouteId {
  const marker = '/lab/';
  const markerIndex = pathname.indexOf(marker);
  if (markerIndex === -1) return 'overview';
  const remainder = pathname.slice(markerIndex + marker.length).split('/').filter(Boolean)[0];
  return LAB_ENTRIES.some((entry) => entry.id === remainder) ? remainder as LabMechanismId : 'overview';
}

export function labRouteHref(id: LabRouteId, pathname: string): string {
  const marker = '/lab/';
  const markerIndex = pathname.indexOf(marker);
  const base = markerIndex === -1 ? '/lab/' : pathname.slice(0, markerIndex + marker.length);
  return id === 'overview' ? base : base + id + '/';
}
