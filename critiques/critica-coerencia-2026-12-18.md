# Crítica de coerência do mundo (bioma, estilo e época): 2026-12-18

Escopo: só coerência de lugar, estilo e época. Escala, proporção, luz, animação e interface ficam de fora, a não ser quando quebram a sensação de que tudo é um lugar só. Site: https://www.matheuslascala.com.br (produção), visto em desktop 1024x768 nas 4 estações e nas 5 áreas (Início, Sobre, Jornada, Projetos, Currículo). Revisei também o catálogo de sprites (Configurações > Sprites) nas 4 estações e alguns climas e horários (chuva à noite, neve ao entardecer).

## Veredito em uma frase
O mundo já se lê como uma vila de montanha temperada e aconchegante, de estilo centro-europeu, com cerejeiras como tempero. Três peças puxam para outros lugares sem que nada responda a elas: a casa do Sobre, de subúrbio americano, junto com a caixa de correio; a rocha em mesa/tepui no fundo; e o guarda de armadura completa. Além disso, o inverno não chega aos telhados.

## Nota geral: 7/10
(bioma 7 · vegetação 8 · arquitetura 6 · objetos e personagens 6,5 · bichos 7 · fundo e relevo 6,5 · estações 8)

## Primeira impressão
A cena "vende" logo de cara: lago espelhado em primeiro plano, uma faixa de vila com cerca de estacas, árvores em camadas e picos nevados atrás. O olho vai para o pico mais alto e depois desce até a casa ou a guilda. A paleta de cada estação é aplicada no mundo inteiro (chão, árvores, floresta de fundo e partículas). Isso é o que mais segura a coerência. O que tira o olhar do "lugar só" é pequeno e concentrado em poucas peças. Vou listá-las abaixo.

## Regra do mundo (deduzida)
1. Vila de serra temperada e fria, com lago, pinheiros e carvalhos, no pé de uma cordilheira com neve o ano todo.
2. A arquitetura de base é centro-europeia/alpina: enxaimel, telha cerâmica vermelha, torre de madeira, fonte e estátua de praça, lampião de ferro fundido.
3. O tempero de fantasia vem das cerejeiras japonesas (rosa na primavera) e de um verniz de RPG: baú do tesouro, guarda, peixe-rei com coroa, pergaminhos.
4. O tempero moderno é proposital e bem-humorado: herói de moletom e mochila, dev de óculos, carrinho de café expresso, peixe-teclado, falas sobre deploy. Funciona como "dev morando numa vila de RPG cozy".
5. Clima de 4 estações bem marcadas, com neve de verdade no inverno. Os climas são travados por estação: não neva no verão e não chove no inverno. Acertado.

Tudo o que reforça 1 a 5 combina. O que puxa para outro continente sem nada que responda (subúrbio americano, mesa de deserto, cavaleiro de batalha) é ruído.

## O que está bom (manter)
- **Troca sazonal no mundo inteiro.** Carvalhos verdes na primavera e no verão, laranja e amarelos no outono, pelados com neve nos galhos no inverno. Os pinheiros ficam verdes o ano todo, e no jogo ganham salpicado de neve. A floresta de fundo também muda: tem copas laranja no outono e neve no inverno. É o maior acerto de coerência do site.
- **Itens de estação no lugar certo.** Flores de chão na primavera; girassol (Sobre e Projetos) só no verão; abóboras, monte de folhas e cogumelos amanita (Início) no outono; boneco de neve e gorro vermelho no herói no inverno. Nada apareceu fora de época.
- **Cerejeira como tema, não como acidente.** Aparece em Sobre (duas), Jornada, Projetos e Currículo. Ela se repete e marca a primavera, o que a torna uma regra do mundo e não uma intrusa. No outono vira vermelho-laranja, coerente com cerejeira real.
- **Fio heráldico azul e amarelo.** O estandarte da guilda (azul com amarelo), a bandeira azul da torre e a sobreveste azul com cruz amarela do guarda formam uma "bandeira da vila" sem precisar de texto. Isso amarra três peças distantes e merece ser ampliado.
- **Família enxaimel e telha.** A guilda, o anexo, a torre de vigia e o quadro de avisos dividem a mesma telha cerâmica laranja-avermelhada e a mesma madeira escura. Leem como obra do mesmo carpinteiro.
- **Fonte, estátua e lampiões.** Pedra cinza, bronze esverdeado e ferro fundido preto formam um conjunto de praça europeia do século XIX coerente entre si e com a guilda.
- **Climas travados por estação** no Almanaque: neve e nevasca só no inverno, chuva e tempestade fora dele.

## Bioma percebido
Uma serra temperada e fria, algo entre os Alpes, as Rochosas e a Mantiqueira. Lago de água doce, mata mista de coníferas e folhosas, picos nevados e paredões de granito. A mistura funciona como fantasia proposital na vegetação (cerejeira mais carvalho mais pinheiro é clichê aceito de jogo cozy e se repete). No relevo e na arquitetura, porém, ela vira peças soltas. No fundo há três "línguas" de rocha: pico alpino pontudo, cúpulas lisas de granito e uma mesa de topo chato com faixa verde que lembra tepui ou ilha flutuante. Na vila, a casa do Sobre é de outro país.

## Tabela de coerência

| Elemento | Grupo | Estação(ões) vista(s) | Combina? | Por quê | Sugestão |
|---|---|---|---|---|---|
| Carvalho (tree.oak.0 / oak.1) | árvore | todas | sim | Folhosa temperada, troca perfeita nas 4 estações | Manter |
| Carvalho torto (tree.oak.2) | árvore | todas | parcial | Tem a mesma silhueta da cerejeira e também fica rosa na primavera. Na prática é uma segunda cerejeira com nome de carvalho. No verão as duas leem como acácia de savana ou pinheiro-manso (copa em guarda-chuva de "almofadas" chatas, tronco em S) | Decidir: ou vira carvalho de verdade (copa redonda, verde normal na primavera), ou assume ser cerejeira e ganha no verão uma copa mais densa e arredondada, de verde mais frio |
| Cerejeira (tree.blossom.0) | árvore | todas | sim (primavera e outono) / parcial (verão) | Rosa na primavera e vermelha no outono são coerentes. No verão a silhueta de bonsai ou acácia puxa para clima quente e seco | Engordar a copa de verão e reduzir os "degraus" horizontais, para ela parecer folhosa temperada em vez de savana |
| Pinheiro (tree.pine.0/1/2) | árvore | todas | sim | Conífera de serra, combina com o fundo alpino | Os três são praticamente iguais: variar topo ou inclinação. No catálogo de inverno não tem neve própria (só escurece), embora no jogo apareça salpicado. Desenhar a neve no sprite para não depender da sobreposição |
| Arbustos (tree.bush.0/1/2) | planta | todas | sim | Verde, frutinha vermelha no verão, laranja e amarelo no outono, neve no inverno. O bush.2 fica rosa na primavera (lê como azaleia) e conversa com a cerejeira | Manter |
| Flores de chão (prop.flowers) | planta | primavera, verão | sim | Pequenas, temperadas, de época | Manter |
| Girassol | planta | verão | sim | Só no verão, aparece em duas áreas, coerente com horta de vila | Manter |
| Cogumelos amanita | planta | outono | sim | Cogumelo de bosque temperado, clichê de fantasia bem-vindo | Pôr mais um ponto deles na mata de Currículo para não ficar isolado no Início |
| Abóboras | planta | outono | sim | Colheita de outono na porta da casa e na praça | Manter |
| Monte de folhas | planta | outono | sim | Coerente | Manter |
| Grama de chão | planta | todas | sim | Muda para oliva no outono e ganha neve no inverno | Manter |
| Casa do Sobre (landmark.cabin) | arquitetura | todas | **não** | Revestimento de tábuas horizontais (clapboard) creme, telhado cinza-azulado de telha asfáltica ou ardósia, varanda central, molduras brancas e porta vermelha: um cottage de subúrbio norte-americano. É o único telhado frio da vila; todos os outros são de telha cerâmica | Transformar em chalé alpino ou enxaimel: telha cerâmica igual à da guilda (ou telha de madeira), beiral largo, varandinha de madeira recortada, madeira aparente nas empenas. Manter a jardineira de flores, que é o que mais combina |
| Guilda mais anexo (landmark.guild) | arquitetura | todas | sim | Enxaimel com telha cerâmica e trapeira: âncora da arquitetura | No inverno o telhado continua laranja limpo, com só um fio de neve na cumeeira: pôr capa de neve. Adicionar jardineiras iguais às da casa para amarrar as duas |
| Torre de vigia (prop.tower) | arquitetura | todas | sim | Madeira e telha cerâmica, base de pedra, bandeira azul | Capa de neve no telhado no inverno |
| Quadro de avisos (landmark.board) | arquitetura | todas | sim | Mesma telha e madeira; já ganha neve no inverno (é o único que ganha) | Usar como referência de neve para os outros telhados |
| Estátua (landmark.statue) | arquitetura | todas | sim | Bronze esverdeado sobre pedestal: estátua de praça europeia. Ganha neve na cabeça | Manter |
| Fonte (prop.fountain) | arquitetura | todas | parcial | Estilo certo. No inverno, com lago gelado e neve, ela continua jorrando água como no verão | No inverno: jato parado e pingentes de gelo na borda, ou bacia com tampo de gelo |
| Ponte ou píer (landmark.bridge) | arquitetura | verão, primavera, inverno | sim | Píer de madeira simples, coerente com o lago | Pôr neve no corrimão no inverno |
| Cerca de estacas (village-fence) | arquitetura | todas | sim | Madeira, combina com tudo | Manter |
| Cerca de troncos (prop.fence) | arquitetura | catálogo | parcial | É um segundo desenho de cerca (trilho em X, de rancho) que não vi em uso no mapa | Se for usar, deixar só fora da vila (trilha, bosque); dentro da vila, só estacas |
| Lampião (prop.lamp) | objeto | todas | sim | Ferro fundido do século XIX, mesma família da fonte e da estátua | Manter |
| Placa de direção (prop.sign) | objeto | todas | sim | Madeira rústica | Manter |
| Caixa de correio (landmark.mailbox) | objeto | todas | **não** | Caixa rural americana vermelha com bandeirinha: forma par com a casa americana e não com o resto da vila | Trocar por caixinha de madeira com telhadinho cerâmico em poste, ou por fenda de carta na porta mais uma placa |
| Baú (landmark.chest) | objeto | todas | sim | Baú de RPG, sustenta o verniz de fantasia | Manter |
| Banco (prop.bench) | objeto | catálogo | sim | Banco de praça de madeira | Manter |
| Barraca de café (prop.stall) | objeto | todas | parcial | Toldo listrado mais máquina de espresso mais quadro "CAFÉ": é o objeto mais moderno da vila. Funciona como piada de dev, mas o toldo vermelho e branco de feira parisiense e a máquina cromada destoam da madeira e cerâmica | Manter a ideia, mas como "venda de vila": toldo de lona cru ou verde-musgo, bule ou cafeteira de cobre no lugar da máquina, quadro de giz preso em madeira. O moderno fica no texto e não no objeto |
| Placa grande (prop.billboard) | objeto | catálogo | parcial | Outdoor retangular com pés retos: formato de painel moderno | Formato de quadro de madeira com moldura e telhadinho, igual ao quadro de avisos |
| Ponto de escavação (prop.dig-spot) | objeto | catálogo | sim | Pá e monte de terra | Manter |
| Boneco de neve | objeto | inverno | sim | De época | Manter |
| Herói (moletom roxo, mochila) | personagem | todas | sim (proposital) | O forasteiro moderno; ganha gorro vermelho no inverno | Manter |
| Matheus NPC (jaqueta verde, mochila) | personagem | primavera, verão, chuva | sim | Explorador, combina com trilha e montanha | Gorro ou cachecol no inverno, igual ao herói |
| Dev de óculos (Projetos) | personagem | verão, primavera, inverno | parcial | Coerente como "morador moderno", mas no inverno continua de camisa verde de manga, sem agasalho, enquanto há neve no ombro dos pinheiros | Variante de inverno: casaco ou cachecol |
| Vendedora do café (boné vermelho) | personagem | todas | parcial | Boné de aba é moderno, mas aceitável | Lenço ou touca de padeiro para casar com a "venda de vila" |
| Guarda de armadura completa | personagem | todas | parcial | Armadura de placas com elmo de cavaleiro é traje de batalha, não de vigia de vila cozy. É a única peça de "medieval de guerra" num mundo que, fora isso, é século XIX tranquilo. O azul e amarelo, porém, amarra bem com a guilda | Rebaixar para "guarda de vila": gibão acolchoado azul com a cruz amarela, chapéu de ferro ou boné, lança ou alabarda. Mantém a fantasia sem pular de época |
| Gato (critter.cat) | bicho | todas | sim | Gato de rua tuxedo, universal | Manter |
| Pardal | bicho | primavera, verão | sim | Ave de vila temperada | Manter |
| Borboletas laranja e azul | bicho | primavera, verão | sim | Coerentes | Manter fora do inverno (não confirmei, ver Dúvidas) |
| Peixes do caderno (16) | bicho | catálogo | parcial | Lista de rio brasileiro tropical (tucunaré, pacu, dourado, pintado, traíra, piau, lambari, jundiá, bagre, tilápia, carpa) num lago alpino de neve. Só a truta é de água fria. Visualmente quase todos são peixinhos genéricos e passam; o choque está nos nomes. As piadas (bota, patinho, teclado) e o peixe-rei com coroa são proposital e bom | Ver mudança 5: ou se assume uma "serra brasileira" no mundo, ou se troca metade da lista por peixes de água fria/fantasia |
| Pico nevado principal | fundo | todas | sim | Âncora do bioma de serra | Ao entardecer com neve, a capa branca fica marrom-sépia e a montanha lê como deserto de rocha vermelha: manter a neve clara mesmo com a tinta quente |
| Cordilheira azul (scenery.mountains) | fundo | todas | sim | Coerente com o pico | Manter |
| Paredões, cúpulas e mesa (scenery.cliffs) | fundo | todas | parcial | Mistura cúpula de granito lisa, agulha fina e uma mesa de topo chato com faixa verde (lê como tepui ou ilha flutuante). A mesa é a única nota "mundo perdido" e não se repete em mais nada | Ou tirar a faixa verde do topo (vira granito alpino) ou assumir a fantasia com uma cachoeira caindo da mesa, repetida em mais um ponto |
| Colinas (scenery.hills) | fundo | todas | sim | Verde suave, transição boa | Manter |
| Floresta de fundo (scenery.forest) | fundo | todas | sim | Mistura pinheiro e folhosa, muda com a estação | Manter |
| Lago e reflexo | fundo | todas | parcial | Lindo, mas a margem é uma linha reta de terra e pedrisco, sem nenhuma planta de beira d'água | Taboas, juncos e vitórias-régias pontuais; no inverno, borda congelada |
| Céu, nuvens, sol, lua | fundo | todas | sim | Neutros | Manter |

## O que está faltando para o mundo parecer mais completo
1. **Vegetação de beira d'água.** O lago domina metade da tela e não tem taboa, junco, capim alto nem planta aquática. É a lacuna de bioma mais visível.
2. **Sub-bosque na mata (Início e Currículo).** Samambaias e tufos de capim alto ao pé dos pinheiros, musgo nas pedras (boulder.0/1). Hoje o chão da mata é igual ao chão da vila.
3. **Neve nos telhados.** A casa, a guilda e a torre ficam com o telhado limpo no inverno enquanto as árvores, o chão e o quadro de avisos estão nevados. Quebra a sensação de estação.
4. **Um detalhe que amarre os prédios.** As jardineiras de flor da casa poderiam aparecer também nas janelas da guilda. A bandeirola azul e amarela da vila também poderia ir na casa e no píer. Isso transforma três estilos em uma vila.
5. **Lenha empilhada ou um pequeno galpão** junto da casa ou da guilda (mais forte no outono e no inverno): reforça "serra fria" sem texto.
6. **Uma segunda nota de fantasia que se repita**, se a mesa/tepui ficar. Sozinha ela parece erro; com uma cachoeira ou outra formação parecida, vira regra.

## Problemas

| # | Gravidade | Onde (cena / sprite) | O que vi | Por que importa | Como corrigir |
|---|---|---|---|---|---|
| 1 | alto | Sobre / landmark.cabin | Cottage de subúrbio americano (clapboard creme, telhado cinza-azulado, molduras brancas) ao lado da guilda enxaimel e da torre de telha cerâmica | É o prédio da "casa do personagem", visto cedo, e é o único de outro país | Chalé alpino ou enxaimel com telha cerâmica; ver mudança 1 |
| 2 | alto | Inverno, todas as áreas / telhados da cabin, guild e tower | Telhados quase sem neve enquanto todo o resto está nevado | A estação "não chega" à vila, só à natureza | Capa de neve de 2 a 4 px no alto de cada água, igual à do quadro de avisos |
| 3 | médio | Sobre / landmark.mailbox | Caixa rural americana vermelha | Par da casa americana; reforça o país errado | Caixa de madeira com telhadinho |
| 4 | médio | Fundo / scenery.cliffs | Mesa de topo chato com faixa verde, isolada entre picos alpinos | Lê como tepui ou ilha flutuante e não se repete | Granito sem topo verde, ou assumir com cachoeira repetida |
| 5 | médio | Sobre e Projetos / guarda | Armadura de placas completa, de batalha | Pula de época (medieval de guerra num mundo século XIX cozy) | Gibão acolchoado azul e amarelo, chapéu de ferro, lança |
| 6 | médio | Jornada / prop.stall | Toldo listrado de feira mais máquina de espresso cromada | Objeto mais moderno da vila; destoa da madeira e cerâmica | Toldo de lona cru ou musgo, bule de cobre, quadro de giz em madeira |
| 7 | médio | Verão / tree.oak.2 e tree.blossom.0 | Copa em guarda-chuva de almofadas chatas, tronco em S: lê como acácia de savana ou bonsai | Puxa para clima quente e seco no meio de pinheiros e neve | Copa de verão mais densa e redonda; diferenciar oak.2 da cerejeira |
| 8 | médio | Entardecer mais neve / pico e cordilheira | A tinta quente apaga a neve: as montanhas viram rocha marrom de deserto | Muda o bioma percebido por causa da luz | Proteger o branco da neve da tinta (no máximo pêssego-claro, nunca marrom) |
| 9 | baixo | Inverno / prop.fountain | Fonte jorrando normalmente com neve em volta | Pequena quebra de estação | Jato congelado ou desligado e pingentes de gelo |
| 10 | baixo | Inverno / dev, Matheus NPC | Sem agasalho; só o herói ganha gorro | Inconsistência entre personagens | Cachecol ou gorro nos NPCs no inverno |
| 11 | baixo | Lago, todas as estações | Margem sem plantas aquáticas | Lacuna de bioma | Taboas e juncos, vitória-régia |
| 12 | baixo | Catálogo / fish.* | Peixes tropicais brasileiros num lago de serra fria | Choque de bioma (mais no nome que no desenho) | Ver mudança 5 |
| 13 | baixo | Catálogo / prop.fence | Segundo desenho de cerca (trilho de rancho) | Se aparecer na vila, divide o estilo | Só fora da vila, ou remover |
| 14 | baixo | Catálogo / prop.billboard | Formato de outdoor moderno | Contraste com quadro de avisos rústico | Moldura de madeira e telhadinho |

## Inventário rápido (coerência)
- **Personagens (4/5):** o herói moderno é proposital e ótimo; o guarda é a peça fora de época; os NPCs precisam de roupa de inverno.
- **Prédios (3,5/5):** guilda, torre e quadro são uma família só (5/5); estátua e fonte combinam (4/5); a casa do Sobre destoa (2/5).
- **Natureza (4/5):** troca sazonal exemplar; carvalho torto e cerejeira no verão puxam para savana; faltam sub-bosque e plantas de margem.
- **Objetos (3,5/5):** lampião, placa e baú são bons; caixa de correio e café puxam para outro lugar.
- **Bichos (4/5):** gato, pardal e borboletas neutros e bons; a lista de peixes destoa do bioma.
- **Fundo (3,5/5):** pico e floresta ótimos; a mesa/tepui é solta; o entardecer com neve apaga a neve.

## Correções em ordem de impacto, por sprite
1. **landmark.cabin (casa do Sobre):** trocar o telhado cinza-azulado por telha cerâmica no mesmo tom da guilda e da torre. Trocar o clapboard horizontal creme por madeira aparente: enxaimel com reboco creme, ou tábua vertical de chalé. Beiral mais largo com mão-francesa de madeira. Molduras de janela em madeira escura no lugar do branco. Manter as jardineiras de flor e a chaminé de tijolo. A porta pode continuar vermelha. Na variante de inverno, capa de neve no telhado.
2. **landmark.guild (guilda mais anexo):** capa de neve nos dois telhados e na trapeira no inverno; jardineiras de flor nas janelas do térreo, iguais às da casa (com laranja no outono e vazias ou nevadas no inverno).
3. **prop.tower (torre de vigia):** capa de neve no telhado piramidal no inverno; o resto fica.
4. **scenery.cliffs (paredões do fundo):** tirar a faixa verde do topo da mesa e quebrar o topo chato em degraus de granito, para ela conversar com as cúpulas e o pico. Se quiser manter a fantasia, adicionar uma cachoeira caindo dela e repetir uma segunda mesa menor em outro trecho.
5. **fish.\* (caderno de pesca, 16):** escolher uma das duas regras. (a) Mundo "serra genérica": trocar tucunaré, pacu, dourado, pintado e piau por peixes de água fria ou de fantasia (truta arco-íris, salvelino, perca, lúcio, carpa-koi, que também conversa com a cerejeira). (b) Assumir "serra brasileira" (pense em vila de serra de imigração, com enxaimel e frio de verdade): manter a lista e adicionar no mundo **araucárias** (silhueta de candelabro, conífera de serra brasileira) junto dos pinheiros, e talvez um **ipê** (amarelo ou rosa) como parente da cerejeira. Assim os peixes brasileiros deixam de ser uma nota isolada e viram o tema. (Opção b é gosto pessoal meu, mas é a que mais amarraria tudo.)
6. **tree.oak.2:** decidir a identidade. Se for carvalho: copa redonda e densa, verde na primavera (não rosa), laranja no outono. Se for cerejeira: renomear e engordar a copa de verão.
7. **tree.blossom.0 (cerejeira):** na variante de verão, copa mais cheia e arredondada, com menos "pratos" horizontais e um verde um pouco mais frio, para não ler como acácia ou bonsai. Primavera, outono e inverno ficam como estão.
8. **landmark.mailbox:** trocar a caixa rural americana com bandeirinha por uma caixinha de madeira com telhadinho cerâmico num poste de madeira; neve no telhadinho no inverno.
9. **Guarda (NPC):** trocar a armadura de placas e o elmo fechado por gibão acolchoado azul com a cruz amarela (mantém o fio heráldico), chapéu de ferro aberto e lança ou alabarda. No inverno, capa ou manto.
10. **prop.stall (barraca de café):** toldo de lona crua ou verde-musgo no lugar do vermelho e branco listrado; bule ou cafeteira de cobre no lugar da máquina de espresso; quadro "CAFÉ" com moldura de madeira. Vendedora com lenço ou touca no lugar do boné. Neve no toldo no inverno.
11. **prop.fountain:** variante de inverno com jato desligado ou congelado, pingentes na borda e bacia com gelo.
12. **NPCs dev e Matheus:** variante de inverno com cachecol ou gorro (o herói já tem, então é só estender a regra).
13. **Novo sprite: plantas de margem** (taboa, junco, vitória-régia), com 4 variantes sazonais (verde, verde, palha, seca com neve), espalhadas na linha d'água das 5 áreas.
14. **Novo sprite: sub-bosque** (samambaia e capim alto), para o pé dos pinheiros em Início e Currículo; mais musgo em prop.boulder.0/1 na primavera e no verão.
15. **scenery.mountains e pico principal:** no ajuste de entardecer e noite, limitar a tinta quente sobre o branco da neve para o pico continuar lendo como neve.
16. **prop.billboard:** moldura de madeira com telhadinho cerâmico, no formato do quadro de avisos.
17. **prop.fence (trilho de rancho):** restringir ao trecho fora da vila ou aposentar.

## Dúvidas
- Não consegui andar livremente com o teclado pela automação (cada tecla dá só um passo), então naveguei pelos atalhos 1 a 5. Pode haver trechos entre áreas, ou no começo e no fim do mapa, que não vi. Foi lá que não encontrei em uso a placa grande (billboard), o banco e a cerca de troncos.
- Não confirmei se borboletas e pardais somem no inverno.
- Não vi o caderno de pesca dentro do jogo (pesca real); avaliei os 16 peixes pelo catálogo.
- Neblina, ventania e o amanhecer não foram testados em todas as estações; olhei chuva à noite (verão) e neve ao entardecer (inverno).
