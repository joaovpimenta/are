import type { LockDefinition } from '@are/engine/mechanisms/locks';

export type LockPreset = {
  label: string;
  artifact: string;
  description: string;
  instruction: string;
  solutionLabel: string;
  definition: LockDefinition;
};

export const LOCK_PRESETS: readonly LockPreset[] = [
  {
    label: 'Numérico', artifact: 'Calculadora mecânica',
    description: 'Código clássico de quatro dígitos, operável pelo teclado na tela ou pelo teclado físico.',
    instruction: 'Tecle quatro números e pressione OK para conferir a fita.', solutionLabel: '1234',
    definition: { id: 'numeric', kind: 'numeric', solution: '1234' },
  },
  {
    label: 'Esquema', artifact: 'Mapa de alfinetes',
    description: 'O fio registra o caminho entre as paradas marcadas no mapa.',
    instruction: 'Arraste o fio entre os alfinetes ou toque em cada parada da rota.', solutionLabel: '1 → 5 → 9 → 7',
    definition: { id: 'pattern', kind: 'pattern', solution: ['1', '5', '9', '7'], columns: 3 },
  },
  {
    label: 'Direção', artifact: 'Baú do capitão',
    description: 'Sequência espacial de cima, direita, baixo e esquerda para mapas e instruções de movimento.',
    instruction: 'Puxe o fecho pelas ranhuras ou toque nas setas. Depois abra o baú.', solutionLabel: 'Cima · direita · baixo · esquerda',
    definition: { id: 'direction', kind: 'direction', solution: ['↑', '→', '↓', '←'], columns: 4 },
  },
  {
    label: 'Bússola', artifact: 'Rosa dos ventos',
    description: 'Rosa dos ventos guiada pela bússola física do aparelho, usando o norte magnético para reconhecer os oito rumos cardeais e diagonais.',
    instruction: 'Toque nos rumos ou gire o aparelho com a bússola ativa para registrar automaticamente cada direção.', solutionLabel: 'N → NE → E → SE',
    definition: { id: 'compass', kind: 'compass', solution: ['N', 'NE', 'E', 'SE'], columns: 4 },
  },
  {
    label: 'Cores', artifact: 'Estojo de tintas',
    description: 'Sequência visual entre dez cores, adequada a pistas em bandeiras, quadros e sinais luminosos.',
    instruction: 'Toque nos pigmentos para deixar as amostras no papel, na ordem da pista.', solutionLabel: 'Vermelho → Azul → Verde → Amarelo',
    definition: { id: 'colors', kind: 'colors', solution: ['Vermelho', 'Azul', 'Verde', 'Amarelo'], columns: 5 },
  },
  {
    label: 'Musical', artifact: 'Piano de salão',
    description: 'A partitura registra as notas mesmo sem áudio. Cada tecla dá um pulso curto em aparelhos compatíveis.',
    instruction: 'Toque quatro notas. Para recomeçar, toque na partitura.', solutionLabel: 'Dó4 → Mi4 → Sol4 → Dó4',
    definition: { id: 'musical', kind: 'musical', solution: ['Dó4', 'Mi4', 'Sol4', 'Dó4'], columns: 7 },
  },
  {
    label: 'Senha', artifact: 'Máquina de escrever',
    description: 'Resposta textual para nomes, lugares ou frases curtas; espaços e maiúsculas são normalizados.',
    instruction: 'Use as teclas ou escreva no papel. Acione a alavanca ↵ para conferir.', solutionLabel: 'atlas',
    definition: { id: 'password', kind: 'password', solution: 'atlas' },
  },
  {
    label: 'Login', artifact: 'Telégrafo',
    description: 'Identificador e senha são entradas independentes, apropriadas a cenários de infiltração.',
    instruction: 'Preencha o telegrama e pressione a chave de transmissão.', solutionLabel: 'Identificador professor · senha escape',
    definition: { id: 'login', kind: 'login', solution: 'professor:escape' },
  },
  {
    label: 'Interruptores', artifact: 'Janelas da pensão',
    description: 'Combinação de chaves ligadas e desligadas; a ordem de ativação não altera o resultado.',
    instruction: 'Toque nas janelas para acender a luz dos quartos indicados.', solutionLabel: '1, 4, 6, 11, 13 e 16 ligados',
    definition: { id: 'switches', kind: 'switches', solution: ['1', '4', '6', '11', '13', '16'], columns: 4 },
  },
  {
    label: 'Interruptores ordenados', artifact: 'Ronda noturna',
    description: 'Além do conjunto correto, registra a ordem em que cada interruptor foi acionado.',
    instruction: 'Acenda os quartos na ordem em que o vigia passou.', solutionLabel: '2 → 5 → 9 → 14',
    definition: { id: 'ordered-switches', kind: 'ordered-switches', solution: ['2', '5', '9', '14'], columns: 4 },
  },
  {
    label: 'Grade 4×4', artifact: 'Vitral',
    description: 'Grade de dezesseis células para reproduzir coordenadas, símbolos ou um trajeto curto.',
    instruction: 'Gire as peças do vitral para iluminar a diagonal principal.', solutionLabel: '1 → 6 → 11 → 16',
    definition: { id: 'grid-4x4', kind: 'grid-4x4', solution: ['1', '6', '11', '16'], columns: 4 },
  },
  {
    label: 'Grade 5×5', artifact: 'Cartão de ponto',
    description: 'Grade de vinte e cinco células para padrões mais detalhados e códigos de coordenadas.',
    instruction: 'Perfure o cartão na diagonal principal e confira o registro.', solutionLabel: '1 → 7 → 13 → 19 → 25',
    definition: { id: 'grid-5x5', kind: 'grid-5x5', solution: ['1', '7', '13', '19', '25'], columns: 5 },
  },
  {
    label: 'Geoloc. virtual', artifact: 'Mapa cartográfico',
    description: 'Um mapa virtual transforma um ponto escolhido em coordenadas e aplica uma tolerância espacial.',
    instruction: 'Toque no mapa ou ajuste a mira com as setas do teclado.', solutionLabel: '-19.9245, -43.9352 · tolerância 180 m',
    definition: {
      id: 'virtual-geolocation', kind: 'virtual-geolocation', solution: '-19.9245,-43.9352',
      location: { latitude: -19.9245, longitude: -43.9352, toleranceMeters: 180 }, allowLocationSimulation: true,
    },
  },
  {
    label: 'Geoloc. real', artifact: 'Sextante',
    description: 'Compara a localização física do dispositivo com um destino e sua tolerância configurável.',
    instruction: 'Toque em Medir posição para consultar o GPS ou simule a leitura no Lab.', solutionLabel: '-19.9323, -43.9376 · tolerância 150 m',
    definition: {
      id: 'real-geolocation', kind: 'real-geolocation', solution: '-19.9323,-43.9376',
      location: { latitude: -19.9323, longitude: -43.9376, toleranceMeters: 150 }, allowLocationSimulation: true,
    },
  },
] as const;
