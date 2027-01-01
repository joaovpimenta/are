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
export type LabRouteId = 'overview' | 'sala' | LabMechanismId;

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
    instruction: 'Digite quatro números e puxe a alavanca à direita.',
    solution: '1984',
    hints: ['Observe o ano marcado no arquivo.', 'Use os quatro algarismos no painel.', 'Digite 1984 e puxe a alavanca.'],
    accessibility: 'Use Tab para percorrer as teclas ou digite o código e pressione Enter.',
  },
  {
    id: 'dial',
    title: 'Dial',
    artifact: 'Seletor de cofre',
    family: 'Espacial',
    description: 'Cofre de latão com três tambores e dez posições.',
    instruction: 'Gire e solte em cada um dos três números ou toque nas marcas do disco.',
    solution: '7 → 3 → 1',
    hints: ['Procure a etiqueta do rolo de filme.', 'Comece pela banda de dois algarismos e termine com o primeiro número ímpar positivo.', 'Gire para 7, depois para 3 e por fim para 1.'],
    accessibility: 'Use as setas para girar e Enter ou espaço para registrar cada algarismo. Cada encaixe produz um clique e, em aparelhos compatíveis, uma vibração.',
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
    artifact: 'Carimbos do cartório',
    family: 'Lógica',
    description: 'Uma matriz registra uma ordem descoberta na planta da sala.',
    instruction: 'Arraste cada sinete até o papel ou toque no cabo. Siga a ordem da planta.',
    solution: '◼ → ◇ → △ → ✦',
    hints: ['A planta contém quatro marcas.', 'Leia as marcas no sentido indicado.', 'Escolha ◼, ◇, △ e ✦.'],
    accessibility: 'Botões rotulados informam símbolo, posição e seleção.',
  },
  {
    id: 'switches',
    title: 'Fios cruzados',
    artifact: 'Central telefônica',
    family: 'Espacial',
    description: 'Os cabos enroscados travaram o carretel do registro. Separe as linhas para soltar a fita da operadora.',
    instruction: 'Toque nos cruzamentos e procure um fio que passe sempre por cima. Leve uma ponta dele a uma tomada livre.',
    solution: 'A partir do início, mova 10 para 6, 3 para 7, 1 para 3 e 5 para 10. Há outras soluções.',
    hints: ['Cada par de plugues tem o mesmo número de pontos. O fio de cima faz um arco e deixa o de baixo na sombra.', 'O aro claro mostra onde o plugue cabe. Um fio esticado fecha o caminho até a outra tomada.', 'O fio marfim está por cima. Leve o plugue 10 até a tomada 6.'],
    accessibility: 'Toque na ponta e depois em uma tomada acessível. As setas e a barra de espaço fazem o mesmo. Os cruzamentos também recebem foco. A placa indica qual fio bloqueia a passagem. Esc cancela a escolha.',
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
    description: 'O boletim da estação resume os testes e indica o próximo objeto a examinar.',
    instruction: 'Toque no carimbo para conferir o progresso da estação.',
    solution: 'Complete os mecanismos da sala e abra os 13 cadeados.',
    hints: ['Consulte os estados na navegação.', 'Cada mecanismo obrigatório precisa confirmar sucesso.', 'Complete todas as rotas de teste.'],
    accessibility: 'Mensagens usam texto e aria-live, não apenas cor ou animação.',
  },
  {
    id: 'tuner',
    title: 'Signal tuner',
    artifact: 'Rádio de ondas curtas',
    family: 'Interface',
    description: 'Um receptor analógico encontra a frequência da transmissão perdida.',
    instruction: 'Gire o botão à direita. Solte na banda indicada e aguarde um segundo.',
    solution: 'Banda 73',
    hints: ['A frequência aparece no relatório rasgado.', 'Ajuste a banda lentamente.', 'Solte na banda 73 e espere o sinal se firmar.'],
    accessibility: 'Use as setas no sintonizador ou toque na graduação do botão. A estação também responde uma divisão acima ou abaixo.',
  },
  {
    id: 'levers',
    title: 'Lever console',
    artifact: 'Distribuidor de energia',
    family: 'Espacial',
    description: 'Alavancas mecânicas roteiam energia pelas direções da estação.',
    instruction: 'Levante o punho para fechar o contato de cobre. Toque nele para inverter a posição.',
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
    hints: ['A operadora deixou a combinação na fita da central telefônica.', 'Cada coluna é um rotor independente.', 'Ajuste para 7, 3 e 1.'],
    accessibility: 'Cada rotor anuncia o número e tem comandos para aumentar ou diminuir.',
  },
  {
    id: 'locks',
    title: '13 cadeados Three.js',
    artifact: 'Arquivo de mecanismos espaciais',
    family: 'Lógica / Interface',
    description: 'Cada um dos 13 cadeados tem um objeto, instruções e uma solução de teste.',
    instruction: 'Escolha um cadeado no índice. Consulte a solução de teste abaixo do objeto se precisar.',
    solution: 'Abra os 13 cadeados. A solução de teste fica na seção de cada objeto.',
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
  onReset?: () => void;
  onExamine?: (id: LabMechanismId) => void;
};

export function parseLabRoute(pathname: string): LabRouteId {
  const marker = '/lab/';
  const markerIndex = pathname.indexOf(marker);
  if (markerIndex === -1) return 'overview';
  const remainder = pathname.slice(markerIndex + marker.length).split('/').filter(Boolean)[0];
  if (remainder === 'sala') return 'sala';
  return LAB_ENTRIES.some((entry) => entry.id === remainder) ? remainder as LabMechanismId : 'overview';
}

export function labRouteHref(id: LabRouteId, pathname: string): string {
  const marker = '/lab/';
  const markerIndex = pathname.indexOf(marker);
  const base = markerIndex === -1 ? '/lab/' : pathname.slice(0, markerIndex + marker.length);
  return id === 'overview' ? base : base + id + '/';
}
