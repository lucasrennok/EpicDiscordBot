# Deploy grátis na Oracle Cloud (Always Free)

Este guia coloca o bot rodando 24 horas por dia numa máquina virtual grátis da Oracle Cloud, com `pm2` religando o
bot sozinho se ele cair ou se a máquina reiniciar. No fim tem outras opções gratuitas.

> Os limites do plano grátis mudam de vez em quando (em agosto de 2026 a Oracle cortou pela metade as máquinas ARM).
> Confira a página oficial antes de começar: <https://docs.oracle.com/iaas/Content/FreeTier/resourceref.htm>

## O que o plano grátis dá

| Recurso                   | Limite grátis                                                         |
| ------------------------- | --------------------------------------------------------------------- |
| Máquinas ARM (Ampere A1)  | 2 núcleos e 12 GB de RAM no total (dá para dividir em até 2 máquinas) |
| Máquinas AMD (E2.1.Micro) | até 2, cada uma com 1/8 de núcleo e 1 GB de RAM                       |
| Disco                     | 200 GB somando todos os discos                                        |
| Internet de saída         | 10 TB por mês                                                         |

Para este bot, qualquer uma das duas serve. Recomendação:

- **AMD E2.1.Micro (1 GB):** mais fácil de conseguir vaga, e suficiente para o bot com música em poucos servidores
  (com o swap do passo 4).
- **ARM A1 com 1 núcleo e 6 GB:** mais folga, mas às vezes a região está sem vaga ("Out of capacity").

### Cuidados antes de começar

- **Máquina "parada" pode ser recolhida.** A Oracle pode tomar de volta uma máquina grátis se, por 7 dias, o uso de
  CPU (percentil 95), de rede e, nas máquinas ARM, de memória ficar abaixo de 20%. Um bot de Discord usa pouco de tudo
  isso. Por isso, prefira máquinas pequenas (a regra da memória nem vale para a E2.1.Micro), guarde uma cópia do
  `.env` e do `data/` no seu PC e acompanhe os e-mails da Oracle.
- **Região fixa.** A região escolhida no cadastro ("home region") não muda depois, e as máquinas grátis só podem ser
  criadas nela. Para o Brasil, escolha **Brazil East (São Paulo)**.
- **Cartão de crédito** é pedido no cadastro só para verificar a identidade. Cartões pré-pagos e virtuais às vezes são
  recusados. Não mude a conta para "Pay As You Go" se não quiser correr o risco de cobrança.
- **YouTube em servidores de nuvem:** o YouTube costuma bloquear IPs de datacenter ("Sign in to confirm you're not a
  bot"). Se o `/play` falhar com links do YouTube, use `MUSIC_SEARCH=scsearch` (SoundCloud) no `.env`.

## 1. Criar a conta

1. Acesse <https://www.oracle.com/cloud/free/> e clique em **Start for free**.
2. Preencha os dados, escolha **Brazil East (São Paulo)** como home region e confirme o cartão.
3. Espere o e-mail de conta liberada (pode levar alguns minutos).

## 2. Criar a máquina virtual

1. No console, vá em **Compute → Instances → Create instance**.
2. **Name:** `epicjulius`.
3. **Image:** clique em **Change image** e escolha **Canonical Ubuntu 24.04**.
4. **Shape:** clique em **Change shape** e escolha uma das opções com o selo **Always Free-eligible**:
   - **Specialty and previous generation → VM.Standard.E2.1.Micro**; ou
   - **Ampere → VM.Standard.A1.Flex** com **1 OCPU** e **6 GB** de memória.
5. **Networking:** deixe criar uma rede nova (VCN) com sub-rede pública e marque **Assign a public IPv4 address**.
6. **Add SSH keys:** escolha **Generate a key pair for me** e clique em **Save private key**. Guarde o arquivo `.key`
   num lugar seguro: sem ele você não entra na máquina.
7. **Boot volume:** deixe o padrão (cerca de 50 GB).
8. Clique em **Create** e espere o status ficar **Running**. Anote o **Public IP address**.

Se aparecer **Out of capacity**, tente outra availability domain, tente mais tarde ou use a E2.1.Micro.

O bot não precisa de nenhuma porta aberta: ele só faz conexões de saída para o Discord. Não abra portas extras na
security list.

## 3. Entrar na máquina pelo terminal

No Windows, o PowerShell já tem `ssh`. Primeiro, deixe a chave legível só pelo seu usuário (o `ssh` recusa chaves com
permissão aberta):

```powershell
icacls .\ssh-key.key /inheritance:r
icacls .\ssh-key.key /grant:r "$($env:USERNAME):(R)"
```

Depois entre (troque o nome do arquivo e o IP):

```powershell
ssh -i .\ssh-key.key ubuntu@IP_PUBLICO
```

Na primeira vez, responda `yes`. Todos os comandos a partir daqui rodam dentro da máquina.

## 4. Preparar o sistema

Atualize o sistema e instale o básico:

```sh
sudo apt update && sudo apt upgrade -y
sudo apt install -y git ffmpeg python3 curl
```

**Só na E2.1.Micro (1 GB de RAM):** crie 2 GB de swap, para o `npm install` e a música não ficarem sem memória:

```sh
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 5. Instalar Node.js 22 e pm2

```sh
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # precisa ser 22.12 ou mais novo
sudo npm install -g pm2
```

## 6. Instalar o yt-dlp (para o `/play`)

Use o executável oficial, que já vem com tudo que o YouTube exige:

```sh
sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp
yt-dlp --version
```

Desde novembro de 2025, o yt-dlp precisa de um runtime de JavaScript para o YouTube. Só o Deno vem ligado por padrão,
mas o Node que você acabou de instalar também serve. Ligue o Node na configuração do yt-dlp:

```sh
mkdir -p ~/.config/yt-dlp
echo '--js-runtimes node' > ~/.config/yt-dlp/config
```

Deixe o yt-dlp se atualizando toda semana (os sites mudam com frequência):

```sh
(sudo crontab -l 2>/dev/null; echo '0 5 * * 1 /usr/local/bin/yt-dlp -U') | sudo crontab -
```

## 7. Baixar e configurar o bot

```sh
git clone https://github.com/lucasrennok/EpicDiscordBot.git
cd EpicDiscordBot
npm ci --omit=dev
cp .env.example .env
nano .env
```

No `nano`, preencha pelo menos `TOKEN` e `CLIENT_ID` (veja o README). Para salvar: `Ctrl+O`, `Enter`, `Ctrl+X`.

Proteja o `.env`, que tem o token:

```sh
chmod 600 .env
```

Teste rodando direto uma vez:

```sh
npm start
```

Se aparecer `Bot ligado como ...`, está tudo certo. Pare com `Ctrl+C`.

## 8. Deixar o bot ligado 24 horas com pm2

```sh
pm2 start src/index.js --name epicjulius
pm2 save
pm2 startup
```

O `pm2 startup` mostra um comando começando com `sudo env PATH=...`. **Copie e rode esse comando**: é ele que faz o
bot voltar sozinho quando a máquina reinicia.

Comandos do dia a dia:

| Para                | Comando                  |
| ------------------- | ------------------------ |
| Ver se está rodando | `pm2 status`             |
| Ver os logs         | `pm2 logs epicjulius`    |
| Reiniciar           | `pm2 restart epicjulius` |
| Parar               | `pm2 stop epicjulius`    |

Para os logs não crescerem sem limite:

```sh
pm2 install pm2-logrotate
```

## 9. Atualizar o bot depois de um push

```sh
cd ~/EpicDiscordBot
git pull
npm ci --omit=dev
pm2 restart epicjulius
```

## 10. Backup

Os dados do bot ficam em `data/` (canal configurado de cada servidor e jogos já avisados). Para copiar para o seu PC,
rode no **PowerShell do seu PC**:

```powershell
scp -i .\ssh-key.key -r ubuntu@IP_PUBLICO:~/EpicDiscordBot/data .\backup-bot
```

Guarde também uma cópia do `.env` fora da máquina (num lugar seguro, nunca no git).

## Problemas comuns

| Sintoma                                                      | O que fazer                                                                               |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `Out of capacity` ao criar a máquina                         | Tente outra availability domain, outro horário, ou a E2.1.Micro                           |
| `Não consegui entrar no Discord: o TOKEN do .env é inválido` | Gere um token novo no Developer Portal e atualize o `.env`                                |
| Erro de "disallowed intents"                                 | Ligue a Server Members Intent no portal ou use `WELCOME_MESSAGES=false`                   |
| `/play` diz que o yt-dlp não está instalado                  | Confira `which yt-dlp`; se estiver em outro caminho, preencha `YTDLP_PATH`                |
| `/play` falha só com YouTube                                 | Rode `sudo yt-dlp -U`; se continuar, o YouTube bloqueou o IP: use `MUSIC_SEARCH=scsearch` |
| Bot cai por falta de memória na Micro                        | Confira o swap com `free -h`                                                              |
| Máquina sumiu ou foi parada pela Oracle                      | Pode ter sido recolhida por ociosidade: recrie e restaure o backup                        |

## Outras opções gratuitas

| Opção                                                     | Bom para                                                           | Limitações                                                                                                                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Raspberry Pi Zero 2 W** (ou outro Pi) em casa           | Ficar com o bot sob seu controle, ligado num carregador de celular | Precisa comprar a placa e um microSD; depende da internet e da energia de casa. Os passos 4 a 9 deste guia servem igual                                               |
| **PC ou notebook velho** em casa                          | Custo zero se você já tem um parado                                | Gasta mais energia e faz barulho; depende da internet de casa                                                                                                         |
| **Celular Android velho com Termux**                      | Custo zero, consome pouco                                          | Configuração mais chata, e o Android pode fechar o app para economizar bateria (desligue a otimização de bateria do Termux)                                           |
| **Google Cloud (e2-micro grátis)**                        | Outra VM gratuita sem prazo                                        | Só nas regiões dos EUA (Oregon, Iowa e Carolina do Sul); só 1 GB por mês de saída de dados grátis, o que acaba rápido tocando música (o resto é cobrado). Pede cartão |
| **Créditos de estudante** (GitHub Student Developer Pack) | Testar nuvens como Azure e DigitalOcean de graça                   | Os créditos acabam depois de um tempo; depois disso passa a ser pago                                                                                                  |

Hospedagens que "dormem" quando ninguém acessa (planos grátis de Render e parecidos) e o Replit grátis não servem:
o bot precisa de uma conexão aberta com o Discord o tempo todo, e quando a hospedagem dorme, o bot cai.
