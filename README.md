# Portfólio Pixel · Matheus La Scala

Portfólio em pixel art que funciona como um pequeno jogo: um vilarejo à beira de um lago com
**estação, hora do dia e clima sorteados a cada visita**. As páginas (Início, Sobre, Carreira,
Contato e Currículo) são lugares do mundo; navegar faz o herói caminhar até eles.

- Angular 21 (standalone, signals, zoneless), sem bibliotecas de UI
- Mundo em `<canvas>` com resolução baixa ampliada sem suavização (pixel perfeito)
- Português e inglês (troca em tempo real, sem recarregar)
- Responsivo: painel lateral no desktop e painel inferior expansível em celular e tablet
- Publicação no GitHub Pages (workflow incluso)

## Rodando

```powershell
npm install
npm start          # http://localhost:4200
npm test           # testes unitários (Vitest)
npm run build      # build de produção em dist/portifolio-pixel/browser
npm run build:gh   # build do GitHub Pages (domínio próprio, na raiz) + 404.html + .nojekyll
```

> Usa Angular 21 porque o Angular 22 exige Node ≥ 24.15. Ao atualizar o Node, dá para migrar com
> `npx ng update @angular/core @angular/cli`.

## Publicando no GitHub Pages

O workflow `.github/workflows/deploy.yml` roda testes e build e publica a cada push na `main`.
No repositório: **Settings → Pages → Source: GitHub Actions**. O site usa o domínio próprio
`www.matheuslascala.com.br` (arquivo `public/CNAME`), então é publicado na raiz (`base-href` `/`).
O `404.html` é uma cópia do `index.html`, para que links diretos como `/career` funcionem no Pages.

## Como o mundo funciona

| Pasta | O que tem |
| --- | --- |
| `src/app/core/atmosphere` | Sorteio de estação/hora/clima (nunca repete a visita anterior), combinações válidas |
| `src/app/core/content/identity.content.ts` | **Informações globais**: nome, cargo, e-mail e links. Mudou aqui, muda no site todo |
| `src/app/core/content/profile.content.ts` | **Todo o conteúdo do currículo** por seção (sobre, jornada, formação, projetos, skills, números) |
| `src/app/core/i18n/dictionaries` | Textos `pt.ts` e `en.ts`, separados por seção (o `en.ts` é tipado a partir do `pt.ts`; chave faltando = erro de compilação) |
| `src/app/game/engine` | Utilidades: cores, ruído, `PixelImage` |
| `src/app/game/sprites` | Sprites, paletas por estação, registro e overrides em PNG |
| `src/app/game/world` | Motor do mundo: céu, terreno, partículas, herói, criaturas, iluminação, reflexo no lago |
| `src/app/layout` | HUD, hotbar, janela das páginas, almanaque, conquistas, tela de boot |
| `src/app/pages` | Uma pasta por página |

### Onde mudar um texto

- **Nome, cargo, e-mail, links:** só em `identity.content.ts`. Nos textos, use `{{name}}`, `{{firstName}}`,
  `{{lastName}}`, `{{role}}` ou `{{headline}}` em vez de escrever o valor; eles são trocados sozinhos.
  Única exceção: o `<title>` e as meta tags do `src/index.html`, lidos pelos buscadores antes do site carregar.
- **Experiências, projetos, formação, skills, idiomas:** `profile.content.ts`, já em PT e EN lado a lado.
- **Textos da interface de cada tela** (início, sobre, jornada, projetos, contato, currículo, conquistas...):
  a seção de mesmo nome em `pt.ts` e em `en.ts`.

Posições dos lugares e do cenário ficam em `src/app/game/world/layout.ts`; cores de céu, névoa e luz
por hora e clima ficam em `src/app/game/world/mood.ts`.

## Editando ou redesenhando sprites

**Catálogo:** `src/app/game/sprites/catalog.ts` diz qual sprite cada parte do jogo usa: o jogador, o
Matheus, os acessórios de clima, cada lugar do mapa, os bichos, os objetos, as árvores e os ícones da
interface. Todo o código pede os desenhos por ele, então trocar uma entrada ali troca aquele desenho no
site inteiro (por exemplo `places.about: 'landmark.cabin'` ou `icons.close: 'icon.close'`). A lista com
todos os ids e a prévia de cada um fica no site, em **Configurações → Sprites**.

Para redesenhar um sprite, há três caminhos, do mais rápido ao mais livre:

1. **Editar o mapa de pixels no código.** Os sprites desenhados à mão (herói, cabana, quadro de
   missões, correio, baú, gato, pássaros, ícones...) ficam em `src/app/game/sprites/library/*.sprites.ts`
   como texto: cada caractere é um pixel e a `palette` diz a cor de cada caractere.
   - `'#rrggbb'` cor fixa · `'@token'` cor da paleta da estação (`palettes.ts`) · `{ color, glow: true }`
     pixel que brilha à noite · `.` transparente.
   - Mudar uma cor `@token` em `palettes.ts` recolore tudo que a usa nas quatro estações.
2. **Trocar por um PNG desenhado no seu editor (Aseprite, Piskel, LibreSprite...).**
   - No site, abra **Configurações → Sprites**, escolha a estação e clique no botão **PNG** do sprite.
   - Redesenhe, salve em `public/assets/sprites/` e registre em `public/assets/sprites/overrides.json`:

     ```json
     {
       "landmark.cabin": { "file": "cabin.png", "frames": 1, "glowFile": "cabin-glow.png" },
       "tree.oak.0@autumn": { "file": "oak-autumn.png" }
     }
     ```

     A chave é o id do sprite (todas as estações) ou `id@estação` (só uma). Quadros de animação ficam
     lado a lado na horizontal. `glowFile` (opcional) tem o mesmo layout e só os pixels que acendem à noite.
3. **Árvores, arbustos e pedras** são procedurais (`sprites/procedural`) e mudam sozinhos com a
   estação. Dá para trocar qualquer um deles por PNG do mesmo jeito do item 2.
4. **Cenário** (grupo "Cenário" na aba Sprites): as montanhas, os penhascos, os morros, a floresta
   distante, o chão, as nuvens, o sol e a lua são gerados por código (`world/terrain.ts` e
   `library/scenery.sprites.ts`), mas também aceitam PNG do mesmo jeito do item 2. O degradê do céu,
   as estrelas, a aurora, o brilho do sol, a água e o clima continuam só no código.

O herói é um avatar genérico; redesenhe `hero.*` para ficar com a sua cara.

## Conteúdo

- Currículos em PDF: `public/cv/matheus-la-scala-cv-pt.pdf` e `-en.pdf`
- E-mail, LinkedIn, GitHub e localização: `PROFILE` em `profile.content.ts`
- O formulário de contato abre o cliente de e-mail do visitante (`mailto:`); não precisa de servidor.

## Atalhos dentro do site

`A`/`D` ou setas andam · `Shift` corre · `Espaço` pula · `W`/`S` olham para cima e para baixo ·
`E` interage (lugares e moradores da vila) · `Esc` fecha janelas e diálogos · `1`–`5` viajam pela
hotbar · clique ou toque em árvores, no lago, no gato Michael Jackson e no céu à noite. Há 16 conquistas e um código
secreto clássico para descobrir.

### Pesca na ponte

Na ponte depois da vila, `E` (ou um clique na ponte) pega a vara. `E`, `Espaço` ou um toque na tela lança a linha;
quando a boia afunda e aparece o `!`, aperte de novo para fisgar. Depois, segure para puxar e solte quando a linha
esticar: mantenha o ponteiro na faixa verde até a barra dourada encher. O X do painel, `A`/`D` ou `Esc` guardam a vara.
São 16 itens (12 peixes, 3 achados de dev e o lendário Rei do Rio), que mudam com a estação, a hora e o clima.
O caderno de pesca (a aba Pesca das configurações) guarda o que já foi pescado no navegador. Os itens ficam em
`src/app/core/fishing/fishing.model.ts`, os textos em `fishing.items` dos dicionários e os desenhos em
`fish.sprites.ts` (gerados por `sprites-src/tools/build_lote12.py`).
