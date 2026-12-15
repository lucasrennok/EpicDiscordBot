# <img src="https://freesvg.org/img/ftpackage-games.png" width="30" height="30"/> EpicJulius

Bot de Discord que **avisa quando sai jogo grátis** (Epic Games Store, Steam, GOG e outras lojas), **toca música**
e **efeitos sonoros** no canal de voz, e ainda tem as frases do Julius.

![executando](/imgs/executing.gif)

Feito com **discord.js v14** e **@discordjs/voice** (com a criptografia de voz DAVE, exigida pelo Discord desde
março de 2026), usando slash commands.

## :video_game: Jogos grátis

- O bot procura jogos grátis a cada 30 minutos e posta os **novos** no canal escolhido com `/config canal`
  (ou num canal chamado **#julius**, como antes).
- Cada jogo é avisado **uma vez só**, mesmo se o bot reiniciar.
- Na primeira vez que o bot liga, ele só memoriza os jogos que já estão grátis (para não lotar o canal). Use
  `/free` para ver todos a qualquer momento.
- **Epic Games Store:** pela API oficial da loja, incluindo os jogos que ficam grátis na semana seguinte.
- **Steam, GOG, itch.io, consoles e celular:** pela API do [GamerPower](https://www.gamerpower.com).
- As lojas verificadas ficam em `FREE_GAMES_SOURCES` no `.env` (padrão: `epic,steam,gog`).

## :fast_forward: Comandos

| Categoria | Comando                                           | O que faz                                                |
| --------- | ------------------------------------------------- | -------------------------------------------------------- |
| Geral     | `/help`                                           | Lista os comandos                                        |
|           | `/ping`                                           | Pong! Mostra a latência                                  |
|           | `/speak`                                          | Uma frase do Julius                                      |
|           | `/info`                                           | Tempo ligado, servidores, memória e versões              |
|           | `/avatar [usuario]`                               | Avatar em tamanho grande                                 |
|           | `/userinfo [usuario]`                             | Informações de um membro                                 |
|           | `/serverinfo`                                     | Informações do servidor                                  |
|           | `/roll [lados] [quantidade]`                      | Rola dados                                               |
|           | `/coinflip`                                       | Cara ou coroa                                            |
| Jogos     | `/free [plataforma] [quando]`                     | Jogos grátis do momento (agora ou em breve)              |
| Música    | `/play <nome ou link>`                            | Toca ou põe na fila (playlists também)                   |
|           | `/pause` · `/resume`                              | Pausa e continua                                         |
|           | `/skip`                                           | Pula para a próxima                                      |
|           | `/stop`                                           | Para e limpa a fila                                      |
|           | `/queue [pagina]`                                 | Mostra a fila                                            |
|           | `/nowplaying`                                     | Música atual e tempo tocado                              |
|           | `/volume [0-100]`                                 | Mostra ou muda o volume                                  |
|           | `/loop <modo>`                                    | Repete a música atual ou a fila                          |
|           | `/shuffle`                                        | Embaralha a fila                                         |
|           | `/remove <posicao>`                               | Tira uma música da fila                                  |
|           | `/join` · `/leave`                                | Entra ou sai do canal de voz                             |
| Sons      | `/sfx <efeito>`                                   | Toca um efeito sonoro (lista aparece ao digitar)         |
| Moderação | `/clear <quantidade>`                             | Apaga até 100 mensagens (precisa de Gerenciar Mensagens) |
| Config    | `/config canal` · `avisos` · `boasvindas` · `ver` | Configura o servidor (precisa de Gerenciar Servidor)     |

O bot sai sozinho do canal de voz quando a fila acaba (depois de 5 minutos) ou quando fica sozinho no canal.

### Efeitos sonoros

Qualquer arquivo `.mp3`, `.ogg`, `.wav`, `.m4a`, `.opus`, `.flac` ou `.webm` na pasta `sounds/` vira um efeito do
`/sfx` (o nome do arquivo é o nome do efeito). Vêm quatro de exemplo, gerados por síntese: `beep`, `tada`, `sirene` e
`fracasso`. Se uma música estiver tocando, o efeito toca logo depois dela.

## :floppy_disk: Requisitos

- **Node.js 22.12 ou mais novo**
- **yt-dlp**, para o `/play` ([instalação](https://github.com/yt-dlp/yt-dlp/wiki/Installation)):
  - Windows: `winget install yt-dlp`
  - Linux: `pipx install yt-dlp` (ou baixe o binário do GitHub)
- O **ffmpeg** já vem pelo `npm install` (pacote `ffmpeg-static`). Para usar o do sistema, preencha `FFMPEG_PATH`.

Para o YouTube, o yt-dlp precisa de um runtime de JavaScript. O Node que o bot já usa serve: crie o arquivo de
configuração do yt-dlp com a linha `--js-runtimes node` (no Windows, em `%APPDATA%\yt-dlp\config.txt`; no Linux, em
`~/.config/yt-dlp/config`).

O `/play` aceita links de qualquer site que o yt-dlp abre (SoundCloud, YouTube, Bandcamp, links diretos de áudio...).
Quando recebe um nome, busca no YouTube; para buscar no SoundCloud, use `MUSIC_SEARCH=scsearch`. Mantenha o yt-dlp
atualizado (`yt-dlp -U`), porque os sites mudam com frequência. Respeite os termos de uso dos sites que você usar.

## :arrow_down_small: Instalação

1. Instale as dependências:

   ```sh
   npm install
   ```

2. Crie o `.env` a partir do exemplo e preencha `TOKEN` e `CLIENT_ID`:

   ```sh
   cp .env.example .env
   ```

   Os dois ficam no [Discord Developer Portal](https://discord.com/developers/applications): o `TOKEN` em **Bot →
   Reset Token** e o `CLIENT_ID` em **General Information → Application ID**. Nunca coloque o token no git.

3. No portal, em **Bot → Privileged Gateway Intents**, ligue a **Server Members Intent** (usada nas boas-vindas).
   Se não quiser boas-vindas, use `WELCOME_MESSAGES=false` e pule este passo. A Message Content Intent não é mais
   necessária.

4. Ligue o bot:

   ```sh
   npm start
   ```

   Os slash commands são registrados sozinhos ao ligar. Sem `GUILD_ID`, podem levar até 1 hora para aparecer em
   todos os servidores; com `GUILD_ID` de um servidor de teste, aparecem nele na hora. Também dá para registrar à
   mão com `npm run deploy`.

Todas as outras opções (intervalo dos avisos, volume padrão, tamanho da fila...) estão comentadas no `.env.example`.

## :globe_with_meridians: Adicionando o bot a um servidor

Troque `SEU_CLIENT_ID` e abra o link:

```
https://discord.com/oauth2/authorize?client_id=SEU_CLIENT_ID&scope=bot+applications.commands&permissions=3238912
```

As permissões pedidas são só as necessárias: ver canais, enviar mensagens e cards, ler o histórico, gerenciar
mensagens (para o `/clear`), conectar e falar em canais de voz.

## :cloud: Hospedagem 24/7

O bot precisa ficar ligado o tempo todo (ele mantém uma conexão aberta com o Discord), então hospedagens que
"dormem" sem acesso não servem. A melhor opção grátis hoje é a **Oracle Cloud Always Free**: o passo a passo completo,
com as limitações do plano e outras opções gratuitas, está em **[docs/deploy-oracle.md](docs/deploy-oracle.md)**.

Se a hospedagem exigir uma porta aberta, preencha `PORT` e o bot responde em `/health`.

## :test_tube: Desenvolvimento

```sh
npm run check   # lint + formatação + testes
npm test        # só os testes (node:test)
```

Os testes cobrem a leitura das APIs de jogos grátis, a lógica de avisar cada jogo uma vez, a fila de músicas
(pular, repetir, volume, efeitos) e a conversão de áudio com o ffmpeg. O GitHub Actions roda tudo a cada push.

## :scroll: Créditos

Dados de jogos grátis de outras lojas: [GamerPower](https://www.gamerpower.com). Licença MIT.
