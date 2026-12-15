# 🎶 Projeto Vida — Lista de Presença

Sistema para organizar quem vai tocar nos hospitais: **Eu vou**, **Não vou**, **Espera** automática,
contador de vagas, painel do ADM e envio da lista para o WhatsApp.

---

## 👥 Como funciona para os participantes

1. Abrem o link, digitam o nome e tocam em **✅ Eu vou** ou **❌ Não vou**.
2. Se a lista já estiver cheia, quem tocou em **Eu vou** entra na **⏳ Espera** automaticamente.
3. Quem está confirmado vê o botão **Desistir** ao lado do próprio nome (aparece no celular em que a pessoa se inscreveu).
   Quem trocou de celular é só digitar o mesmo nome e tocar em **❌ Não vou**: dá o mesmo resultado.
4. Quando alguém desiste, **o primeiro da espera entra no lugar sozinho** (com a etiqueta “veio da espera”).
5. No topo aparece **quantas vagas ainda faltam**.

---

## 🛠️ Manual do ADM (passo a passo)

### 1. Entrar como ADM
- Toque no botão **⚙️ Área do ADM** (canto superior direito).
- Digite seu e-mail e senha de ADM (os do Firebase) e toque em **Entrar**.
- O **Painel do ADM** (borda tracejada) aparece no topo da página. Só você vê esse painel.

### 2. Lançar a lista (primeira vez)
Antes de liberar as inscrições, o painel pede **obrigatoriamente**:
- 🏥 **Hospital** — ex.: “Hospital Santa Casa”
- 📅 **Data** da visita (não dá para escolher um dia que já passou)
- 👥 **Vagas** — digite o número ou toque nos atalhos **12**, **20** ou **30**
- ⏰ Horário (opcional)

Toque em **🚀 Lançar lista**. Pronto: mande o link no grupo do WhatsApp.

### 3. Mudar hospital, data ou quantidade de vagas
Com a lista aberta, altere os campos do painel e toque em **💾 Salvar alterações**.
- **Aumentou as vagas?** O pessoal da espera sobe automaticamente.
- **Diminuiu as vagas?** O sistema avisa, e os últimos que se inscreveram voltam para o começo da espera.

### 4. Tirar alguém da lista
Como ADM, você vê:
- **Desistir / Sair da espera** em todos os nomes: move a pessoa para “Não vão” (e sobe o próximo da espera).
- **✕** em todos os nomes: apaga o nome de vez (útil para nome repetido ou digitado errado).

### 5. Fechar a lista
Toque em **🔒 Fechar lista**. Ninguém mais consegue se inscrever ou desistir.
Mudou de ideia? Toque em **🔓 Reabrir lista**.

### 6. Mandar a lista no WhatsApp
Na parte de baixo, em **📲 Enviar para o WhatsApp**, a lista já aparece pronta e formatada:
- **📋 Copiar texto** → cole no grupo, ou
- **💬 Abrir no WhatsApp** → abre o WhatsApp para você escolher o grupo e enviar.

### 7. Resetar para um novo dia
Toque em **🔄 Resetar para novo dia**. Vai abrir uma janela em que é **obrigatório** preencher:
o **novo hospital**, a **nova data** e a **quantidade de vagas**. Ao confirmar, todos os nomes
são apagados e a nova lista já abre para inscrições.

> 💡 Dica: antes de resetar, copie a lista antiga para o WhatsApp para ficar registrada.

### 8. Sair
Toque em **Sair** no painel do ADM.

---

## 🧪 Testando agora (modo demonstração)

Sem configurar nada, o sistema roda em **modo demonstração**: os dados ficam **só no seu navegador**.
Serve para você conhecer as telas. A senha do ADM nesse modo é **`vida123`** (dá para trocar em `js/config.js`).

Para abrir no computador, dentro da pasta do projeto:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

---

## 🚀 Colocando no ar para o grupo (grátis, com Firebase + GitHub Pages)

Para todo mundo ver **a mesma lista**, ela precisa ficar guardada na internet. O **Firebase** (do Google)
guarda a lista de graça, e o **GitHub Pages** hospeda o site de graça.

### Passo 1: Criar o projeto no Firebase
1. Acesse **console.firebase.google.com** e entre com sua conta Google.
2. Clique em **Criar projeto**, dê o nome “projeto-vida” (pode desativar o Google Analytics) e confirme.

### Passo 2: Criar o login do ADM
1. No menu, vá em **Criação → Authentication → Vamos começar**.
2. Em **Método de login**, ative **E-mail/senha** e salve.
3. Na aba **Usuários**, clique em **Adicionar usuário** e cadastre seu e-mail e uma senha forte.
4. Copie o **UID do usuário** que aparece na tabela (um código parecido com `a1B2c3D4...`).

### Passo 3: Criar o banco de dados
1. No menu, vá em **Criação → Firestore Database → Criar banco de dados**.
2. Escolha a localização `southamerica-east1 (São Paulo)` e o **modo de produção**.
3. Abra a aba **Regras**, apague tudo e cole o conteúdo do arquivo `firestore.rules`.
4. **Troque `COLE_O_UID_AQUI` pelo UID** do Passo 2 e clique em **Publicar**.

### Passo 4: Ligar o site ao Firebase
1. Em **⚙️ Configurações do projeto → Seus apps**, clique no ícone **`</>`** (Web), dê um nome e registre o app.
2. O Firebase mostra um bloco `firebaseConfig = { apiKey: ..., ... }`.
3. No arquivo `js/config.js`, cole esses valores em `FIREBASE_CONFIG` e coloque o UID em `ADMIN_UIDS`.

> Os dados do `firebaseConfig` e o UID **não são secretos** (aparecem em qualquer site feito com Firebase).
> Quem protege a lista são as **regras** do Passo 3. Nunca coloque sua **senha** em nenhum arquivo.

### Passo 5: Publicar o site (GitHub Pages)
1. No GitHub, abra o repositório e vá em **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**, selecione a branch do projeto e a pasta **`/ (root)`**, e clique em **Save**.
3. Em 1 ou 2 minutos aparece o link (ex.: `https://SEU-USUARIO.github.io/Sistema-Hospitais/`). É esse link que você manda no grupo.

### Passo 6: Liberar o domínio no Firebase
Para o login do ADM funcionar no link do GitHub, vá em **Authentication → Configurações → Domínios autorizados**,
clique em **Adicionar domínio** e coloque `SEU-USUARIO.github.io`.

---

## 📁 Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | A página |
| `css/style.css` | Visual (cores do Projeto Vida) |
| `js/config.js` | **Onde você cola a configuração do Firebase e o UID do ADM** |
| `js/logica.js` | Regras da lista (vagas, espera, desistência, texto do WhatsApp) |
| `js/store.js` | Salvar/ler a lista (Firebase ou modo demonstração) |
| `js/app.js` | Telas e botões |
| `firestore.rules` | Segurança do banco de dados |
| `firebase.json` | Usado só se publicar pelo Firebase Hosting (opcional) |
| `assets/logo.png` | Logo |
