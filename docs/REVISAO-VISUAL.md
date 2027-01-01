# Livro de campo do ARE

A comparação parte do ARE em `4baa886` e do Sofia Holmes em `24b527f`. A referência visual foi o livro fechado, o convite aberto e as cenas de leitura e encaixe de “Os Dançarinos de Papel”. A primeira tarefa de quem joga é reconhecer o objeto que pode tocar. A segunda é entender o que mudou depois do toque. No Lab, também é preciso conseguir testar uma peça de forma isolada.

O ARE mantém o catálogo gerado pelos manifestos, os nomes dos mecanismos no Lab, as regras, as soluções e o texto da aventura. O relevo da torre de rádio, a rosa dos ventos, os desenhos das evidências e os ícones foram feitos para a estação. As ilustrações, personagens e cenas do Sofia Holmes aparecem somente nas imagens de referência da revisão local. As duas fontes livres acompanham as respectivas licenças OFL em `engine/public/folio`.

## O que orientou a composição

| Exemplo observado no Sofia Holmes | Aplicação no ARE |
| --- | --- |
| Capa de couro e folha clara em `docs/livro.css`, `livro.js` e `convite.css` | Capa verde com gravação própria e filete duplo. Carta ao lado em tela larga, abaixo no celular. O título manuscrito marca a entrada na aventura. A folha já oferece a ação de jogar. |
| Bilhete com chamada curta em `bilhete.js` e texto de cena do livro | Alegreya para títulos, instruções e números. Alex Brush fica nos títulos de abertura. Rubrica vinho, texto escuro em creme e contraste claro sobre o fundo da estação. A leitura não exige rotação da tela. |
| Lupa, detalhe e retorno em `exame.css` e `examinar.js` | A seleção fica na bandeja. Uma gravura opcional abre em diálogo nativo com legenda, fechamento por botão ou Escape e retorno do foco. O Lab fornece as gravuras, o motor fornece a inspeção. |
| Índice, página atual e fala junto ao objeto em `livro.css`, `dicas.js` e `arquivo.js` do caso | Índice de mecanismos, numeração e legenda de cada etapa, instruções junto à peça, dicas graduais e solução separada. A telemetria fica na ficha e no histórico expansíveis. |
| Roda, gestos e iluminação em `disco.js`, `gestos.js`, `palco.js` e `papel.js` | Disco com graduação, molduras de latão, parafusos, cilindros, alavancas e lâmpadas. A câmera enquadra o objeto na largura disponível. O gesto opera a peça e a rolagem vertical continua disponível. O foco acompanha cada alvo no objeto. |

## Inventário de rotas e estados

O build entrega as mesmas rotas na raiz e sob o prefixo de publicação `/are/`. O catálogo atual tem uma aventura. O arquivo de cadeados é uma única página com catorze âncoras.

| Rota | Componentes, variações e estados a conferir |
| --- | --- |
| `/` | Catálogo por manifesto, ausência de aventuras, capa, emblema, carta, abertura e acesso ao Lab. |
| `/lab/` | LabHarness, Overview e MechanismIndex. Índice de uma ou duas colunas, página corrente, mecanismo pendente, ativo, com erro ou resolvido, progresso, evidências, histórico, reinício, tema verde ou âmbar e redução de movimento. |
| `/lab/keypad/` | Keypad3D com doze teclas e visor integrado. Visor vazio, dígitos repetidos, limpar, confirmar, erro temporário, solução e bloqueio. |
| `/lab/dial/` | SafeDial, Dial3D e DialFace. Aro numerado fixo, puxador com ponta vermelha e abertura pela dobradiça. Arrasto nos dois sentidos, passagem pelo zero, toque nos números, roda, foco, setas, cancelamento, solução e reinício. |
| `/lab/tuner/` | Tuner3D, escala deslizante, agulha, seletor e botões de ajuste fino. Busca, banda correta e bloqueio. |
| `/lab/levers/` | LeverConsole3D com quatro hastes acionáveis. Posição e estado de cada eixo, combinação parcial, circuito completo e reinício. |
| `/lab/cipher/` | CipherRotor3D e três saídas numeradas. Incremento e decremento independentes, combinação parcial, solução, bloqueio e retorno pelo índice. |
| `/lab/inventory/` | InventoryPanel, Evidence e Engraving. Bandeja vazia ou populada, chave, filme, planta, coleta, seleção, descrição, ampliação e retorno. |
| `/lab/dialogue/` | DialoguePanel. Interlocutor, contador, mensagem anterior, próxima, escolhas opcionais, conclusão e reinício. |
| `/lab/sequence/` | SequenceInput. Símbolos disponíveis e selecionados, ordem, repetição, erro, nova tentativa e solução. |
| `/lab/switches/` | SwitchGroup. Quatro chaves, confirmação textual de posição, combinação parcial e correta. |
| `/lab/reveal/` | RevealClue. Teaser, revelar, recolher e registrar a descoberta. HintLadder em todas as fichas com avanço de dicas, esgotamento e solução que pode ser ocultada. |
| `/lab/feedback/` | FeedbackPanel. Espera, falha, êxito e reinício da sessão. Carimbo, texto e anúncio para tecnologia assistiva. |
| `/lab/locks/` | LocksRoute, LockPanel e LockObject3D. Índice numerado, instrução, objeto, ajuda, solução, alternativas, progresso por seção, validação, erro, limpeza e conclusão conjunta. |
| `/echo-station/` | Transmissão, rádio, decodificador e SignalArchive. Etapa atual ou bloqueada, registro da Operadora Vale, consulta às pistas, retorno entre etapas liberadas, entradas restauradas, arquivo recuperado, cancelar ou confirmar reinício, jogar de novo e saída para galeria ou Lab. |

## Arquivo de cadeados

Cada sufixo abaixo completa `/lab/locks/#lock-`. As peças sem equivalente no livro usam os materiais e os sinais de interação do próprio ARE. O retorno ao índice fica após cada peça, fora da área de toque do objeto.

| Sufixos | Variação e resposta |
| --- | --- |
| `numeric`, `password`, `login` | Teclado de cofre, palavra e terminal de dois campos. Os campos aceitam teclado, foco e envio. A senha de login fica oculta. |
| `pattern`, `direction`, `compass` | Traço na matriz 3×3, setas e rosa de oito rumos. A sequência fica legível. Um arrasto cancelado não vira toque. Bússola com ativação, espera de sinal, permissão recusada ou sensor ausente e toque direto nos rumos da rosa dos ventos. |
| `colors` | Botões coloridos com identificação. |
| `musical` | Piano de salão com sete teclas naturais e cinco sustenidos. Toque, deslize ou use Tab e Espaço. A partitura registra as notas, permite apagar a tentativa em curso e dispensa a audição. A quarta nota confere o exemplo do Lab. O mesmo teclado funciona sem WebGL. O pulso de 15 ms depende do aparelho e do navegador. |
| `switches`, `ordered-switches`, `grid-4x4`, `grid-5x5` | Matriz binária, ordem de acionamento e duas densidades de grade. Posição, marcação e estado pressionado distinguem as escolhas. |
| `virtual-geolocation`, `real-geolocation` | Mapa com mira, coordenadas, receptor, pedido de GPS, falha ou recusa, alvo e posição de teste quando habilitados na definição. O teclado pode ativar o centro da mira. |

## Regras de montagem

- `Book` compartilha mesa, folha, selo, botões, rubricas, ícones e foco. StyleX compõe base, estado e especialização local. A textura de grão está embutida na variável global para não depender da URL de cada folha de estilo. O plugin de build compartilha as fontes entre catálogo, Lab e aventura.
- `toObjectThemeStyle` traduz a superfície, o texto, a tinta e o papel. `toLabThemeStyle` mantém a interface do Lab. `toThreeTheme` entrega as cores dos materiais. O tema local da Echo Station mantém a base azul-petróleo. Cores que constituem a resposta de um enigma são estáveis entre temas.
- `HardwareViewport`, `HardwareParts` e `HardwareLabel` separam câmera, materiais e projeção dos rótulos. A projeção de cada HardwareButton reúne toque, clique e foco no mesmo alvo de 46 × 46 px. O gesto é consumido uma vez para não chegar também à malha. Os cadeados distantes são desmontados e o desenho ocorre sob demanda. O componente Instrument substitui a peça pelos controles acessíveis se faltar WebGL ou se a pessoa usar o atalho disponível ao navegar com Tab. A troca preserva a entrada. O piano e o disco mantêm a mesma superfície de interação com e sem WebGL.
- O estado permanece com cada mecanismo e com `AdventureSession`. A seleção usa texto, contorno e estado acessível. Botões respondem à pressão, a fala muda por ação explícita e os painéis de cena entram com deslocamento curto. A preferência de movimento reduzido dispensa as transições. O formato de persistência da aventura foi preservado.

## Rodadas de revisão com impeccable

1. **Composição.** Na linha de base, os painéis de diagnóstico competiam com a peça. A comparação com a capa, o bilhete e o palco levou à folha de instruções, à hierarquia de leitura e à separação dos dados técnicos.
2. **Legibilidade e toque.** A primeira montagem mostrou grão excessivo, bordas nativas, uma célula vazia no inventário, números fora do centro e um índice que recebia o toque da seta. O grão foi atenuado, a bandeja virou lista em telas estreitas, as legendas passaram a acompanhar a câmera e o índice voltou ao fluxo da página.
3. **Interação e retorno.** A ampliação das evidências foi aplicada à seleção existente. O contraste das placas, a folga do seletor de rádio e a leitura dos controles foram revistos no celular. A regressão em tela baixa mantém todos os objetos no documento e verifica qual elemento recebe cada toque.
4. **Um objeto por ação.** A primeira composição repetia o teclado abaixo do cofre e também expunha painéis de comandos sob os outros instrumentos. A pedido do usuário, a superfície de jogo passou a ser a própria peça. O teclado cresceu, as alavancas e os rotores recebem foco sobre o objeto e o rádio aceita arrasto na escala. Na Echo Station, abrir o decodificador e restaurar o arquivo são ações de passagem de etapa. Permanecem disponíveis após a solução.
5. **Cofre de latão.** A posição do disco antigo não podia ser lida na escala. A porta de época enquadra um aro fixo de 0 a 9. A ponta do puxador se alinha à marca selecionada e o relevo deixa a área de pega visível. O gesto vertical começa no puxador, deixando as bordas para rolar a página. Os números gravados são os próprios alvos de toque e teclado. A pista usa o primeiro dígito da banda 73 do rolo de filme. Ao acertar, o jogador vê o interior do cofre, sem mudança no inventário da aventura.

As comparações principais usam 390, 768 e 1366 px. Os extremos móveis incluem 320 e 412 px. O cenário de 728 × 696 cobre a página curta com os catorze mecanismos. Os testes com sensores simulam permissão e orientação. O comportamento físico do magnetômetro e a precisão do GPS dependem do dispositivo.

## Como conferir a versão em revisão

As comparações do catálogo, Lab e aventura partem do código original. Para o teclado, o “Antes” é a captura intermediária enviada na revisão. Ela mostra a repetição que motivou a última rodada. O painel interativo carrega o mesmo código React do ARE e permite trocar de família sem embutir uma página dentro de outra.

| Verificação | Evidência na rodada de revisão |
| --- | --- |
| Teclado e cofre numérico | Os dois abriram por toque nas próprias teclas. O visor mostrou cada número uma vez. A troca para controles acessíveis e de volta manteve o código parcial. |
| Disco do cofre | A 320, 390, 412, 728 e 1280 px, os dez números recebem o toque no próprio centro com e sem WebGL. O puxador gira de 2 a 5 sem rolar a página. O teste de áudio verifica os dados do clique e do ferrolho, e registra as chamadas de vibração. Sentir os pulsos requer um dispositivo e navegador compatíveis. |
| Leitura, ação e retorno | Inspeção das três evidências com Enter e Escape, retorno de foco, diálogo e sequência. Tab, barra de espaço e setas acionaram os comandos projetados. O disco continuou funcional com movimento reduzido. |
| Toque e enquadramento | As cinco peças do Lab foram verificadas a 320, 390, 412, 768 e 1366 px. Em cada tamanho foi verificado o elemento sob o centro dos botões, além do tamanho e da largura do documento. |
| Regressão do ARE #26 | Toque em ↑, arrasto de 12 px a partir de → com retorno ao centro e toque em →. A sequência final contém duas setas. A repetição com o índice completo usa 728 × 696 px. Após recusar a bússola, os toques em N, NE, E e SE abriram o cadeado. |
| Sem WebGL | A 320 px, os catorze cadeados abriram sem canvas, com a solução de teste para localização. O roteiro da aventura chegou ao arquivo e recuperou o estado após recarregar. |
| Echo Station com WebGL | A aventura foi completada no comparativo. A escala do rádio responde diretamente ao ajuste de frequência e as seis setas dos cilindros operam os três rotores. |

As larguras móveis e o toque foram exercitados no Chromium com emulação. A abertura por geolocalização real e a leitura de norte magnético em aparelho físico continuam fora desta verificação.
