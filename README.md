# WBrC Timer

Timer guiado para coar café com as receitas dos campeões do World Brewers Cup (2015 a 2026),
mais extras: Kasuya 4:6 e 10 despejos, Hoffmann, Flash Brew, AeroPress da casa, AeroPress
campeãs de 2025 e 2026 e a prova de torra. Diz cada despejo na hora certa, com bipe, vibração e a
temperatura; ajusta tempos e água para a sua dose; guarda o histórico com a avaliação e a
moagem; e tem um construtor para as suas próprias receitas.

É um app de arquivo único (`brew.html`) que funciona offline depois da primeira visita e
pode ser instalado na tela inicial do celular.

## Arquivos

- `brew.html`: o app inteiro (HTML, CSS e JavaScript).
- `sw.js`: service worker, para abrir sem internet. O nome do cache muda a cada versão.
- `manifest.webmanifest` e `icon-*.png`: instalação na tela inicial.
- `inter-latin.woff2`, `jetbrains-mono-latin.woff2` e `fontes-licenca.txt`: as letras do app e a licença delas.
- `marca/`: scripts que geram os ícones e a abertura.
- `brew.backup-v1.html`, `brew.backup-v2.html`: versões antigas, guardadas como referência.
- `testes/`: testes automáticos (veja abaixo).

## Testes

Rodam no Node, com o jsdom simulando o navegador (sem layout, então não testam tamanhos na tela):

```
npm i jsdom
node testes/fumaca.js   # todas as receitas do começo ao fim
node testes/v29.js      # as correções da v29
node testes/sw.js       # cache offline do service worker
```

O que depende do aparelho (som com a tela bloqueada, tela acesa, leitor de tela, fonte
grande) continua no roteiro de teste no aparelho.

## Versões

A numeração deste repositório é a local: a v25 juntou as versões feitas na nuvem (v19 a v31).
O histórico está nos commits.
