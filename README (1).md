# PPA — Coleta seletiva descentralizada

Aplicação web estática demonstrativa do projeto PPA, com foco inicial em Valença - BA. Não utiliza bundler, servidor ou etapa de build.

## Publicar no GitHub Pages

1. Extraia os arquivos do pacote e coloque `index.html`, `styles.css`, `app.js` e `README.md` na raiz do repositório.
2. Se houver versões antigas em `.zip`, remova esses arquivos do repositório para evitar confusão. O ZIP de entrega não precisa ser publicado.
3. Faça commit e push para a branch `main`.
4. No GitHub, abra **Settings → Pages**.
5. Em **Build and deployment**, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`. Salve.
6. Aguarde a publicação e abra o endereço informado pelo GitHub Pages.

## Estrutura

```text
/
├── index.html
├── styles.css
├── app.js
├── README.md
└── assets/
    ├── valenca-ba.jpg                 (opcional)
    └── ifba-campus-valenca.jpg        (opcional)
```

Os caminhos dos arquivos centrais são relativos (`./styles.css` e `./app.js`). Se as fotografias ainda não existirem, os blocos exibem placeholders elegantes. Para usar imagens reais, crie `assets/` e adicione as fotografias com os nomes indicados.

## Recursos do protótipo

- Apresentação editorial como seção inicial, catálogo interativo e perfis de fornecedor/catador.
- Dados de demonstração, conta, ofertas e preferências de cookies guardados apenas no `localStorage` do navegador.
- Leaflet + OpenStreetMap como mapa principal; mapa incorporado alternativo e botão de geolocalização.
- Pontos iniciais do mapa são fictícios. A geolocalização é exibida localmente e não é enviada a um servidor.
- A autenticação é simulada: não use senhas reais. Não existe backend, validação de identidade, sincronização entre usuários ou publicação real de ofertas.

## Google Maps

O `app.js` contém o ponto de configuração `GOOGLE_MAPS_API_KEY`, vazio por padrão, e a função de extensão `googleMapsReady()`. Para habilitar a Maps JavaScript API, configure uma chave pública de navegador com restrições de HTTP referrer para os domínios exatos de produção e desenvolvimento e restrinja a chave às APIs necessárias. **Nunca inclua uma chave privada ou irrestrita no repositório.** O mapa padrão continua funcionando com Leaflet/OpenStreetMap sem essa configuração.

## Privacidade e cookies

O banner reproduz o texto solicitado e as preferências são armazenadas localmente. Neste protótipo não há analytics, anúncios ou cookies de terceiros implementados; os toggles demonstram a interface de preferências. Antes de uso público real, revise o texto legal, implemente consentimento compatível com os serviços efetivamente utilizados e publique uma política de privacidade adequada.

## Dependências externas

- Leaflet 1.9.4 via CDN.
- Tiles do OpenStreetMap.
- Fontes DM Sans, DM Mono e Manrope via Google Fonts.

A aplicação não possui dependência de build. Uma conexão com a internet é necessária para carregar o mapa e os recursos externos; o conteúdo principal permanece navegável se o mapa não carregar.
