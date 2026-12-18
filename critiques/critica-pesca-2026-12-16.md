# Crítica do minigame de pesca — 2026-12-16

Site: https://www.matheuslascala.com.br (produção). Visitante sem contexto: só sabia que "existe uma pescaria no mundo".

## Veredito em uma frase
A pesca é charmosa e bem embalada (caderno com 16 silhuetas e dicas de estação/clima, mensagens de erro claras), mas é difícil de achar, as regras só aparecem aos pedaços, a janela da fisgada é curta e ela fica isolada do resto do site: quem não é jogador desiste antes do primeiro peixe.

## Nota geral: 6/10  (descoberta 4 · regras e feedback 6 · sensação 5 · arte 7 · textos 8 · coleção 7 · celular 6)

Aviso de honestidade: **não consegui pegar nenhum peixe**. Parte disso é limitação minha. Minhas ferramentas não conseguem *segurar* uma tecla nem o botão do mouse, e entre ver a tela e reagir eu levo de 1 a 3 s. Por isso, a fase "segure para puxar" não foi avaliada de forma justa. Tudo o que digo sobre essa fase vem do que vi na tela, não de ter jogado bem.

## Primeira impressão (10 s)
- Tela de título "Matheus La Scala · Desenvolvedor Back-end · C# / .NET", com "GERANDO MUNDO" e depois "TOQUE PARA COMEÇAR". Fica claro que é o portfólio de um dev back-end em forma de jogo pixel. "Toque" num desktop soa como texto de celular.
- O primeiro clique em "Toque para começar" só destacou o botão. O mundo apareceu cerca de 2 s depois, sem nenhum indicador. Achei que o clique não tinha pegado.
- Já no mundo: acampamento de outono, dois personagens, uma fogueira e um lago com reflexo ocupando a metade de baixo da tela. **Nada indica que dá para pescar.** O lago é lindo, mas é só decoração: clicar na água não faz nada além de mover a câmera.
- Eu ficaria (a arte segura), mas sem saber que existe pesca nunca a procuraria.

## Diário da visita
- **~0:00** Tela de título; 1º clique sem efeito visível; o mundo entra ~2 s depois.
- **~0:20** O diálogo do Matheus abre e eu fecho. Clico no lago: nada.
- **~0:40** Seta → 30 vezes: o personagem quase não sai do lugar (só ganhei a conquista "Primeiros passos"). Passo a clicar no chão à direita; cada clique anda mais ou menos uma tela, devagar.
- **~1:30–3:00** Passo por torre, casa "Sobre", "Contato", vendedor, estátua "Jornada", fonte, prédio "Projetos". Nada fala de pesca.
- **~3:00** Aparece a placa "**Ponte**" na borda direita. Era o primeiro sinal de água "usável". Clico nela.
- **~3:30** Na ponte aparece "**Pescar · Ponte de pesca**", com uma vara encostada no corrimão. **Achei.** Foram uns 3,5 min e 9 cliques de caminhada.
- **~3:40** Clico no rótulo "Pescar · Ponte de pesca": **nada**. Aperto **E** por intuição e o personagem lança a linha na hora: "Espere a boia afundar…". (Mais tarde descobri que clicar nas tábuas da ponte também entra no modo pesca, mas o rótulo não responde.)
- **~4:00** Aparece "Fisgou! Aperte agora!" e some antes de eu reagir. Volta para "Lançar a linha · Toque e segure a tela". Não aparece nenhuma explicação de que perdi.
- **~4:30** Numa outra tentativa, aperto Espaço e fisgo (meio por sorte). Surge "Segure para puxar · solte se a linha esticar", com uma barra vertical verde ao lado do personagem. Sem conseguir segurar, levo "**A linha afrouxou e ele fugiu.**" em ~2 s.
- **~5:00** Apertar cedo dá "**Cedo demais! O peixe fugiu.**"; não reagir dá "**Ele escapou…**". As mensagens de derrota são claras.
- **~6:00** Medi a fisgada tirando prints a cada ~1 s: ela chegou entre ~2 e ~8 s depois do lançamento e **ficou visível por cerca de 1 s**.
- **~7:00** Clico em "Caderno". **O primeiro clique não abriu**; o segundo abriu (URL `/fishing`), mas o clique **passou para o mundo**: o personagem saiu andando da ponte e a pesca terminou.
- **~7:30** Caderno: "0 de 16 registrados", silhuetas cinza com "???" e dicas ("Primavera · Chuva · Tempestade", "Outono · Entardecer · Noite", "Qualquer época" para bota, tábua e patinho…). Botão "IR PESCAR" no fim: leva direto à ponte. Ótimo atalho.
- **~8:00–12:00** Mais ~12 lançamentos (Espaço, E e clique no céu). Fisguei mais umas 3 vezes. Apertar Espaço repetido (100 vezes) segura a barra por um instante, mas a linha sempre afrouxa. **0 peixes.**
- **~12:30** Celular (375×812): a cena recarregou com chuva. Foram ~10 toques até a ponte, e o rótulo "Por…" aparece cortado na borda. Pisar na ponte já abre "Lançar a linha". O personagem **pesca segurando o guarda-chuva**: a linha sai do cabo do guarda-chuva e a vara não aparece na mão. Mais 3 tentativas, com os mesmos resultados. O caderno no celular fica bom: 2 colunas, legível.
- **~15:00** De volta ao desktop. A estação mudou sozinha para **Inverno** (antes era Outono). Clico no widget de clima: o **Almanaque** abre só depois de alguns segundos e sem nenhum sinal de carregamento (cliquei 2–3 vezes achando que estava quebrado). Ele explica que o mundo sorteia estação, hora e clima a cada visita e deixa o visitante escolher. **É a peça que faltava para a coleção, e o caderno não fala dele.**
- Console: **nenhuma mensagem** (nem erro, nem aviso) durante toda a sessão.

## O que está bom (manter)
- **O caderno de pesca.** 16 silhuetas com dica de condição ("Inverno · Neve · Nevasca", "Noite") dão um objetivo claro de coleção e de volta. Misturar lixo (bota, tábua, patinho) com peixes é um toque bem-humorado. Ele tem URL própria (`/fishing`) e o botão "IR PESCAR" teletransporta para a ponte.
- **Mensagens de derrota distintas e claras:** "Cedo demais!", "Ele escapou…", "A linha afrouxou e ele fugiu." Cada uma ensina um erro diferente. O texto é curto, no tom certo e sem erros de português.
- **Instrução da fase de briga:** "Segure para puxar · solte se a linha esticar" explica a mecânica em uma linha, e a barra vertical dá feedback ao vivo.
- **Pesca dentro do mundo**, sem trocar de tela: o personagem lança da ponte, a linha e a boia estão na cena e o resto continua vivo atrás (folhas caindo, chuva).
- **Almanaque + clima sorteado:** a ideia de "brincar de meteorologista" para destravar peixes é muito boa.
- Botões "Caderno" e "Sair" sempre visíveis durante a pesca: dá para sair a qualquer momento.
- Console limpo.

## Problemas

| # | Gravidade | Área | O que vi | Por que importa | Sugestão |
|---|---|---|---|---|---|
| 1 | Alto | Descoberta | A ponte fica ~9 cliques à direita do início, depois de todas as áreas do portfólio. Nada no começo (diálogo, painel de controles, HUD) cita a pesca. O lago na tela inicial não reage ao clique. | Quem não sabe que existe pesca não acha; quem sabe leva ~3,5 min. | Citar a pesca no diálogo inicial ou no painel de controles ("Tem uma ponte de pesca no fim da vila"); fazer o lago da tela inicial dar uma dica ao clique; mostrar o ícone de pesca no HUD depois da 1ª visita. |
| 2 | Alto | Controles | O rótulo "Pescar · Ponte de pesca" não responde ao clique. Só **E** (não divulgado), Espaço ou clicar nas tábuas funcionam. No desktop, a instrução diz "Toque e segure a tela". | No desktop, a instrução está errada e o atalho de teclado é invisível. Travei aqui. | Tornar o rótulo clicável. No desktop, escrever "Clique ou [Espaço] para lançar / segure para puxar"; no celular, manter "Toque". |
| 3 | Alto | Regras / dificuldade | A fisgada fica visível ~1 s, e o sinal é **só texto** no painel do topo ("Fisgou! Aperte agora!"). A boia fica atrás das tábuas da ponte e é pequena demais para ver afundar. | A instrução "Espere a boia afundar" manda olhar a boia, mas não dá para vê-la. A janela curta pune quem está lendo o painel. | Mostrar um "!" grande sobre o personagem, um splash e um tremor da boia; posicionar a boia fora da ponte; aumentar a janela para ~1,5–2 s ou crescer devagar com o número de acertos. |
| 4 | Alto | Interface | O clique em "Caderno" vaza para o mundo: o personagem sai andando da ponte e a sessão de pesca termina. Na 1ª vez, o primeiro clique nem abriu o caderno. | Perder a sessão ao consultar a coleção é frustrante e parece bug. | Impedir que o clique nos botões do painel chegue ao canvas; ao fechar o caderno, voltar ao estado de pesca. |
| 5 | Médio | Coleção | O caderno diz que estação, hora e clima mudam os peixes, mas **não diz que o visitante pode escolher** isso no Almanaque. Eu só descobri o Almanaque por acaso, e ele abre com atraso e sem sinal de carregamento. | Sem isso, completar a coleção depende de recarregar e torcer. É o melhor gancho de "voltar a jogar", e está escondido. | No caderno: "Mude estação e clima no Almanaque" com um link. No Almanaque: feedback imediato ao clicar. |
| 6 | Médio | Arte | No celular, com chuva, o personagem pesca **segurando o guarda-chuva**: a linha sai do cabo e a vara não aparece na mão. | Quebra a ilusão; parece inacabado. | Com chuva, trocar para "vara + capa de chuva" ou guardar o guarda-chuva ao pescar. |
| 7 | Médio | Fluxo | Depois do E, a linha é lançada direto. Depois de uma derrota, aparece "Lançar a linha" e é preciso mais um toque. Quem aperta Espaço depois de perder relança sem querer, porque o mesmo botão serve para tudo. | Ritmo confuso; não fica claro em que estado se está. | Mostrar o resultado por ~1,5 s com o botão desabilitado e depois "Lançar de novo" explícito. |
| 8 | Médio | Sensação | Entre lançar e fisgar há uma espera aleatória (~2–8 s) sem nada acontecendo (sem peixe rondando, sem tremidinhas falsas). | A espera fica morta; não cria expectativa. | Adicionar 1–2 "beliscadas" falsas antes da fisgada real (ensina a ter paciência) e mostrar sombras de peixe passando perto. |
| 9 | Baixo | Interface | Na ponte aparecem dois rótulos sobrepostos ("Ponte de pesca" e "Pescar · Ponte de pesca"). No celular, a placa "Ponte" aparece cortada ("Por…") na borda. | Poluição visual. | Um único rótulo; manter os rótulos dentro da área visível. |
| 10 | Baixo | Celular | Ir do início até a ponte leva ~10 toques. O HUD do celular esconde estação e clima (só aparece um ícone de folha). | No celular, o clima importa para a pesca e não aparece. | Atalho "Ponte de pesca" no menu ou no caderno; no celular, mostrar estação e clima ao abrir o caderno. |
| 11 | Baixo | Acessibilidade | O estado da pesca está no DOM como texto ("Lançar a linha"), mas nada indica que seja anunciado como região viva. A mecânica de *segurar* não tem alternativa (alternar com um toque, por exemplo). | Leitores de tela e pessoas com dificuldade motora ficam de fora. | `aria-live="polite"` no painel de estado; opção "toque para alternar puxar/soltar" nas configurações. |
| 12 | Baixo | Feedback | "Toque para começar" no desktop e o atraso de ~2 s sem indicador depois do clique. | Primeiro contato com cara de travado. | "Clique para começar" no desktop e uma animação imediata ao clicar. |

## As 5 mudanças que mais melhorariam a pesca
1. **Corrigir a instrução e os controles no desktop**: rótulo clicável e texto "Clique ou Espaço para lançar · segure para puxar" (sem "toque" no desktop). Esse é o maior ponto de travamento.
2. **Sinal de fisgada impossível de perder**: "!" sobre o personagem, splash e tremor da boia visíveis fora da ponte, com uma janela um pouco maior. Hoje o jogo pede para olhar uma boia que não se vê.
3. **Impedir o clique de vazar do painel para o mundo** (caderno, sair) e voltar à pesca depois de fechar o caderno.
4. **Ligar o caderno ao Almanaque** ("Mude estação/clima aqui") e dar feedback imediato ao abri-lo. Isso transforma a coleção em algo que dá para buscar, em vez de depender de sorte.
5. **Tornar a pesca encontrável sem atrapalhar o portfólio**: uma linha no diálogo inicial ou no painel de controles e um atalho no caderno/menu. Quem quer pescar acha; quem quer o currículo não é desviado.

## Encaixe no portfólio
A pesca não atrapalha quem veio pelo profissional, porque fica no fim do mapa, depois de Sobre/Contato/Jornada/Projetos/Currículo. Também mostra algo concreto sobre o autor: cuidado com polimento (estados, mensagens, coleção, clima). Para um recrutador com 2 minutos, ela é invisível, e tudo bem. O risco é o contrário: quem a encontra e falha seguidas vezes sem entender por quê sai com a impressão de "joguinho frustrante" em vez de "dev caprichoso". Corrigir 1–3 acima é o que transforma a pesca de curiosidade escondida em vitrine.

## Perguntas que ficaram sem resposta
- O que acontece quando se pega um peixe? Aparece um cartão com nome e descrição? O caderno atualiza na hora? (Não cheguei a pegar nenhum.)
- Quanto tempo dura a briga, e o que faz o peixe "esticar" a linha? A barra verde tem zona-alvo ou é só um medidor?
- Peixes raros são mais difíceis? Existe alguma recompensa (conquista, item) por completar o caderno?
- O progresso do caderno fica salvo entre visitas?
- O peixe de "Noite" e os de condições específicas exigem usar o Almanaque, ou recarregar até sortear?
- Existe atalho de teclado para abrir o caderno fora da ponte?
