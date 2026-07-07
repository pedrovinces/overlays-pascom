# Guia da equipe — como usar no dia a dia

Este guia é para quem vai operar o painel antes e durante a missa. Não precisa entender nada de programação para seguir os passos abaixo.

## O que é isso

Um sistema com duas telas:

1. **O painel** — onde você mexe, no celular, tablet ou computador.
2. **A saída** — o que aparece na transmissão, dentro do OBS. Você não mexe direto nela; ela muda sozinha conforme você usa o painel.

## Entrando no painel

Acesse o endereço do painel que a pessoa responsável pela pastoral de comunicação te passou (algo como `https://overlays-pascom.vercel.app/painel`) e digite a senha da equipe. A sessão fica válida por 12 horas — dá para entrar bem antes da missa e não precisar digitar a senha de novo no meio da transmissão.

## Antes da missa (preparação)

### 1. Escolha ou crie a celebração de hoje

Na tela inicial do painel, procure a celebração de hoje na lista (ex.: "Missa Dominical 10h"). Se ainda não existir, toque em **"Nova celebração"**, dê um nome, escolha a data e um template (que já vem com o celebrante e o leiturista prontos para preencher). Toque na celebração para entrar nela.

Dentro da celebração, tem 5 abas na parte de baixo da tela: **Legenda, Lower Third, Ticker, Ao Vivo, Saída**.

### 2. Confira os cânticos

Na aba **Legenda**, use a busca para achar cada música que vai ser cantada na missa. Se alguma música ainda não estiver cadastrada, volte para a tela inicial, toque em **"Biblioteca de cânticos"** → **"Novo cântico"**, e cadastre o título e a letra dividida em estrofes e refrão (um bloco de cada vez, com o botão "+ Adicionar bloco").

### 3. Preencha o Lower Third

Na aba **Lower Third**, toque no slot que quer preencher (ex.: "Celebrante") e preencha nome, função, a leitura do dia e o tempo litúrgico. Faça o mesmo para o leiturista ou qualquer outro slot que a celebração de hoje precisar. Toque em **"Salvar alterações"**. Isso só guarda os dados — ainda não aparece na tela até você tocar em "Mostrar este slot" mais tarde.

### 4. Cadastre os avisos do ticker

Na aba **Ticker**, adicione cada aviso, intenção de oração ou aniversariante da semana, um de cada vez, escolhendo o tipo e escrevendo o texto. Pode reordenar com as setinhas ↑↓, e desligar um item específico sem apagar ele (útil para reaproveitar de uma semana para outra).

### 5. Configure a contagem regressiva (se for usar)

Na aba **Ao Vivo**, ligue a **"Contagem regressiva"** e escolha o horário que a missa começa. Escolha também o que acontece quando a contagem chegar a zero: trocar direto para o bug AO VIVO, ou mostrar uma mensagem tipo "Iniciando...".

## Durante a transmissão

- **Legenda**: na aba Legenda, escolha a música (se ainda não tiver escolhido) e toque em **"Mostrar legenda"**. Use **"Próxima estrofe"** para avançar conforme a música anda. Toque em **"Esconder legenda"** entre uma música e outra — a posição fica guardada, então quando mostrar de novo continua de onde parou.
- **Lower Third**: na aba Lower Third, toque no slot que quer mostrar (ex.: trocar de "Celebrante" para "Leiturista" na hora da leitura) e toque em **"Mostrar este slot"**. Se tiver configurado para esconder sozinho depois de alguns segundos, não precisa fazer nada — some automaticamente.
- **Ticker**: ligue o interruptor **"Ticker no ar"** na aba Ticker quando quiser que os avisos comecem a rodar no rodapé, e desligue quando não quiser mais.
- **Contagem / Ao Vivo**: a contagem regressiva conta sozinha até zero. Se você escolheu o modo "mensagem", assim que a missa realmente começar, vá na aba Ao Vivo e ligue o interruptor **"Bug AO VIVO"** manualmente — isso é proposital, para o sistema nunca "adivinhar" que a missa começou sem alguém confirmar.

## Depois da missa

Não precisa fazer nada obrigatoriamente. Se quiser organizar a lista de celebrações, entre na aba **Saída** da celebração e desligue o interruptor **"Celebração ativa"** — ela some da lista principal do painel (mas continua existindo, dá para mostrar de novo marcando "Mostrar arquivadas" na tela inicial).

## Testando antes de colar no OBS

Na aba **Saída**, cada uma das 4 URLs tem um link **"Abrir"** — clique para conferir num navegador comum se o texto/lower third/ticker está aparecendo certo, antes de colocar no OBS. É normal a página aparecer com fundo branco nesse teste (fora do OBS não tem vídeo atrás da tela para mostrar através do fundo transparente).

## Perguntas frequentes

**A legenda/lower third não aparece na tela do OBS.**
Confira: (1) você tocou no botão de mostrar/ativar no painel? (2) a Fonte de Navegador no OBS está usando o link certo dessa celebração? (3) tente recarregar a Fonte de Navegador no OBS (botão direito → Atualizar), caso a internet tenha caído por um instante.

**Mudei algo no painel e demorou para aparecer na saída.**
Normalmente é quase instantâneo (menos de 1 segundo). Se demorar bastante, confira a conexão de internet do computador que roda o OBS.

**Esqueci a senha do painel.**
Peça para a pessoa responsável pela pastoral de comunicação gerar uma nova (ela consegue trocar sem mexer no código, só rodando um comando e atualizando uma configuração).

**Preciso adicionar as URLs no OBS pela primeira vez — como faço?**
Veja a seção "Como pegar as URLs de saída para o OBS" no arquivo `README.md` deste projeto — é um passo a passo com as opções certas para marcar/desmarcar em cada Fonte de Navegador. Normalmente isso é feito uma vez só, por quem monta a cena no OBS.
