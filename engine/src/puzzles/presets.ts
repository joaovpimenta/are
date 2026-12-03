import { COMPASS_DIRECTIONS } from '../input/deviceCompass';
import type { CodeLockConfig } from './code';
import type { PuzzleFamily } from './contract';
import type { DialLockConfig } from './dial';
import type { SequenceLockConfig } from './sequence';
import type { TargetLockConfig } from './target';
import type { ToggleLockConfig } from './toggle';

export type PuzzleAdapterKind =
  | 'pattern-trace'
  | 'note-audio'
  | 'compass-sensor'
  | 'virtual-map'
  | 'device-gps';

export type PresetAvailability = 'active' | 'standby';

type PresetMetadata = {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly artifact: string;
  readonly description: string;
  readonly instruction: string;
  readonly solutionLabel: string;
  readonly hints: readonly [string, string, string];
  readonly accessibility: string;
  readonly adapter?: PuzzleAdapterKind;
  readonly availability: PresetAvailability;
  readonly standbyReason?: string;
};

export type CodePuzzlePreset = PresetMetadata & {
  readonly family: 'code';
  readonly config: CodeLockConfig;
};

export type SequencePuzzlePreset = PresetMetadata & {
  readonly family: 'sequence';
  readonly config: SequenceLockConfig;
};

export type TogglePuzzlePreset = PresetMetadata & {
  readonly family: 'toggle';
  readonly config: ToggleLockConfig;
};

export type DialPuzzlePreset = PresetMetadata & {
  readonly family: 'dial';
  readonly config: DialLockConfig;
};

export type TargetPuzzlePreset = PresetMetadata & {
  readonly family: 'target';
  readonly config: TargetLockConfig;
};

export type PuzzlePreset =
  | CodePuzzlePreset
  | SequencePuzzlePreset
  | TogglePuzzlePreset
  | DialPuzzlePreset
  | TargetPuzzlePreset;

export const PUZZLE_PRESETS: readonly PuzzlePreset[] = [
  {
    id: 'code-keypad',
    family: 'code',
    icon: '🔐',
    title: 'Keypad',
    artifact: 'Painel de acesso',
    description: 'Terminal numérico blindado para validar códigos de quatro dígitos.',
    instruction: 'Digite quatro algarismos e pressione OK.',
    solutionLabel: '1984',
    hints: [
      'Observe o ano marcado no arquivo.',
      'Use o teclado na tela ou o teclado numérico físico.',
      'Digite 1984 e confirme em OK.',
    ],
    accessibility: 'Botões DOM de 44 px+, campo numérico nativo e atalhos de teclado (0–9, Backspace, Enter).',
    availability: 'active',
    config: {
      id: 'code-keypad',
      validationMode: 'manual-submit',
      fields: [
        { id: 'pin', label: 'Código do painel', solution: '1984', charset: 'digits', maxLength: 4 },
      ],
    },
  },
  {
    id: 'code-numeric',
    family: 'code',
    icon: '🔢',
    title: 'Cofre numérico',
    artifact: 'Teclado de cofre',
    description: 'Combinação clássica de quatro dígitos com validação explícita.',
    instruction: 'Informe os quatro dígitos do cofre e confirme.',
    solutionLabel: '1234',
    hints: [
      'A sequência começa no primeiro dígito.',
      'São quatro algarismos consecutivos.',
      'Digite 1234 e valide.',
    ],
    accessibility: 'Teclado virtual e físico compartilham o mesmo campo validado.',
    availability: 'standby',
    standbyReason: 'Regra idêntica ao preset Keypad (4 dígitos numéricos); mantido em standby por redundância.',
    config: {
      id: 'code-numeric',
      validationMode: 'manual-submit',
      fields: [
        { id: 'code', label: 'Código numérico', solution: '1234', charset: 'digits', maxLength: 4 },
      ],
    },
  },
  {
    id: 'code-password',
    family: 'code',
    icon: '🔑',
    title: 'Senha textual',
    artifact: 'Campo de palavra-chave',
    description: 'Resposta textual para nomes, lugares ou frases curtas com normalização de maiúsculas e espaços.',
    instruction: 'Digite a palavra-chave descoberta e valide.',
    solutionLabel: 'atlas',
    hints: [
      'É o nome de um livro de mapas.',
      'Maiúsculas e espaços nas pontas são normalizados.',
      'Digite atlas e pressione Validar.',
    ],
    accessibility: 'Input semântico com rótulo explícito, envio por Enter e anúncio de status.',
    availability: 'active',
    config: {
      id: 'code-password',
      normalize: 'trim-lower',
      validationMode: 'manual-submit',
      fields: [
        { id: 'keyword', label: 'Palavra-chave', solution: 'atlas', charset: 'text' },
      ],
    },
  },
  {
    id: 'code-login',
    family: 'code',
    icon: '👤',
    title: 'Terminal de login',
    artifact: 'Terminal de credenciais',
    description: 'Identificador e senha em campos independentes, ideal para cenários de infiltração.',
    instruction: 'Preencha usuário e senha e confirme o acesso.',
    solutionLabel: 'Identificador professor · senha escape',
    hints: [
      'O terminal exige duas credenciais distintas.',
      'O identificador identifica o docente; a senha define o objetivo.',
      'Use professor e escape.',
    ],
    accessibility: 'Dois campos rotulados com autocomplete semântico e navegação por Tab.',
    availability: 'active',
    config: {
      id: 'code-login',
      normalize: 'trim-lower',
      validationMode: 'manual-submit',
      fields: [
        { id: 'username', label: 'Identificador', solution: 'professor', charset: 'text' },
        { id: 'password', label: 'Senha', solution: 'escape', charset: 'text', masked: true },
      ],
    },
  },
  {
    id: 'sequence-symbols',
    family: 'sequence',
    icon: '◈',
    title: 'Sequência de símbolos',
    artifact: 'Matriz de símbolos',
    description: 'Registra uma ordem única de símbolos observados na planta da sala.',
    instruction: 'Selecione cada símbolo uma única vez na ordem correta.',
    solutionLabel: '◼ → ◇ → △ → ✦',
    hints: [
      'A planta destaca quatro marcas sem repetição.',
      'Leia na ordem: quadrado, losango, triângulo, estrela.',
      'Clique em ◼, ◇, △ e ✦.',
    ],
    accessibility: 'Botões rotulados informam símbolo, posição e seleção atual em texto vivo.',
    availability: 'active',
    config: {
      id: 'sequence-symbols',
      allowRepeats: false,
      validationMode: 'auto-at-length',
      layout: 'grid',
      columns: 3,
      items: [
        { id: '△', label: 'Triângulo', symbol: '△' },
        { id: '◼', label: 'Quadrado', symbol: '◼' },
        { id: '○', label: 'Círculo', symbol: '○' },
        { id: '✦', label: 'Estrela', symbol: '✦' },
        { id: '◇', label: 'Losango', symbol: '◇' },
        { id: '⬡', label: 'Hexágono', symbol: '⬡' },
      ],
      solution: ['◼', '◇', '△', '✦'],
    },
  },
  {
    id: 'sequence-direction',
    family: 'sequence',
    icon: '🕹️',
    title: 'Direção',
    artifact: 'Pad de quatro direções',
    description: 'Sequência espacial de setas para rotas e instruções de movimento.',
    instruction: 'Reproduza a rota indicada e pressione Validar.',
    solutionLabel: '↑ → ↓ ←',
    hints: [
      'Comece apontando para cima e gire no sentido horário.',
      'São quatro passos cobrindo cada eixo uma vez.',
      'Pressione ↑, →, ↓, ← e valide.',
    ],
    accessibility: 'Pad direcional acessível por clique, toque e foco de teclado.',
    availability: 'active',
    config: {
      id: 'sequence-direction',
      allowRepeats: true,
      validationMode: 'manual-submit',
      layout: 'grid',
      columns: 4,
      items: [
        { id: '↑', label: 'Cima', symbol: '↑' },
        { id: '→', label: 'Direita', symbol: '→' },
        { id: '↓', label: 'Baixo', symbol: '↓' },
        { id: '←', label: 'Esquerda', symbol: '←' },
      ],
      solution: ['↑', '→', '↓', '←'],
    },
  },
  {
    id: 'sequence-colors',
    family: 'sequence',
    icon: '🎨',
    title: 'Cores',
    artifact: 'Painel cromático',
    description: 'Sequência cromática entre dez cores com rótulos textuais para não depender apenas de cor.',
    instruction: 'Selecione as quatro cores na ordem correta e valide.',
    solutionLabel: 'Vermelho → Azul → Verde → Amarelo',
    hints: [
      'Todas as cores possuem rótulo textual explícito.',
      'Começa nas cores primárias e segue para verde e amarelo.',
      'Vermelho, Azul, Verde, Amarelo.',
    ],
    accessibility: 'Cada botão expõe nome textual da cor e a fila selecionada aparece por extenso.',
    availability: 'active',
    config: {
      id: 'sequence-colors',
      allowRepeats: true,
      validationMode: 'manual-submit',
      layout: 'grid',
      columns: 5,
      items: [
        { id: 'Vermelho', label: 'Vermelho', color: '#c63c4a' },
        { id: 'Azul', label: 'Azul', color: '#285ea8' },
        { id: 'Verde', label: 'Verde', color: '#267454' },
        { id: 'Amarelo', label: 'Amarelo', color: '#b88614' },
        { id: 'Roxo', label: 'Roxo', color: '#7447a5' },
        { id: 'Laranja', label: 'Laranja', color: '#c05d22' },
        { id: 'Rosa', label: 'Rosa', color: '#a84878' },
        { id: 'Ciano', label: 'Ciano', color: '#147889' },
        { id: 'Branco', label: 'Branco', color: '#dadfe6' },
        { id: 'Preto', label: 'Preto', color: '#111318' },
      ],
      solution: ['Vermelho', 'Azul', 'Verde', 'Amarelo'],
    },
  },
  {
    id: 'sequence-musical',
    family: 'sequence',
    icon: '🎹',
    title: 'Musical',
    artifact: 'Piano de uma oitava',
    description: 'Teclas com áudio Web Audio opcional e rótulos visuais reproduzem uma melodia sem exigir som.',
    instruction: 'Toque as quatro notas da melodia e valide.',
    solutionLabel: 'Dó4 → Mi4 → Sol4 → Dó4',
    hints: [
      'A melodia forma um arpejo maior que retorna à tônica.',
      'Permite repetir a primeira nota no final.',
      'Toque Dó4, Mi4, Sol4, Dó4 e valide.',
    ],
    accessibility: 'Rótulos de nota visíveis e anúncio em texto; áudio funciona apenas como reforço opcional.',
    adapter: 'note-audio',
    availability: 'active',
    config: {
      id: 'sequence-musical',
      allowRepeats: true,
      validationMode: 'manual-submit',
      layout: 'piano',
      columns: 7,
      items: [
        { id: 'Dó4', label: 'Dó4', note: 'Dó4' },
        { id: 'Ré4', label: 'Ré4', note: 'Ré4' },
        { id: 'Mi4', label: 'Mi4', note: 'Mi4' },
        { id: 'Fá4', label: 'Fá4', note: 'Fá4' },
        { id: 'Sol4', label: 'Sol4', note: 'Sol4' },
        { id: 'Lá4', label: 'Lá4', note: 'Lá4' },
        { id: 'Si4', label: 'Si4', note: 'Si4' },
      ],
      solution: ['Dó4', 'Mi4', 'Sol4', 'Dó4'],
    },
  },
  {
    id: 'sequence-pattern',
    family: 'sequence',
    icon: '✋',
    title: 'Esquema 3×3',
    artifact: 'Grade gestual 3×3',
    description: 'Padrão inspirado em desbloqueio gestual, operável por arrasto contínuo ou toque individual.',
    instruction: 'Trace ou selecione os pontos 1, 5, 9 e 7, nessa ordem, e valide.',
    solutionLabel: '1 → 5 → 9 → 7',
    hints: [
      'Desça pela diagonal principal antes de cruzar a base.',
      'Cada ponto da grade só pode entrar uma vez.',
      'Selecione 1, 5, 9 e 7 e pressione Validar.',
    ],
    accessibility: 'Arrasto com pointer capture no grid e botões individuais clicáveis/focáveis por teclado.',
    adapter: 'pattern-trace',
    availability: 'active',
    config: {
      id: 'sequence-pattern',
      allowRepeats: false,
      validationMode: 'manual-submit',
      layout: 'grid',
      columns: 3,
      items: Array.from({ length: 9 }, (_, index) => ({
        id: String(index + 1),
        label: String(index + 1),
      })),
      solution: ['1', '5', '9', '7'],
    },
  },
  {
    id: 'sequence-ordered-switches',
    family: 'sequence',
    icon: '🎛️',
    title: 'Interruptores ordenados',
    artifact: 'Matriz sequencial 4×4',
    description: 'Matriz de dezesseis chaves que exige a ordem exata de acionamento sem repetições.',
    instruction: 'Ative os quatro interruptores na ordem exata e valide.',
    solutionLabel: '2 → 5 → 9 → 14',
    hints: [
      'A sequência percorre quatro linhas da matriz.',
      'Use Desfazer caso pressione um interruptor fora da ordem.',
      'Selecione 2, 5, 9 e 14 e valide.',
    ],
    accessibility: 'Botões em grade 4×4 com ordem registrada na barra de sequência.',
    availability: 'active',
    config: {
      id: 'sequence-ordered-switches',
      allowRepeats: false,
      validationMode: 'manual-submit',
      layout: 'grid',
      columns: 4,
      items: Array.from({ length: 16 }, (_, index) => ({
        id: String(index + 1),
        label: String(index + 1),
      })),
      solution: ['2', '5', '9', '14'],
    },
  },
  {
    id: 'sequence-compass',
    family: 'sequence',
    icon: '🧭',
    title: 'Bússola magnética',
    artifact: 'Rosa dos ventos',
    description: 'Rosa dos ventos guiada pelo sensor magnético (deviceorientation) ou pela seleção equivalente dos 8 rumos.',
    instruction: 'Gire o dispositivo até cada rumo, use a simulação de alinhamento ou toque nos rumos da sequência.',
    solutionLabel: 'N → NE → E → SE',
    hints: [
      'O trajeto gira do Norte em passos de 45° no sentido horário.',
      'Ao alinhar o sensor dentro de ±15°, o rumo registra automaticamente.',
      'Registre N, NE, E e SE.',
    ],
    accessibility: 'Eventos reais de deviceorientation, simulação explícita do próximo rumo e botões diretos na rosa dos ventos.',
    adapter: 'compass-sensor',
    availability: 'standby',
    standbyReason: 'Depende de magnetômetro físico, contexto HTTPS, permissão iOS e sofre interferência indoor.',
    config: {
      id: 'sequence-compass',
      allowRepeats: true,
      validationMode: 'manual-submit',
      layout: 'compass',
      columns: 4,
      items: COMPASS_DIRECTIONS.map((direction) => ({
        id: direction,
        label: direction,
      })),
      solution: ['N', 'NE', 'E', 'SE'],
    },
  },
  {
    id: 'toggle-switches',
    family: 'toggle',
    icon: '⚡',
    title: 'Quadro direcional',
    artifact: 'Banco de interruptores',
    description: 'Quatro chaves binárias para roteamento direcional sem dependência de ordem de ativação.',
    instruction: 'Ligue apenas as duas direções do eixo Norte–Sul.',
    solutionLabel: 'NORTE e SUL ligados; LESTE e OESTE desligados',
    hints: [
      'Apenas o eixo vertical recebe energia.',
      'A ordem dos cliques não altera o resultado.',
      'Deixe NORTE e SUL ligados.',
    ],
    accessibility: 'Botões com aria-pressed anunciando direção e estado ligado/desligado.',
    availability: 'active',
    config: {
      id: 'toggle-switches',
      validationMode: 'auto-on-match',
      columns: 4,
      items: [
        { id: 'NORTE', label: 'NORTE' },
        { id: 'LESTE', label: 'LESTE' },
        { id: 'SUL', label: 'SUL' },
        { id: 'OESTE', label: 'OESTE' },
      ],
      solution: ['NORTE', 'SUL'],
    },
  },
  {
    id: 'toggle-levers',
    family: 'toggle',
    icon: '🎚️',
    title: 'Distribuidor de energia',
    artifact: 'Console de alavancas',
    description: 'Quatro alavancas independentes compartilhando a mesma regra de combinação binária.',
    instruction: 'Ative as alavancas N e S mantendo E e W desligadas.',
    solutionLabel: 'N e S ligados',
    hints: [
      'O diagrama destaca dois polos opostos.',
      'Se ligar E ou W por engano, basta desligar.',
      'Deixe apenas N e S ligados.',
    ],
    accessibility: 'Botões com estado pressionado e tecla Espaço/Enter no foco.',
    availability: 'standby',
    standbyReason: 'Regra idêntica a Quadro direcional (4 chaves booleanas N/S); diferença apenas visual (Fase 3).',
    config: {
      id: 'toggle-levers',
      validationMode: 'auto-on-match',
      columns: 4,
      items: [
        { id: 'N', label: 'Alavanca N' },
        { id: 'E', label: 'Alavanca E' },
        { id: 'S', label: 'Alavanca S' },
        { id: 'W', label: 'Alavanca W' },
      ],
      solution: ['N', 'S'],
    },
  },
  {
    id: 'toggle-matrix',
    family: 'toggle',
    icon: '🔲',
    title: 'Matriz de interruptores',
    artifact: 'Matriz binária 4×4',
    description: 'Combinação de chaves ligadas e desligadas em grade 4×4; a ordem de ativação não importa.',
    instruction: 'Ligue os interruptores indicados em qualquer ordem e pressione Validar.',
    solutionLabel: '1, 4, 6, 11, 13 e 16 ligados',
    hints: [
      'Formam os quatro cantos e o centro da matriz.',
      'Você pode ligar e desligar livremente antes de validar.',
      'Ligue 1, 4, 6, 11, 13 e 16.',
    ],
    accessibility: 'Validação por conjunto garante que qualquer ordem de marcação funcione.',
    availability: 'active',
    config: {
      id: 'toggle-matrix',
      validationMode: 'manual-submit',
      columns: 4,
      items: Array.from({ length: 16 }, (_, index) => ({
        id: String(index + 1),
        label: `Interruptor ${index + 1}`,
      })),
      solution: ['1', '4', '6', '11', '13', '16'],
    },
  },
  {
    id: 'dial-safe',
    family: 'dial',
    icon: '⭕',
    title: 'Seletor de cofre',
    artifact: 'Dial rotativo',
    description: 'Dial físico contínuo em anel (0 a 9) que cruza a costura 9↔0 nos dois sentidos.',
    instruction: 'Ajuste o dial até o valor 07 usando os botões ou setas do teclado.',
    solutionLabel: '07',
    hints: [
      'A faixa é cíclica de 00 a 09.',
      'Use + / − ou as setas direcionais.',
      'Posicione o dial em 07.',
    ],
    accessibility: 'Botões grandes, leitura em output ao vivo e suporte a setas do teclado.',
    availability: 'active',
    config: {
      id: 'dial-safe',
      validationMode: 'auto-on-match',
      axes: [
        { id: 'dial', label: 'Dial', min: 0, max: 9, step: 1, initial: 2, target: 7, wrap: true },
      ],
    },
  },
  {
    id: 'dial-tuner',
    family: 'dial',
    icon: '📻',
    title: 'Sintonizador de sinal',
    artifact: 'Rádio de ondas curtas',
    description: 'Eixo linear delimitado (00 a 99) onde botões e controle deslizante respeitam os mesmos limites.',
    instruction: 'Ajuste a frequência até a banda 73 via slider, botões ou setas.',
    solutionLabel: 'Banda 73',
    hints: [
      'Diferente do dial cíclico, a escala trava em 00 e 99.',
      'A portadora limpa aparece acima de 70.',
      'Sintonize exatamente em 73.',
    ],
    accessibility: 'Range input sincronizado com botões de passo e leitura numérica em output.',
    availability: 'active',
    config: {
      id: 'dial-tuner',
      validationMode: 'auto-on-match',
      axes: [
        { id: 'frequency', label: 'Frequência', min: 0, max: 99, step: 1, initial: 41, target: 73, wrap: false },
      ],
    },
  },
  {
    id: 'dial-cipher',
    family: 'dial',
    icon: '⚙️',
    title: 'Decodificador de cilindros',
    artifact: 'Cipher de 3 rotores',
    description: 'Três eixos independentes (0–9) unificados na mesma mecânica do dial.',
    instruction: 'Ajuste cada rotor com + / − até formar 731.',
    solutionLabel: '7 · 3 · 1',
    hints: [
      'Cada coluna opera de forma independente em anel 0–9.',
      'Comece levando o primeiro rotor para 7.',
      'Ajuste os rotores para 7, 3 e 1.',
    ],
    accessibility: 'Rótulos individuais por rotor e botões de aumento/redução de 44 px+.',
    availability: 'active',
    config: {
      id: 'dial-cipher',
      validationMode: 'auto-on-match',
      axes: [
        { id: 'rotor-1', label: 'Rotor 1', min: 0, max: 9, step: 1, initial: 0, target: 7, wrap: true },
        { id: 'rotor-2', label: 'Rotor 2', min: 0, max: 9, step: 1, initial: 0, target: 3, wrap: true },
        { id: 'rotor-3', label: 'Rotor 3', min: 0, max: 9, step: 1, initial: 0, target: 1, wrap: true },
      ],
    },
  },
  {
    id: 'target-virtual-map',
    family: 'target',
    icon: '🗺️',
    title: 'Geolocalização virtual',
    artifact: 'Mapa cartográfico',
    description: 'Seleciona um ponto sobre um mapa virtual e valida pela distância geodésica dentro da tolerância.',
    instruction: 'Marque o centro do mapa (ou ative o alvo de teste) e pressione Validar.',
    solutionLabel: '-19.9245, -43.9352 · tolerância 180 m',
    hints: [
      'O alvo está alinhado ao retículo central do mapa.',
      'Acionar o mapa pelo teclado seleciona automaticamente o centro.',
      'Selecione o centro ou o alvo de teste e valide.',
    ],
    accessibility: 'Ativação por teclado no mapa seleciona o centro; botão explícito de alvo de teste.',
    adapter: 'virtual-map',
    availability: 'active',
    config: {
      id: 'target-virtual-map',
      space: 'geo-haversine',
      inputMode: 'virtual-map',
      target: { latitude: -19.9245, longitude: -43.9352 },
      tolerance: 180,
      mapSpanDegrees: 0.04,
      allowSimulation: true,
    },
  },
  {
    id: 'target-real-gps',
    family: 'target',
    icon: '📍',
    title: 'Geolocalização real (GPS)',
    artifact: 'Receptor GPS',
    description: 'Lê a localização real do dispositivo via Geolocation API ou usa simulação controlada no Lab.',
    instruction: 'Autorize o GPS do navegador ou acione a simulação de posição e valide.',
    solutionLabel: '-19.9323, -43.9376 · tolerância 150 m',
    hints: [
      'Em ambiente desktop, use a simulação explícita do Lab.',
      'A regra Haversine é idêntica à do mapa virtual.',
      'Simule a posição de teste e pressione Validar.',
    ],
    accessibility: 'Receptor GPS com fallback explícito e mensagem clara caso o navegador negue permissão.',
    adapter: 'device-gps',
    availability: 'standby',
    standbyReason: 'Depende de HTTPS, permissão de localização, precisão GPS indoor e deslocamento físico real do jogador.',
    config: {
      id: 'target-real-gps',
      space: 'geo-haversine',
      inputMode: 'device-gps',
      target: { latitude: -19.9323, longitude: -43.9376 },
      tolerance: 150,
      allowSimulation: true,
    },
  },
] as const;

export function getPresetsByFamily(family: PuzzleFamily): readonly PuzzlePreset[] {
  return PUZZLE_PRESETS.filter((preset) => preset.family === family);
}

export function getActivePresetsByFamily(family: PuzzleFamily): readonly PuzzlePreset[] {
  return PUZZLE_PRESETS.filter((preset) => preset.family === family && preset.availability === 'active');
}

export function getPuzzlePresetById(id: string): PuzzlePreset | undefined {
  return PUZZLE_PRESETS.find((preset) => preset.id === id);
}
