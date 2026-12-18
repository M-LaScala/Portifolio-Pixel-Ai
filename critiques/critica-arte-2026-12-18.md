# Crítica de arte — 2026-12-18

Site avaliado: https://www.matheuslascala.com.br (produção). Viewport principal 1024x768 e depois 920x889 (o painel mudou de tamanho no meio da sessão); celular em 375x812.

## Veredito em uma frase
É um mundo de pixel art lateral bonito e coeso de dia, com paleta sazonal bem resolvida e uma interface que conversa com o cenário. Ele perde nível em três pontos: a luz noturna, a passagem de inverno, que ficou pela metade, e a pouca animação dos NPCs.

## Nota geral: 7/10
(coerência de estilo 7 · paleta 8 · leitura 7 · luz 5 · animação 6 · acabamento 7 · interface 7 · celular 5)

## Primeira impressão
A cena de abertura (fogueira na floresta, à noite e com chuva no meu primeiro acesso) se lê bem. O olho vai direto para a fogueira e para os dois guarda-chuvas amarelos, que são o único ponto quente e saturado do quadro, e esse contraste de temperatura funciona. Os personagens se separam do fundo pelo contorno escuro e pelo valor mais claro. De dia, a composição em camadas (pico nevado, penhascos, floresta de fundo, árvores do plano médio, cerca, chão e reflexo na água) "vende" a cena logo de cara. O ponto fraco da composição é o terço superior: de noite, o céu escuro e vazio pesa, e no celular céu e reflexo ocupam quase toda a tela.

## Direção de arte percebida
Side-scroller com cara de RPG aconchegante ("cozy"), na linha Stardew Valley / Terraria / Owlboy. Os prédios ficam em 3/4 frontal e os personagens são chibi com cerca de 28 px de altura, contorno escuro e sombreamento em 2–3 tons. A paleta é naturalista e muda por estação: verde-primavera com cerejeiras rosa, laranja e vermelho no outono, azul-acinzentado frio no inverno. A luz vem de cima, sem direção forte. A interface usa pergaminho creme com moldura marrom e chanfro em pixel. Essa é a régua.

## O que está bom (manter)
- **Profundidade por camadas.** Pico nevado, maciço rochoso, floresta escura de fundo, árvores do plano médio, cerca e faixa de terra com pedrinhas formam 5–6 planos com valor caindo para o fundo (perspectiva atmosférica correta). Fica bem claro nas áreas Início e Currículo, de dia.
- **Paleta sazonal coerente.** Cada estação troca a folhagem (cerejeira rosa, carvalho verde, carvalho laranja e vermelho, carvalho sem folhas), adiciona objetos próprios (abóboras e montes de folhas no outono, boneco de neve no inverno, girassol no verão) e muda a temperatura do céu. Os tons não brigam entre si e não há cor de debug nem magenta.
- **Contorno seletivo na folhagem.** As copas usam contorno verde-escuro, não preto, e os prédios usam marrom ou cinza-escuro. Isso mantém a leitura sem deixar a cena com cara de "adesivo".
- **Reflexo na água.** Espelha a cena inteira e, na tempestade, ganha distorção em ondas com deslocamento em degraus de pixel. É o efeito mais sofisticado do site e respeita a grade.
- **Variações do herói por clima.** Gorro vermelho no inverno e guarda-chuva amarelo na chuva, ambos com sprites próprios (hero.rain-idle, hero.rain-walk). Isso dá vida ao sistema de clima.
- **Interface em linguagem de mundo.** Painéis de pergaminho, barra de atalhos com ícones (fogueira, casa, estátua, espada, baú) desenhados na mesma escala de pixel do mundo, almanaque com ícones de estação, hora e clima legíveis. A barra de baixo lembra a hotbar de um RPG de verdade.
- **Escala inteira e nitidez.** No desktop não vi filtragem bilinear nem pixel de tamanho diferente dentro da cena do mundo. As bordas ficam limpas.
- **Peças de destaque.** A casa do "Sobre" (lambris, telhado em escamas, jardineiras), a barraca do café com toldo listrado, a torre de vigia e a fonte com arcos de água. Têm bom nível de detalhe sem poluir.
- **Peixes do caderno de pesca.** Os 16 sprites seguem o mesmo contorno e o mesmo sombreamento, e o "rei do rio" de coroa se destaca de propósito, pela saturação.

## Problemas

| # | Gravidade | Onde (cena / sprite) | O que vi | Por que importa | Como corrigir |
|---|---|---|---|---|---|
| 1 | Alto | Céu noturno: Início (noite + chuva) e Sobre (outono noite) / scenery.moon | A lua e o halo estão desenhados **na frente** da encosta do pico principal: o disco cobre a silhueta da montanha. | Inverte a profundidade. A lua fica "colada" no primeiro plano do fundo e quebra a ilusão de parallax que o resto da cena constrói tão bem. | Desenhar a lua na camada do céu, atrás das montanhas, ou limitar a altura mínima dela para ficar sempre acima do pico. |
| 2 | Alto | Inverno, em todas as áreas: casa do Sobre, torre de vigia, guilda, café, pinheiros (tree.pine no catálogo) | Neve caindo, mas sem neve nos telhados (telha vermelha limpa), no toldo do café, nos pinheiros e na torre. Ao mesmo tempo, caixa de correio, ponte e carvalhos sem folhas **têm** acúmulo branco. | O inverno parece uma camada de partículas por cima do verão. A mistura de peças com e sem neve denuncia que a variação ficou pela metade. | Criar a versão de inverno de cada prédio e pinheiro: tampa de neve de 2–3 px nas águas do telhado, nas camadas do pinheiro, no toldo e no topo de postes e cercas. Usar o mesmo branco-azulado da caixa de correio. |
| 3 | Alto | Casa do Sobre à noite e ao entardecer (outono e inverno) | A fachada inteira fica num creme claro e uniforme, como se fosse dia, enquanto árvores, cerca e chão ao redor escurecem. De dia (primavera, céu limpo) as janelas brilham amarelo ao meio-dia. | O sprite parece imune à iluminação global: lê como "colado" na noite. As janelas acesas ao sol de meio-dia tiram o peso da luz noturna. | Aplicar o tom da noite na parede também. Deixar acesas só as janelas e um cone de luz da varanda em 2–3 faixas. De dia, janelas em tom de vidro, sem emissão. |
| 4 | Médio | Postes (prop.lamp), fogueira do Início, janelas | Os postes acesos não projetam poça de luz no chão nem halo. A fogueira, ao entardecer, mal ilumina os dois personagens ao lado (sem luz de contorno no lado virado para o fogo). A exceção boa é a luz da varanda na tempestade, que ilumina o chão. | De noite, a cena depende de luz para ter foco. Sem as fontes iluminarem o entorno, a noite fica só "mais escura" em vez de "iluminada por lampiões". | Luz aditiva em faixas (2–3 anéis com dithering) em volta de cada fonte, elipse de luz no chão abaixo dos postes e 1 px de luz de contorno laranja nos personagens a menos de ~40 px da fogueira. |
| 5 | Médio | Clima: Neblina (outono, noite e amanhecer) e Ventania (inverno, entardecer) | Com Neblina selecionada não vi névoa nenhuma. Com Ventania não vi sinal visível de vento (folhas, inclinação, partículas horizontais). | O almanaque promete climas que não aparecem na tela, e o visitante acha que não funcionou. | Neblina: 2 faixas horizontais semitransparentes em degraus (não gradiente suave) à altura do chão e da copa, com parallax lento. Ventania: partículas horizontais rápidas, folhas ou flocos em diagonal e ondulação nas copas. |
| 6 | Médio | Verão, noite e tempestade | Lua cheia nítida, com halo limpo, em céu de tempestade. | Incoerência de clima: tempestade com lua aberta tira o drama da cena. | Na chuva e na tempestade, esconder a lua ou cobri-la com nuvens densas e tirar as estrelas. Na tempestade, um relâmpago ocasional (1 quadro de céu claro) daria impacto. |
| 7 | Médio | NPCs: npc.guard, npc.vendor, npc.dev, npc.dev-rain (1 quadro cada) | Cavaleiro, vendedora do café e o dev de óculos ficam totalmente parados, enquanto herói, gato, fogo, fonte e sol animam. Na tempestade, guarda e vendedora ficam na chuva sem reação. | Personagem 100% estático em mundo animado parece recorte de papel. É o que mais denuncia "cenário" em vez de "vila viva". | Idle de 2–4 quadros: respiração com 1 px de sobe e desce no tronco, piscada a cada ~3 s, a vendedora limpando o balcão. Variante de chuva com capuz ou toldo para os NPCs de rua. |
| 8 | Médio | hero.walk (catálogo, 8 quadros) | O volume do torso e da mochila muda entre quadros: alguns têm o moletom visivelmente mais largo, e o contorno do cabelo muda de forma. | Gera "fervura" (boiling) no ciclo, e o personagem parece pulsar enquanto anda. | Fixar cabeça e tronco como base comum e animar só pernas, braços e 1 px de sobe e desce. Conferir em papel vegetal (onion skin) quadro a quadro. |
| 9 | Médio | Pesca na ponte (Currículo) | A linha é traçada em 1 pixel de tela, uma resolução bem mais fina que a grade da arte (cerca de 3 px de tela por pixel de arte), e sai tracejada em degraus. Ela cruza o deck e o guarda-corpo da ponte pela frente até a boia. Com a vara parada, a linha vira um fio branco puro e reto. | É o único elemento do mundo fora da grade de pixel, e o branco puro chama mais atenção que o próprio herói. | Desenhar a linha na grade da arte (1 px de arte), em cinza-claro dessaturado, saindo da ponta da vara e caindo **depois** da borda do deck. Se a linha passar atrás do guarda-corpo, ocultar o trecho. |
| 10 | Médio | Identidade dos personagens: HUD, Ficha do personagem, cena do Início | O avatar do HUD e o retrato da Ficha mostram um personagem de jaqueta verde com mochila (o NPC "Matheus"), mas o herói jogável usa moletom roxo, e o ícone do cabeçalho da Ficha é o roxo. Os dois têm a mesma silhueta (cabelo castanho, mesma altura, mochila) e só diferem na cor da roupa. No inverno os dois usam gorro vermelho. | Na tela pequena, os dois personagens não se distinguem, e a interface usa ora um, ora outro como "rosto" do site. | Diferenciar a silhueta (corte de cabelo, chapéu, óculos, postura) e definir um único personagem para avatar, retrato e ícone. Gorros de inverno em cores diferentes. |
| 11 | Médio | Celular (375x812) | O mundo jogável vira uma faixa de cerca de 90 px de altura (y≈430–520), com personagens de ~25 px. Céu e reflexo ocupam ~85% da tela. | A arte "sobrevive" nítida, mas vira miniatura, e os detalhes que fazem a qualidade do site somem. | Em retrato, escalar o mundo para o próximo múltiplo inteiro e cortar na horizontal com a câmera seguindo o herói, ou reduzir o reflexo para ~1/3 e baixar o horizonte. |
| 12 | Baixo | scenery.mountains (catálogo) | A faixa de montanhas é visivelmente espelhada: as metades esquerda e direita são a mesma silhueta invertida. | Repetição espelhada é fácil de notar em faixas largas e tira naturalidade. | Desenhar a segunda metade com outra silhueta, ou alternar 2–3 módulos de montanha. |
| 13 | Baixo | scenery.cloud (7 variantes) | As 7 nuvens têm praticamente a mesma silhueta (3–4 lóbulos em cúpula sobre base reta), só mudam de largura. | No céu aberto, a repetição fica evidente. | Variar o formato: cirros alongados, nuvens baixas achatadas e uma grande com base sombreada. |
| 14 | Baixo | Pinheiros de fundo no inverno | A neve nos pinheiros de fundo aparece como pontilhado aleatório de 1 px sobre o verde, parecendo estática ou sal, não neve acumulada. | Ruído de alta frequência no fundo compete com o primeiro plano. | Neve em grumos no topo de cada camada de galho, com cor mais escura que a neve do primeiro plano (perspectiva atmosférica). |
| 15 | Baixo | Inverno ao entardecer | O tom global marrom-arroxeado do entardecer apaga a neve das montanhas: o pico nevado do dia vira rocha marrom. | O inverno perde o seu marcador mais forte, que é o pico branco. | Na tinta do entardecer, preservar as altas luzes ou recolorir a neve para rosa-claro em vez de multiplicá-la. |
| 16 | Baixo | Troféu dourado no tronco (árvore ao lado da casa do Sobre, árvore à esquerda da ponte) | Taça dourada brilhando presa no meio do tronco, sem galho nem prego, e sem sombra. | Lê como ícone de interface colado na cena (elemento flutuando). | Pendurar num galho com fio, ou apoiá-la numa forquilha com 1 px de sombra. Um brilho de 2 quadros ajudaria a mostrar que é colecionável. |
| 17 | Baixo | Toast de conquista, painel do Currículo | "Conquista desbloqueada · Explorador" cobre o título do painel ("...esouro"). | Sobreposição de interface sobre interface fica desleixada. | Toasts no canto oposto ao painel ou numa fila abaixo da barra superior. |
| 18 | Baixo | Balões de fala dos NPCs (janela estreita) | O balão do café sai cortado pela borda direita ("Pão de quei…"). | Corte de elemento de interface. | Prender o balão dentro da viewport e inverter a "cauda" quando necessário. |
| 19 | Baixo | Tipografia | Pelo menos 4 famílias pixel: título com sombra 3D (tela inicial e HUD), cabeçalho bold monoespaçado (CONTROLES, ALMANAQUE), corpo fino arredondado (diálogos) e o "PRESSIONE QUALQUER TECLA" com outro desenho. | Fontes demais diluem a identidade. Parte disso é gosto, mas título e "pressione" vizinhos com desenhos diferentes na tela inicial destoam. | Ficar com 2 fontes: display para títulos e uma de corpo. Os cabeçalhos podem ser a de corpo em caixa alta. |
| 20 | Baixo | Ilustrações dentro dos painéis (baú do Tesouro, retrato da Ficha) | Usam um pixel de tela maior que o do mundo (o baú do painel tem cerca do dobro do tamanho de pixel do baú na cena). | Convenção aceitável de interface, mas, ao lado da cena, mostra duas resoluções convivendo. | Opcional: manter um tamanho de pixel fixo para todas as ilustrações de painel (por exemplo, 2x o do mundo) e usar sempre o mesmo. |
| 21 | Baixo | Configurações > Geral | O checkbox desmarcado é um quadrado escuro cheio e parece marcado. | Leitura de estado errada no componente visual. | Desmarcado: quadrado vazado com borda de 1 px de arte. Marcado: preenchido com "check" em pixel. |

## Inventário rápido

**Personagens (3/5)**
- Herói (moletom roxo): 4/5. Silhueta clara e boas variantes (chuva, gorro, pulo, olhar para cima e para baixo). O ciclo de caminhada "ferve" no torso.
- Retrato "Matheus" (jaqueta verde): 3/5. Bem desenhado, mas confunde a identidade com o herói.

**NPCs (2/5)**
- Cavaleiro guarda: 3/5. Lê bem (elmo, pluma vermelha, cruz no peito), mas totalmente estático.
- Vendedora do café: 2/5. Parada e pequena dentro da barraca.
- Dev de óculos: 3/5. Boa silhueta, estático.
- Gato preto e branco: 4/5. Anda e dá vida à cena.

**Prédios (4/5)**
- Casa do Sobre: 4/5. A melhor peça de arquitetura. Perde ponto pela fachada emissiva à noite e pelo telhado sem neve.
- Guilda / quadro de missões (Projetos): 4/5. Enxaimel e janelas bem resolvidos.
- Torre de vigia: 4/5. Estrutura de madeira crível. Sem neve no inverno.
- Barraca do café: 4/5. Toldo e lettering pixel "CAFE" ótimos.
- Estátua da Jornada: 4/5. Pátina verde convincente.
- Ponte: 4/5. Tem variante de neve, ao contrário das outras peças.

**Natureza (4/5)**
- Carvalhos (4 estações): 5/5. As variações sazonais são o ponto alto do site.
- Cerejeiras: 4/5. Rosa bem dosado.
- Pinheiros: 3/5. Bons, mas sem variante de neve, e o pontilhado de neve no fundo é ruidoso.
- Montanhas e penhascos: 3/5. Belos no valor, mas faixa espelhada.
- Nuvens: 2/5. Repetitivas.

**Objetos (4/5)**
- Fonte: 4/5. Arcos de água finos e animados. A ponta do jato lembra um ícone de seta.
- Baú enterrado: 4/5. Boa ideia de emergir do chão.
- Postes: 3/5. Sem luz projetada.
- Caixa de correio, abóboras, boneco de neve, girassol: 4/5.
- Troféus nas árvores: 2/5. Flutuando.

**Efeitos (3/5)**
- Reflexo com ondulação: 5/5.
- Chuva: 4/5. Gotas em traço vertical, densidade boa.
- Neve: 3/5. Flocos ok, falta acúmulo.
- Fogo da fogueira: 4/5. Quadros variados, mas ilumina pouco.
- Neblina e ventania: 1/5. Não perceptíveis.
- Linha de pesca: 2/5. Fora da grade.

**Interface (4/5)**
- Barra de atalhos e ícones: 5/5.
- Painéis de pergaminho: 4/5.
- Almanaque: 4/5.
- Tipografia: 3/5. Fontes demais.
- Toasts e balões: 3/5. Sobreposições e cortes.

## As 5 mudanças que mais elevariam a arte
1. **Passada de luz noturna:** lua atrás das montanhas e oculta na chuva e na tempestade, fachadas que escurecem com a noite, poças de luz em postes, janelas e fogueira, e luz de contorno nos personagens perto do fogo. A noite é metade das combinações do almanaque e hoje é o ponto mais fraco.
2. **Passada de inverno completa:** tampas de neve em todos os telhados, pinheiros, toldo, torre e cercas, e neve preservada nas montanhas sob a tinta do entardecer. O sistema de estações é o diferencial do site e está incompleto justamente na estação mais visual.
3. **Vida nos NPCs e limpeza do ciclo de caminhada:** idle de 2–4 quadros para guarda, vendedora e dev, e travar o volume do tronco no walk do herói.
4. **Composição no celular:** mundo maior, em escala inteira, com câmera seguindo o herói e menos céu e reflexo.
5. **Climas que aparecem e coerência de grade:** neblina e ventania visíveis, e a linha de pesca redesenhada na grade de pixel da arte. Junto, definir um único personagem como "rosto" do site.

## Dúvidas
- **Fase de tensão da pesca:** consegui lançar a linha, ver o aviso de fisgada ("Fisgou! Aperte agora!") e o caderno de pesca, mas a janela de reação é curta demais para a latência da minha automação. Não vi a barra ou animação de tensão nem o peixe fisgado na tela.
- **NPC "Matheus" (jaqueta verde):** aparece ao lado da fogueira em algumas combinações e some em outras (primavera, dia, céu limpo). Não sei se ele passeia pelo mapa ou se é um sumiço condicional. Não classifiquei como problema.
- **Animação de caminhada no mundo:** o movimento por teclado na automação andava só alguns pixels por toque, então avaliei o ciclo pelos quadros do catálogo de sprites, não pelo timing em jogo.
- **Relâmpago na tempestade e animação da chuva no chão (respingos):** não observei. Podem existir com frequência baixa.
- **Viewport:** o painel do navegador mudou de 1024x768 para 920x889 no meio da sessão (uma vista estreita de ~488 px também apareceu de passagem). As observações de escala no desktop valem para essas larguras.
- **Som e música:** fora do escopo e não testados.
