# Truckap — Protótipo funcional da nova página inicial

Protótipo de alta fidelidade (fase 1 da proposta de modernização). HTML, CSS e
JavaScript puros, sem dependências nem etapa de build, prontos para hospedagem própria.

## Como abrir

- **Duplo clique em `index.html`** funciona no Chrome, Edge e Firefox.
- Para simular o servidor (recomendado para testar desempenho):
  ```bash
  # na pasta do protótipo
  python -m http.server 8080      # ou: npx serve .
  ```
  e acesse http://localhost:8080

## O que funciona

| Recurso | Comportamento |
|---|---|
| Menu | Âncoras para as seções; menu móvel com Esc e foco acessível; link ativo conforme rolagem |
| Serviços | 7 serviços; no desktop a foto acompanha o serviço em foco; cada botão abre o orçamento com o serviço já marcado |
| Frota | 12 equipamentos do site atual, filtros por categoria com contagem, botão de orçamento individual |
| Projetos | Galeria com 15 fotos reais; lightbox com setas, Esc e gesto de deslizar |
| Orçamento | 5 etapas com validação, “Não sei informar” no peso, data mínima = hoje, máscara de telefone; gera a mensagem e abre o WhatsApp comercial |
| Medição | `dataLayer` com eventos `quote_open`, `quote_start`, `quote_step`, `quote_submit`, `whatsapp_click`, `phone_click`, `email_click`, `map_click`, `gallery_open` |

## Estrutura

```
index.html
assets/
  css/tokens.css   paleta, tipografia, espaçamentos (fonte única de verdade)
  css/base.css     reset, tipografia base, botões, utilitários
  css/home.css     seções da página inicial
  js/analytics.js  dataLayer + carregamento condicional do GTM
  js/nav.js        menu, header, link ativo
  js/services.js   troca de foto da lista de serviços
  js/fleet.js      filtros da frota
  js/gallery.js    lightbox (lista de fotos e legendas)
  js/quote.js      orçamento em 5 etapas
  img/             fotos do site atual convertidas para WebP em 480/960/1600 px
  fonts/           Archivo variável (SIL OFL 1.1, licença em OFL.txt)
```

## Configuração (topo do `index.html`)

```js
window.TRUCKAP_CONFIG = {
  gtmId: "",                 // preencher com o contêiner GTM validado
  whatsapp: "5511998472900", // WhatsApp comercial (validar com a Truckap)
};
```

## Antes de publicar

1. Remover `<meta name="robots" content="noindex, nofollow">` (protótipo não deve ser indexado).
2. Reativar o preload da fonte: `<link rel="preload" href="assets/fonts/archivo-var-latin.woff2" as="font" type="font/woff2" crossorigin>`
   (removido apenas porque gera aviso ao abrir por duplo clique).
3. Validar com a Truckap os itens listados no documento da proposta (telefones, WhatsApp, legendas das fotos, cargos nos depoimentos).
4. Aplicar o plano de URLs e redirecionamentos 301 do documento da proposta.

## Hospedagem (GitHub Pages)

Esta versão é a prévia de proposta, publicada via GitHub Pages a partir da branch `main` (raiz).
Ela mostra a faixa "protótipo, não é o site oficial", tem `noindex` e `robots.txt` bloqueando indexação,
e os links de WhatsApp apontam para o número de demonstração. Antes de virar o site oficial:
remover a faixa e o `noindex`, trocar o WhatsApp em `index.html` (TRUCKAP_CONFIG) e `assets/js/quote.js`
e validar os itens pendentes da proposta.
