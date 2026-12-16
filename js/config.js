// ============================================================
//  CONFIGURAÇÃO DO SISTEMA — Projeto Vida
// ============================================================
//
//  1) Enquanto você NÃO colar a configuração do Firebase abaixo,
//     o sistema funciona em "MODO DEMONSTRAÇÃO": tudo fica salvo
//     só no seu navegador (ótimo para testar, mas as outras
//     pessoas NÃO veem a mesma lista).
//
//  2) Para usar de verdade com o grupo, siga o passo a passo do
//     arquivo README.md (seção "Colocando no ar") e cole aqui os
//     dados que o Firebase te mostrar.
// ============================================================

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBvlgMF_WS-LxJlw8ftU6AQLKH_8qyHxIU",
  authDomain: "projeto-vida-acbd7.firebaseapp.com",
  projectId: "projeto-vida-acbd7",
  storageBucket: "projeto-vida-acbd7.firebasestorage.app",
  messagingSenderId: "364463822414",
  appId: "1:364463822414:web:e0c18799575d25be1c151f",
};

// "UID do usuário" de quem é ADM (copie em Firebase > Authentication >
// Usuários, coluna "UID do usuário"). Precisa ser igual ao do firestore.rules.
// Usamos o UID (e não o e-mail) para o seu e-mail não ficar público no site.
export const ADMIN_UIDS = ["097u7yJiEnX2JIM9A1U9S5PjsVB2", "kfOnof4halPlRDeS3aGwuydGlVt2"];

// Senha do ADM usada SOMENTE no modo demonstração.
export const SENHA_DEMO = "vida123";

// Nome do grupo (aparece no texto do WhatsApp).
export const NOME_GRUPO = "Projeto Vida";
