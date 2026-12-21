/**
 * Portuguese dictionary — the source of truth for the dictionary *shape*.
 * `en.ts` is typed against it, so a missing or extra key is a compile error.
 * Placeholders use {{name}} and are filled by `I18nService.t(key, vars)`.
 */
export const pt = {
  meta: {
    siteName: '{{name}}',
    titleSuffix: '{{role}}',
    description:
      'Portfólio de {{name}}, desenvolvedor back-end C#/.NET e Oracle PL/SQL — um mundo em pixel art que muda a cada visita.'
  },
  nav: {
    main: 'Navegação principal',
    skip: 'Pular para o conteúdo',
    home: 'Início',
    about: 'Sobre',
    career: 'Jornada',
    projects: 'Projetos',
    contact: 'Contato',
    cv: 'Currículo',
    shortcut: 'Atalho: tecla {{key}}'
  },
  pages: {
    home: 'Início',
    about: 'Sobre mim',
    career: 'Jornada',
    projects: 'Projetos',
    contact: 'Contato',
    cv: 'Currículo',
    notFound: 'Página não encontrada',
    fishing: 'Caderno de pesca'
  },
  common: {
    close: 'Fechar',
    newTab: '(abre em nova aba)',
    present: 'Atual',
    yearsShort: '{{n}} a',
    monthsShort: '{{n}} m',
    expandPanel: 'Expandir painel',
    collapsePanel: 'Recolher painel',
    cancel: 'Cancelar',
    confirm: 'Confirmar'
  },
  hud: {
    home: 'Ir para o início',
    forecast: 'Previsão: {{forecast}}. Abrir o almanaque do clima',
    date: '{{season}} · Dia {{day}}',
    year: 'Ano {{year}}',
    settings: 'Configurações',
    settingsNew: 'Configurações (conquista nova)',
    language: 'Mudar idioma',
    contact: 'Escrever uma carta (contato)'
  },
  settings: {
    title: 'Configurações',
    tabs: {
      general: 'Geral',
      achievements: 'Conquistas',
      sprites: 'Sprites'
    },
    sound: 'Som',
    soundOn: 'Som ligado',
    soundOffHint: 'O som está desligado. Os volumes passam a valer quando você ligar.',
    volume: {
      master: 'Volume geral',
      music: 'Música',
      sfx: 'Efeitos',
      ambience: 'Ambiente'
    },
    access: 'Acessibilidade',
    motion: 'Movimento reduzido',
    toggleReel: 'Pescar sem segurar o botão',
    toggleReelHint: 'Um toque puxa a linha e outro solta. Também dá mais tempo para fisgar.',
    motionHint: 'Menos animação, câmera sem deslizar e viagens instantâneas. Segue a configuração do seu sistema até você mudar aqui.',
    spritesLead: 'Todo o visual do jogo é desenhado em código, pixel a pixel: são {{n}} sprites. Veja cada uma em todas as estações, com zoom, e exporte em PNG.'
  },
  atmosphere: {
    time: {
      dawn: 'Amanhecer',
      day: 'Dia',
      dusk: 'Entardecer',
      night: 'Noite'
    },
    season: {
      spring: 'Primavera',
      summer: 'Verão',
      autumn: 'Outono',
      winter: 'Inverno'
    },
    weather: {
      clear: 'Céu limpo',
      cloudy: 'Nublado',
      rain: 'Chuva',
      storm: 'Tempestade',
      snow: 'Neve',
      fog: 'Neblina',
      windy: 'Ventania',
      blizzard: 'Nevasca'
    }
  },
  almanac: {
    title: 'Almanaque',
    lead: 'O mundo sorteia estação, hora e clima a cada visita. Aqui você brinca de meteorologista.',
    season: 'Estação',
    time: 'Hora do dia',
    weather: 'Clima',
    reroll: 'Sortear',
    incompatible: 'Não acontece no(a) {{season}}'
  },
  boot: {
    title: 'Gerando mundo',
    start: 'Pressione qualquer tecla',
    startTouch: 'Toque para começar'
  },
  world: {
    interact: 'Interagir',
    fish: 'Pescar',
    fishing: 'Ponte de pesca',
    cat: 'Michael Jackson',
    label: 'Mundo em pixel art. Use A/D ou as setas para andar, W/S para olhar para cima e para baixo, Espaço para pular e E para interagir com os lugares.',
    /** Painted on the billboard at the west end of the map (pixel font: letters, accents and spaces only). */
    billboard: {
      lines: ['Portfólio interativo', 'em pixel art'],
      credit: 'feito por'
    }
  },
  home: {
    title: '{{name}} · Portfólio interativo em pixel art',
    speaker: '{{firstName}}',
    dialogue: [
      'Olá, viajante! Eu sou o {{firstName}}, desenvolvedor back-end especializado em C#/.NET, APIs REST e Oracle PL/SQL.',
      'O almanaque de hoje marca {{forecast}}. Volte outro dia: o mundo muda a cada visita.',
      'A casa guarda minha ficha, a estátua da praça conta minha jornada e o quadro de missões mostra meus projetos.',
      'E o baú... bem, o baú guarda meu currículo. Se quiser falar comigo, a caixa de correio fica no portão da casa.',
      'Ah, e se sobrar um tempinho, tem uma ponte de pesca no fim da vila. Dizem que há 16 coisas para tirar da água.'
    ],
    dialogueNext: 'Próxima fala',
    lostHint: 'Se estiver perdido, utilize a navegação abaixo para se guiar.',
    dialogueAgain: 'De volta, viajante? Escolha um caminho: minha jornada, meus projetos, meu currículo... ou uma pescaria na ponte.',
    talk: 'Conversar com o {{firstName}}',
    closeDialogue: 'Encerrar conversa',
    stats: {
      years: 'anos de XP'
    },
    controls: {
      title: 'Controles',
      walk: 'Andar',
      run: 'Correr',
      jump: 'Pular',
      look: 'Olhar',
      interact: 'Interagir',
      travel: 'Viajar',
      touch: 'Toque no chão para andar e nos lugares para interagir.'
    }
  },
  about: {
    title: 'Ficha do personagem',
    class: 'Classe',
    level: 'Nv.',
    xp: 'XP para o nível {{n}}',
    base: 'Base',
    mode: 'Modo',
    modeValue: 'Remoto ou híbrido',
    since: 'Na estrada desde {{date}}',
    bio: 'História',
    specialties: 'Especialidades',
    inventory: 'Inventário',
    equipped: 'Equipados',
    equippedHint: 'A build principal: o que eu uso todo dia. Abaixo, o resto da mochila.',
    categories: {
      backend: 'Back-end',
      frontend: 'Front-end',
      databases: 'Bancos de dados',
      devops: 'DevOps & deploy',
      architecture: 'Arquitetura & boas práticas',
      methods: 'Metodologias & ferramentas'
    },
    education: 'Academia',
    certifications: 'Conquistas reais',
    languages: 'Idiomas',
    native: 'Nativo',
    cefr: 'Nível {{level}} na escala europeia, que vai de A1 a C2',
    credits: 'Feito com Angular e pixel art procedural.'
  },
  career: {
    title: 'Monumento da jornada',
    since: 'Desenvolvedor desde {{date}}',
    epigraph: 'Erguida a cada missão cumprida, um degrau por vez.',
    journey: 'Degraus da jornada',
    journeyHint: 'Do topo do pedestal até a base: da missão atual à primeira.',
    step: 'Degrau {{n}}',
    status: {
      active: 'Em andamento',
      done: 'Concluída'
    },
    objectives: 'Objetivos',
    rewards: 'Recompensas',
    equipment: 'Equipamentos',
    mode: {
      remote: 'Remoto',
      hybrid: 'Híbrido',
      onsite: 'Presencial'
    },
    emptyQuest: 'Missão recém-iniciada — o diário desta jornada está sendo escrito agora mesmo.',
    stats: {
      years: 'anos de XP',
      companies: 'empresas',
      goLives: 'go-lives',
      deliveries: 'entregas'
    }
  },
  projects: {
    title: 'Quadro de missões',
    lead: 'Missões paralelas que aceitei por conta própria, pregadas no quadro do vilarejo.',
    status: {
      active: 'Em andamento',
      done: 'Concluída'
    },
    stack: 'Ferramentas usadas',
    code: 'Código',
    demo: 'Ver ao vivo',
    more: 'Novas missões chegam ao quadro em breve.'
  },
  contact: {
    title: 'Correio do vilarejo',
    lead: 'Escreva uma carta e coloque na caixa de correio: ela vai direto para o meu e-mail.',
    name: 'Seu nome',
    email: 'Seu e-mail',
    subject: 'Assunto',
    subjects: {
      job: 'Proposta de trabalho',
      freelance: 'Projeto freelance',
      chat: 'Só um oi'
    },
    message: 'Mensagem',
    messagePlaceholder: 'Conte um pouco sobre a vaga, o projeto ou só diga oi...',
    send: 'Enviar carta',
    sent: 'Carta despachada! Seu app de e-mail abriu com a mensagem pronta.',
    channels: 'Canais diretos',
    copy: 'Copiar e-mail',
    copied: 'E-mail copiado!',
    location: 'Localização',
    mailSubject: '[Portfólio] {{subject}} — {{name}}',
    mailFrom: 'De: {{name}} <{{email}}>',
    errors: {
      required: 'Campo obrigatório',
      email: 'E-mail inválido',
      minLength: 'Escreva pelo menos {{n}} caracteres'
    }
  },
  cv: {
    title: 'Sala do tesouro',
    lead: 'Um baú lendário guarda o currículo completo. Abra e escolha seu pergaminho.',
    open: 'Abrir baú',
    opened: 'Você encontrou 2 pergaminhos!',
    rarity: 'Item lendário',
    download: 'Baixar',
    view: 'Ver',
    files: {
      pt: 'Currículo — Português',
      en: 'Resume — English'
    },
    quickLook: 'Resumo rápido',
    size: '{{n}} KB · PDF'
  },
  fishing: {
    intro: 'Tudo o que já saiu do lago fica registrado aqui. Cada estação, hora e clima traz peixes diferentes.',
    progress: '{{n}} de {{total}} registrados',
    unknown: '???',
    count: 'Pescado {{n}}×',
    anytime: 'Qualquer época',
    daytime: 'De dia',
    go: 'Ir pescar',
    now: 'Agora: {{forecast}}.',
    almanacHint: 'Falta algum? Mude a estação, a hora e o clima no Almanaque.',
    almanac: 'Abrir o Almanaque',
    bitesNow: 'Morde agora',
    hud: {
      cast: 'Lançar a linha',
      again: 'Lançar de novo',
      wait: 'Espere a boia afundar…',
      nibble: 'Só beliscou… espere!',
      bite: 'Fisgou! Aperte agora!',
      reel: 'Segure para puxar · solte se a linha esticar',
      reelToggle: 'Aperte para puxar · aperte de novo para soltar',
      caught: 'Você pescou: {{name}}!',
      new: 'Novo no caderno!',
      early: 'Cedo demais! O peixe fugiu.',
      missed: 'Ele escapou…',
      snapped: 'A linha arrebentou!',
      slack: 'A linha afrouxou e ele fugiu.',
      notebook: 'Caderno',
      leave: 'Sair',
      space: 'Espaço',
      click: 'ou clique na tela',
      touch: 'Toque na tela'
    },
    items: {
      lambari: { name: 'Lambari', note: 'Pequeno e agitado: belisca a isca o tempo todo.' },
      tilapia: { name: 'Tilápia', note: 'Gosta de sol e de água calma.' },
      piau: { name: 'Piau', note: 'Só sai da toca quando chove.' },
      pacu: { name: 'Pacu', note: 'Tem dentes quase humanos. Não pergunte.' },
      tucunare: { name: 'Tucunaré', note: 'Briga muito. Segure firme!' },
      dourado: { name: 'Dourado', note: 'O rei dourado dos dias de céu limpo.' },
      carpa: { name: 'Carpa', note: 'Paciente como um code review.' },
      traira: { name: 'Traíra', note: 'Caça ao entardecer. Cuidado com os dentes.' },
      bagre: { name: 'Bagre', note: 'Bigodudo e notívago.' },
      truta: { name: 'Truta', note: 'Adora água gelada.' },
      jundia: { name: 'Jundiá', note: 'Aparece quando o sol se põe no inverno.' },
      pintado: { name: 'Pintado', note: 'Só morde quando neva.' },
      boot: { name: 'Bota velha', note: 'Deprecated, mas ainda em produção.' },
      keyboard: { name: 'Teclado sem Esc', note: 'Explica por que ninguém consegue sair do Vim.' },
      duck: { name: 'Pato de borracha', note: 'Ouviu todos os seus bugs sem julgar.' },
      'river-king': { name: 'Rei do Lago', note: 'Dizem que só aparece à noite, ainda mais nas tempestades.' }
    }
  },
  villagers: {
    guard: {
      name: 'Guarda',
      lines: [
        'Bem-vindo à vila, viajante!',
        'Tudo tranquilo por aqui. Nenhum bug passou pela torre hoje.',
        'Dizem que tem um baú enterrado depois da ponte...',
        'Minha lança nunca precisou de refatoração.'
      ]
    },
    vendor: {
      name: 'Vendedor',
      lines: [
        'Café quentinho! Compila mais rápido!',
        'Pão de queijo saindo do forno!',
        'Energético com raio: para aquele deploy de madrugada.',
        'Aceito pagamento em commits.'
      ]
    },
    dev: {
      name: 'Dev cansado',
      lines: [
        'A IA vai roubar nosso emprego...',
        'Notação Big O... notação Big O...',
        'O(n²)... meu sono é O(1).',
        'Na minha máquina funciona!',
        'Deploy na sexta? Nunca mais.',
        'Não é bug, é feature.',
        'Saiu outro framework de JavaScript enquanto eu falava.',
        'Qual é o framework da semana?',
        'Café é meu runtime.',
        'git push --force... o que eu fiz?',
        'Esqueci o ponto e vírgula. De novo.'
      ]
    }
  },
  notFound: {
    title: 'Você se perdeu na floresta!',
    text: 'Essa trilha some entre as árvores. Siga o mapa de volta até a fogueira.',
    back: 'Seguir a trilha até o início'
  },
  achievements: {
    unlocked: 'Conquista desbloqueada!',
    secret: 'Conquista secreta',
    progress: '{{n}} de {{total}} desbloqueadas',
    reset: 'Zerar progresso',
    resetTitle: 'Zerar progresso',
    resetConfirm: 'Deseja mesmo zerar o progresso? Essa ação não pode ser desfeita.',
    items: {
      'first-steps': { title: 'Primeiros passos', desc: 'Ande pelo mundo.' },
      explorer: { title: 'Explorador', desc: 'Visite todas as áreas do mapa.' },
      'weather-wizard': { title: 'Meteorologista', desc: 'Mude o clima pelo almanaque.' },
      'four-seasons': { title: 'Quatro estações', desc: 'Veja o mundo nas quatro estações (vale entre visitas).' },
      'cat-friend': { title: 'Amigo dos gatos', desc: 'Faça carinho no gato da cabana.' },
      splash: { title: 'Tchibum!', desc: 'Toque na água do lago.' },
      polyglot: { title: 'Poliglota', desc: 'Troque o idioma do site.' },
      loot: { title: 'Saque lendário', desc: 'Pegue o currículo no baú.' },
      stargazer: { title: 'Desejo concedido', desc: 'Faça surgir uma estrela cadente no céu noturno.' },
      messenger: { title: 'Pombo-correio', desc: 'Envie uma carta.' },
      'flat-earth': { title: 'Terra plana', desc: 'Passe da borda do mundo e volte pelo outro lado.' },
      konami: { title: 'Código secreto', desc: '↑ ↑ ↓ ↓ ← → ← → B A' },
      'first-catch': { title: 'Primeira fisgada', desc: 'Pesque algo na ponte.' },
      angler: { title: 'Pescador dedicado', desc: 'Pesque 10 vezes.' },
      'river-legend': { title: 'Lenda do lago', desc: 'Pesque o Rei do Lago.' },
      'full-notebook': { title: 'Caderno completo', desc: 'Registre tudo no caderno de pesca.' }
    }
  },
  lab: {
    season: 'Estação',
    zoom: 'Zoom',
    export: 'PNG',
    frames: '{{n}} quadro(s)',
    override: 'substituído por PNG',
    palette: 'Paleta da estação',
    group: {
      hero: 'Herói',
      landmark: 'Construções',
      prop: 'Objetos',
      critter: 'Bichos',
      tree: 'Árvores',
      scenery: 'Cenário',
      fish: 'Pesca',
      icon: 'Ícones'
    }
  }
};

export type Dictionary = typeof pt;
