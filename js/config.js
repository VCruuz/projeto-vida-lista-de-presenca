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
  apiKey: "COLE_AQUI",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

// E-mail(s) de quem é ADM (o mesmo e-mail cadastrado no Firebase
// Authentication). Precisa ser igual ao que está no firestore.rules.
export const ADMIN_EMAILS = ["SEU_EMAIL_ADM@gmail.com"];

// Senha do ADM usada SOMENTE no modo demonstração.
export const SENHA_DEMO = "vida123";

// Nome do grupo (aparece no texto do WhatsApp).
export const NOME_GRUPO = "Projeto Vida";
