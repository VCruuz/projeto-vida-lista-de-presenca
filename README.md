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
- Digite seu e-mail e senha de ADM e toque em **Entrar**.
- O **Painel do ADM** (borda tracejada) aparece no topo da página. Só você vê esse painel.

### 2. Lançar a lista (primeira vez)
Antes de liberar as inscrições, o painel pede **obrigatoriamente**:
- 🏥 **Hospital** — ex.: “Hospital Santa Casa”
- 📅 **Data** da visita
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

## 🚀 Colocando no ar para o grupo (grátis, com Firebase)

Para todo mundo ver **a mesma lista**, ela precisa ficar guardada na internet. Vamos usar o
**Firebase** (do Google), que é gratuito para este uso.

### Passo 1 — Criar o projeto
1. Acesse **console.firebase.google.com** e entre com sua conta Google.
2. **Criar projeto** → nome “projeto-vida” → pode desativar o Google Analytics → **Criar**.

### Passo 2 — Criar o banco de dados
1. No menu: **Criação → Firestore Database → Criar banco de dados**.
2. Escolha a localização `southamerica-east1 (São Paulo)` → **modo de produção** → **Criar**.
3. Abra a aba **Regras**, apague tudo e cole o conteúdo do arquivo `firestore.rules` deste projeto.
4. **Troque `SEU_EMAIL_ADM@gmail.com` pelo seu e-mail** e clique em **Publicar**.

### Passo 3 — Criar o login do ADM
1. Menu **Criação → Authentication → Vamos começar**.
2. Em **Método de login**, ative **E-mail/senha**.
3. Na aba **Usuários → Adicionar usuário**: coloque seu e-mail e uma senha forte.
   (Para ter mais de um ADM, adicione outros usuários e coloque os e-mails nas regras e no `config.js`.)

### Passo 4 — Ligar o site ao Firebase
1. Em **⚙️ Configurações do projeto → Seus apps**, clique no ícone **`</>`** (Web), dê um nome e registre.
2. O Firebase mostra um bloco `firebaseConfig = { apiKey: ..., ... }`.
3. Abra `js/config.js` e cole esses valores dentro de `FIREBASE_CONFIG`.
4. No mesmo arquivo, troque `SEU_EMAIL_ADM@gmail.com` pelo seu e-mail em `ADMIN_EMAILS`.

> Esses dados do `firebaseConfig` não são secretos: quem protege a lista são as **regras** do Passo 2.

### Passo 5 — Publicar o site
**Opção A — Firebase Hosting** (recomendado; funciona mesmo com repositório privado):

```bash
npm install -g firebase-tools
```

```bash
firebase login
```

```bash
firebase use --add
```

```bash
firebase deploy
```

O terminal mostra o link (ex.: `https://projeto-vida.web.app`). É esse link que você manda no grupo.

**Opção B — GitHub Pages**: no GitHub, vá em **Settings → Pages**, escolha a branch e a pasta `/ (root)`.
(Repositório privado só tem Pages em plano pago; nesse caso use a opção A.)

---

## 📁 Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | A página |
| `css/style.css` | Visual (cores do Projeto Vida) |
| `js/config.js` | **Onde você cola a configuração do Firebase e o e-mail do ADM** |
| `js/logica.js` | Regras da lista (vagas, espera, desistência, texto do WhatsApp) |
| `js/store.js` | Salvar/ler a lista (Firebase ou modo demonstração) |
| `js/app.js` | Telas e botões |
| `firestore.rules` | Segurança do banco de dados |
| `assets/logo.png` | Logo |
