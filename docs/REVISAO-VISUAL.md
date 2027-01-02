# O livro de Echo Station

## Entrar na sala

Na prévia local, [are.local](http://are.local/) abre a sala. No build comum, o endereço é `/lab/sala/` ou `/are/lab/sala/`. O catálogo continua na raiz do build e pode ser aberto no endereço [are.local/index.html](http://are.local/index.html) na prévia. A opção **Entrar na sala 3D** também fica no índice do Lab.

Arraste o livro para os lados ou use as setas para virar a sala. O olho alterna entre a vista frontal e a vista de cima. Cada peça abre para exame. Use o botão de retorno ou Escape para voltar à mesma bancada. O ícone do livro abre o índice, com os ajustes de tema, movimento e reinício. A sala conserva os testes iniciados enquanto estiver aberta. A aventura tem seu próprio progresso salvo.

## O receptor de mesa

A [fotografia do Bendix 526](https://retroradiofarm.com/cdn/shop/products/Bendix526_01_2000x.jpg?v=1663775924) orientou o perfil do gabinete, o tecido atrás das nervuras e a escala inclinada. A manopla âmbar ficou maior para admitir um giro curto com o polegar. Só a manopla direita sintoniza. O mostrador e os algarismos têm geometria própria. O brilho da resina segue as curvas do gabinete. A fotografia serve de referência externa e não faz parte do jogo.

## A pista da central

O carretel do registro ficou preso nos fios da central. Cada ponto no plugue também aparece na outra extremidade do mesmo cabo. Para liberá-lo, comece pelo cabo que está por cima. Arraste uma ponta até uma tomada livre com caminho desimpedido ou toque primeiro na ponta e depois na tomada. As setas percorrem o mostrador, Espaço ou Enter escolhem e Esc devolve o plugue. Soltar fora do painel ou em uma tomada ocupada mantém o circuito anterior.

A [mesa de pinos da HD SofT](https://hdsoft.fi/en/games/untangle-game/) orientou o gesto de mover uma extremidade por vez. O [Untangle de Simon Tatham](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/java/untangle.html) orientou a condição de vitória. No ARE, os cabos estão sempre conectados e todos os encaixes formam um círculo. Duas linhas se cruzam quando as quatro pontas aparecem alternadas no aro. A ordem em profundidade define qual cabo está preso. Ao tocar num cabo coberto, os aros destacam as pontas do fio que o prende. O plugue para ao tocar outro cabo. Uma lingueta de latão cobre as tomadas livres sem passagem. A regra é a mesma para arrasto, toque e teclado.

A curva de cada fio parte do plugue em direção ao carretel. Em cada cruzamento, a malha de cima se arqueia e a de baixo fica na sombra. A altura é calculada novamente durante o arrasto. Toque no encontro ou use Tab e Espaço para ler a ordem na placa sem mexer nas tomadas. Puxar a ponta presa realça o mesmo ponto e os dois terminais do fio que a segura.

Com o marfim em 6 e 7, o fio violeta passa sobre o turquesa perto da tomada 11 e sobre o vermelho no centro. O [teste de projeção](../engine/src/components/hardware/models/cordBoard.test.ts) compara a área comum das malhas com o que aparece na imagem final nos dois temas. O [teste de interação](../tests/e2e/interaction/cords.spec.ts) verifica se o toque no encontro e a tentativa de puxar o plugue 12 mostram a mesma ordem.

Na montagem inicial, os dois plugues marfim estão livres. Leve 10 para 6, 3 para 7, 1 para 3 e 5 para 10. Outra saída é mover 3 para 7, 1 para 3, 11 para 6 e 7 para 11. Depois da primeira jogada da primeira solução, 3 para 10 fica bloqueado. Esse movimento tentaria trocar dois cruzamentos por outros dois. A fita aparece ao zerar os cruzamentos, qualquer que seja a sequência. Toque nela para abrir os cilindros com a indicação de Vale. Volte pelo índice para conferir a disposição final. O reinício do Lab restaura a posição inicial. Aventuras que usam chaves booleanas continuam podendo importar `SwitchGroup`.

## O que veio da referência

A linha de base é o ARE em `4baa886`. O estágio intermediário com as peças de época está em `a0348cc`. A referência foi **Os Dançarinos de Papel** do Sofia Holmes em `24b527f`. A leitura da implementação e das telas do livro orientou a composição. A estação tem cenário, personagem, pistas e modelos próprios.

| Exemplo observado | Decisão no ARE | O que verificar |
| --- | --- | --- |
| Capa e convite em `livro.css`, `livro.js` e `convite.css` | Couro verde, títulos de abertura em Alex Brush, carta em creme, filete duplo e tinta vinho. O emblema combina a antena da estação e a rosa dos ventos. | A carta acompanha a capa em tela larga e passa para baixo no celular. |
| Palco, páginas e oficina em `palco.js`, `papel.js`, `paginas.js` e `oficina.js` | Livro aberto com lombada, folhas filetadas, marcador e paredes articuladas. A janela noturna, a estante e as luminárias situam a operadora Vale na estação. A oficina tem cabos, a cartografia tem cartas enroladas e o arquivo tem gavetas. | As quatro páginas têm enquadramentos frontal e superior. A bancada se dobra sobre a folha antes que a próxima se levante. Em movimento reduzido, a troca acontece ao fim do gesto. O título e os alvos seguem a bancada atual. |
| Fala e bilhete em `bilhete.js` e nas telas de leitura | Alegreya para fala, instrução e algarismos. Retrato e uma fala breve no papel junto à cena. Ícones de traço simples indicam livro, vista, próximo lado e retorno. | O papel deixa as peças livres para o toque. O texto tem espaço para quebrar e os rótulos continuam legíveis na tela pequena. |
| Disco e gestos em `disco.js` e `gestos.js` | O ponto de pega pertence à peça. O rádio tem uma manopla à direita. O cofre tem um puxador com seta e três janelas. A ponta do cabo para na primeira obstrução. | A leitura está no instrumento. A página ainda rola quando o gesto começa fora da peça móvel. |
| Exame, pistas e arquivo em `exame.css`, `examinar.js`, `dicas.js` e `arquivo.js` | Seleção na bandeja, ampliação e rotação da evidência, sequência de dicas e solução recolhida. O histórico técnico fica na ficha de teste. | Enter e Escape preservam o foco. Um estado concluído fica marcado no livro e no índice. |

## Inventário das páginas

O build gera o catálogo, a aventura Echo Station e o Lab com treze rotas filhas. O mesmo código pode ser aberto na raiz de um host ou sob o prefixo `/are/`.

| Rota | Componentes, variações e estados |
| --- | --- |
| `/` | Catálogo por manifesto, ausência de aventuras, capa, emblema, carta, acesso ao Lab e abertura da aventura. |
| `/lab/` | LabHarness, Overview e MechanismIndex. Índice em uma ou duas colunas, miniaturas, mecanismo atual, pendente, ativo, incorreto ou resolvido, progresso, histórico de eventos, reinício, temas verde e âmbar e movimento reduzido. |
| `/lab/sala/` | Room e Stage. Quatro bancadas, 24 alvos, passagem por arrasto, setas ou teclado, vista superior, índice, seleção, diálogo de inspeção, solução opcional, retorno e progresso. |
| `/lab/keypad/` | Keypad3D. Teclas de 1 a 9 em três fileiras, zero e limpeza na base. O vermelho identifica a tecla de limpar. A alavanca da direita registra a conta por toque ou arrasto e Enter faz a mesma operação. Vazio, repetição, apagar, confirmar, erro temporário, bloqueio e reinício. O código da mesa é 1984. |
| `/lab/dial/` | SafeDial, Dial3D e DialFace. Puxador e graduações de 0 a 9, setas e confirmação, roda, arrasto pelos dois sentidos, passagem pelo zero e cancelamento. Cada parada preenche uma janela. Ao errar, o próximo número inicia nova combinação. 7 → 3 → 1 abre a porta. |
| `/lab/tuner/` | Tuner3D. Alto-falante à esquerda e sintonizador à direita. A agulha mostra a banda. A busca admite giro, toque na graduação da manopla e setas. Solte entre 72 e 74 e aguarde um segundo na mesma posição. Mover, segurar ou sair do exame interrompe a espera. |
| `/lab/levers/` | LeverConsole3D. Facas articuladas fazem contato sobre isoladores de porcelana. O punho move a própria lâmina. Toque, arrasto ou espaço. Norte e sul fecham o circuito. |
| `/lab/cipher/` | CipherRotor3D. Três tambores com os dez algarismos na superfície. O arrasto move a gravação e o toque no vizinho avança um encaixe. Verifique a passagem de 9 para 0, a combinação parcial, a fita da central, 731, bloqueio e reinício. |
| `/lab/inventory/` | InventoryPanel, Evidence e Study. Chave de latão, rolo de filme e planta dobrada. Coleta, seleção, ampliação, giro com dedo ou setas e retorno. |
| `/lab/dialogue/` | DialoguePanel. Vale de fones, fala anterior, próxima, escolhas opcionais, conclusão da conversa e reinício. |
| `/lab/sequence/` | SequenceInput. O punho traz o mesmo sigilo da impressão na cera. Arraste-o até o papel, toque no cabo ou use o teclado. Soltar fora do papel devolve o sinete ao estojo. Erro, nova tentativa e solução ◼ → ◇ → △ → ✦. |
| `/lab/switches/` | CordBoard. A central telefônica tem 12 tomadas, cinco cabos e duas vagas. Só o cabo que está por cima pode se mover. O plugue para no primeiro fio que obstrui o caminho. Desfazer os sete cruzamentos solta a fita que conduz ao decodificador. |
| `/lab/reveal/` | RevealClue. Abrir, ocultar e mostrar de novo a mensagem do arquivo ECHO 07. HintLadder libera uma pista por vez e permite recolher a resposta. |
| `/lab/feedback/` | FeedbackPanel. Carimbo de madeira, espera, falha e êxito. O boletim mostra quantos testes foram concluídos e qual peça conferir a seguir. O reinício geral fica no índice. |
| `/lab/locks/` | LocksRoute, LockPanel e LockObject3D. Índice fora dos alvos, 13 âncoras, validação, erro, limpar, solução, confirmação e progresso conjunto. |
| `/echo-station/` | Transmissão, rádio, decodificador e SignalArchive. Etapa atual e etapas bloqueadas, registro de pistas, retorno, retomada dos dados salvos, arquivo recuperado, reinício com confirmação, cancelamento e saída. |

## Como as bancadas reúnem os testes

| Página | Peças na cena |
| --- | --- |
| 01 · Mesa da operadora | Vale, rádio, cofre, decodificador, máquina de escrever e calculadora. |
| 02 · Oficina elétrica | Distribuidor, central telefônica, vitral, piano de salão e carimbos. |
| 03 · Sala de mapas | Rosa dos ventos, alfinetes, sextante, mapa cartográfico, chave da bandeja de evidências e carta lacrada. |
| 04 · Arquivo da estação | Pensão, ronda, tintas, cartão de ponto, telégrafo, calculadora do arquivo e carimbo de diagnóstico. |

As duas calculadoras exercitam contratos diferentes do motor. A da mesa usa a máquina de estados do teclado. A do arquivo testa a definição de cadeado numérico com o código 1234.

## As 13 variações do arquivo

Cada identificador completa `/lab/locks/#lock-`. A mesma definição é montada na sala.

| Variação | Interação e retorno |
| --- | --- |
| `numeric`, `password`, `login` | Teclas e fita, máquina com retorno do carro ↵ e tecla de apagar, telegrama com dois campos e chave de envio. As entradas aceitam teclado físico e toque. |
| `pattern`, `compass` | Nove alfinetes de latão, fio e marcas vermelhas só após a seleção. O endereço anterior `#lock-direction` abre a rosa com quatro setas. Um arrasto cancelado sobre uma seta preserva a sequência. A rosa aceita oito rumos com sensor, permissão negada ou seleção manual. |
| `colors` | Dez pigmentos nomeados, amostras em ordem e repetição. |
| `musical` | Piano de sete teclas naturais e cinco sustenidos. A tecla desce ao tocar ou deslizar. Cada nota produz som e pede um pulso em aparelho compatível. A partitura permite ler e apagar a sequência. A quarta nota confere o exemplo. |
| `switches`, `ordered-switches`, `grid-4x4`, `grid-5x5` | Janelas de guilhotina, relógio que avança a cada quarto da ronda, vitral giratório e cartão perfurado. Posição, marcação e estado pressionado distinguem as escolhas. |
| `virtual-geolocation`, `real-geolocation` | Carta com mira e sextante com escala. A leitura do GPS precisa de ação explícita. Recusa, nova tentativa e simulação na definição de teste. No mapa, as setas movem a mira. |

## Montagem e compatibilidade

- `Book`, `labStyles` e `room` compõem a interface em StyleX. `toObjectThemeStyle` e `toThreeTheme` fornecem as cores semânticas da interface e das peças. O plugin de build inclui as duas fontes locais com suas licenças. O papel usa gradientes, sem requisição de textura.
- `Workshop` modela volumes, perfis torneados e arestas chanfradas. `Piece` posiciona as articulações. `Assembly` anima as partes móveis e `Stage` reúne as mesmas geometrias em miniatura. A luz, o veio da madeira e o brilho do latão acompanham as superfícies.
- O motor reutiliza as malhas na projeção por software com teste de profundidade em canvas 2D. A cena e os objetos permanecem operáveis sem WebGL. Ícones, emblema editorial, inscrições e partitura são elementos de interface. As capturas históricas ficam apenas na comparação da revisão.
- Os alvos de teclado e toque coincidem com as peças. A cena do objeto é liberada ao fechar o exame. O estado React de cada teste visitado continua montado. Os comandos globais e os sensores só recebem entrada no exame ativo. O movimento reduzido mantém o resultado, o texto e a operação.
- A sala usa a sessão de demonstração do Lab. Echo Station continua com o armazenamento da própria aventura. O conteúdo e os dados de uma partida ficam separados dos testes.

## Revisão de interação

A crítica com Impeccable foi feita diretamente sobre as capturas e os componentes. No primeiro giro do livro, a segunda bancada atravessava os objetos da primeira e a base saía do quadro. O novo movimento mantém os pés sobre a página. A câmera se afasta nos ângulos diagonais. A conferência no Chromium usou o mesmo arrasto com indicador de toque, em intervalos de 15°, com movimento normal e reduzido.

A revisão também encontrou duas fachadas difíceis de distinguir e janelas que antecipavam as respostas. A pensão tem fachada de tijolos. A ronda tem torre com relógio, alvenaria escura e um ponteiro ligado à contagem. Ambas começam com as janelas apagadas. O carimbo do boletim permite verificar o progresso sem apagar os demais testes.

Na vista de cima, as teclas da calculadora perdiam os algarismos ao fechar o exame. As miniaturas agora gravam os mesmos números da peça aberta. A abertura monta primeiro a bancada visível. O giro prepara a próxima enquanto ela ainda está dobrada e conserva as anteriores para a volta.

Em 728 × 696 px, as margens transparentes do canvas quadrado interceptavam o índice da sala no modo sem WebGL. A vista frontal e a superior agora centralizam as peças e os alvos de toque no mesmo espaço entre o título e o bilhete. Em 568 × 320 px, as setas ficam ao lado do bilhete e a fala pode ocupar duas linhas. A [regressão da sala](../tests/e2e/room.spec.ts) verifica os limites do desenho, a troca de tema e a navegação.

## Como conferir as cinco revisões

| Peça | O que observar | Regressão automatizada |
| --- | --- | --- |
| Decodificador | Arraste um cilindro devagar. Pare entre 9 e 0 e inverta o movimento. Os dois algarismos pertencem à superfície curva e acompanham a rotação. É possível segurar um cilindro antes de terminar o encaixe. | [Rotores](../tests/e2e/interaction/rotors.spec.ts) |
| Rádio | Deslizar sobre a grade ou a escala mantém a agulha no lugar. Passe pela estação sem soltar a manopla, saia da faixa e volte. A espera começa quando o botão para dentro da faixa. | [Receptor](../tests/e2e/interaction/receiver.spec.ts) |
| Calculadora | O 9 tem a mesma cor das outras oito teclas. O C vermelho limpa a fita. Puxe a alavanca e recue antes de soltar. Complete o curso para registrar a operação uma única vez. | [Calculadora](../tests/e2e/interaction/adding-machine.spec.ts) |
| Sinetes | Compare o brasão no cabo com o relevo na cera. Arraste para o próximo círculo do papel. Escape cancela a pega. Errar a ordem permite tentar novamente. | [Sinetes](../tests/e2e/interaction/seals.spec.ts) |
| Central telefônica | Toque no encontro de dois fios e confira qual está por baixo. Depois mova o plugue 10 para 6 e tente levar o 3 até o 10. O fio vermelho barra o caminho. Desfaça os cruzamentos e abra o decodificador pela fita. | [Fios](../tests/e2e/interaction/cords.spec.ts) |

## Vibração dos objetos

Na primeira abertura em cada aba, um bilhete orienta a desativar o Não Perturbe e trocar o Silencioso por Vibrar. Na sala, a Operadora Vale dá o recado. Na galeria, no Lab e na aventura, ele aparece junto à entrada. O aviso dispensa confirmação, não aciona o motor e só aparece quando o navegador oferece vibração e ela está habilitada no jogo. O ARE não consulta nem altera o perfil do celular.

Na sala, abra o índice para escolher **Vibração curta**, **Vibração longa** ou **Sem vibração**. No Lab e na Echo Station, o mesmo seletor fica na barra superior. A escolha vale para os três ambientes no mesmo endereço e navegador. Mudar a duração dá uma amostra. Desligar interrompe o pulso em curso e mantém o áudio. O jogo começa no modo curto.

| Gesto | O que se sente em aparelho compatível |
| --- | --- |
| Apertar uma tecla, tocar uma nota ou bater um sinete | Um contato por entrada aceita. Um carimbo arrastado sai do estojo antes de imprimir. A última nota dá o resultado da frase. |
| Girar o cofre, o decodificador ou o rádio | O cofre distingue um dente de um número registrado, inclusive se ele se repetir. Os cilindros acompanham o encaixe. O rádio espaça os cliques durante o giro, sinaliza a banda e só confirma depois de um segundo em repouso. |
| Puxar um fio, mover a alavanca ou marcar o mapa | Retirar e encaixar têm ritmos próprios. Um cabo preso dá uma batida dupla ao encontrar o obstáculo. O mesmo alfinete não dispara a cada movimento. |
| Examinar uma pista ou guardar uma peça | Virar a folha é um toque breve. A primeira abertura da pista, a última descoberta e o boletim concluído dão a confirmação. Relê-las não refaz a descoberta. |
| Conferir uma solução | Dois pulsos crescentes indicam sucesso. A recusa começa com o pulso mais longo. O resultado substitui o clique simples da mesma ação. |

Os [padrões do motor](../engine/src/components/hardware/haptics.ts) usam milissegundos de vibração alternados com pausas. O modo longo estende só a vibração em 70%, com arredondamento para milissegundos inteiros. A [API de vibração](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate) depende do navegador e das configurações do aparelho. Ela não oferece ajuste de força. Se a API estiver ausente, o índice informa a indisponibilidade e as barras compactas ocultam o seletor. Cor, movimento, texto e sons continuam disponíveis de forma independente.

No primeiro toque, alguns navegadores Android só autorizam a vibração ao levantar o dedo. O jogo aguarda essa liberação uma única vez, descarta gestos cancelados e dá prioridade ao resultado do enigma. Nos toques seguintes, o contato já pode vibrar ao pressionar. Nos sinais duplos, uma pausa de 84 ms separa as batidas nos dois modos. A pausa não bloqueia o próximo gesto.

Os testes de [preferências e objetos](../tests/e2e/interaction/haptics.spec.ts) e de [manipulação direta](../tests/e2e/interaction/spatial-haptics.spec.ts) registram as chamadas que chegam ao navegador. Para conferir o contraste entre retirada, encaixe e bloqueio na central, toque primeiro no 2, depois no 10 e no 6. Alterne a duração e repita após reiniciar.

### Conferência em Android

No Xiaomi Mi 6 com Android 9 e Chrome 101, a sala foi concluída por toque automatizado no aparelho via USB, com a mídia zerada. Para cada uma das 24 peças, comparei as durações pedidas pelo jogo com as entradas do Chrome no histórico do serviço de vibração do Android. Nesse percurso, os 97 pedidos produziram 139 registros de pulso com as durações esperadas. O histórico confirma os comandos recebidos pelo sistema. A sensação na mão e a força do motor continuam dependendo do aparelho.

A central também foi exercitada com a duração longa e com a vibração desligada. O primeiro toque do piano, o arrasto cancelado da rosa dos ventos e a resolução manual após simular a recusa da bússola foram verificados separadamente no mesmo telefone. O Chrome 101 precisa de consultas de largura no formato `min-width` e `max-width` para aplicar os ajustes de telas pequenas. A [configuração de navegadores](../.browserslistrc) orienta a geração dessas regras pelo StyleX.

## Conferência

O roteiro de regressão inclui o toque em ↑, arrasto de 12 px sobre → com retorno ao ponto de partida e toque em →. O resultado esperado é ↑ →. A repetição com a página completa usa 728 × 696 px. Depois da recusa de permissão da bússola, N, NE, E e SE devem abrir o cadeado.

A suíte também cobre a combinação incorreta do cofre, o limite temporal do rádio, os 13 cadeados sem WebGL, o retorno por teclado, a continuidade na sala e a retomada da aventura. O Chromium emula toque e tamanhos de tela. Os testes de áudio e vibração inspecionam a geração de som e os pedidos ao navegador. A precisão do GPS e a orientação real dependem de testes com os sensores do aparelho. Alguns navegadores limitam sensores em HTTP. O Lab oferece rumos manuais e simulação de posição para esses casos.

## Hospedagem de revisão

O modo local de `scripts/serve-dist.mjs` é ativado por `ARE_ROOM_PREVIEW=1`. Ele escuta em loopback, direciona a raiz a `/lab/sala/` e omite os mapas de código. `ARE_DIST_PATH` aponta para a cópia do build em revisão e `PORT` escolhe a porta interna. O endereço `are.local` é atendido pelo proxy privado da rede. A configuração padrão de build e a página de entrada das publicações permanecem inalteradas.
