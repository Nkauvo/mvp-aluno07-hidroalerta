# Protótipo Mobile-First (Thumb Zone) — HidroAlerta Diário

Todas as telas foram projetadas para uso confortável com uma mão (região natural do polegar no terço inferior da tela — **Thumb Zone**):
- **Terço Superior (Zona de Visualização):** Status, saudação, indicador de progresso diário e histórico/lista rolável.
- **Terço Inferior (Zona do Polegar):** Botões principais (CTAs), seleção rápida de ml, envio de formulário e barra de navegação fixa inferior (`Bottom Tab Bar`).

---

## Tela 1 — Login / Cadastro

```text
+-----------------------------------+
|  [ Zona de Leitura / Marca ]      |
|                                   |
|        ( Ícone Gota d'Água )      |
|        HidroAlerta Diário         |
|   "Hidratação no ritmo do foco"   |
|                                   |
|  +-----------------------------+  |
|  | [ Entrar ]  |  [ Cadastrar ]|  |
|  +-----------------------------+  |
|                                   |
|  --- THUMB ZONE (Acesso Fácil) -- |
|  E-mail: [ student@email.com   ]  |
|  Senha:  [ •••••••••••         ]  |
|                                   |
|  [  Entrar no HidroAlerta  ->  ]  |  <- CTA Principal na Thumb Zone
|  [  Testar em Modo Demo Local  ]  |
+-----------------------------------+
```

---

## Tela 2 — Meta Diária & Progresso (Feed CRUD)

```text
+-----------------------------------+
|  Olá, Aluno!         [Sair]       |
|  +-----------------------------+  |
|  |  Progresso de Hoje          |  |
|  |   1.450 ml / 2.500 ml (58%) |  |
|  |   [===========-------]      |  |
|  |   Meta: 2.500 ml  [Editar]  |  |
|  +-----------------------------+  |
|                                   |
|  Registros de Hoje (Feed CRUD)    |
|  +-----------------------------+  |
|  | 💧 300 ml   09:15  [✏️] [🗑️] |  |
|  | 💧 500 ml   11:40  [✏️] [🗑️] |  |
|  | 💧 250 ml   14:10  [✏️] [🗑️] |  |
|  +-----------------------------+  |
|                                   |
|  --- THUMB ZONE (Navegação) ----- |
|  [ + Registrar Copo Rápido ]      |  <- CTA flutuante no polegar
|  [ Progresso ]   |   [ Alertas ]  |  <- Bottom Tab Bar fixa
+-----------------------------------+
```

---

## Tela 3 — Registrar Copo & Agendar Alerta (Ação Nativa)

```text
+-----------------------------------+
|  Registrar & Alertas              |
|  +-----------------------------+  |
|  | Próximo Lembrete Agendado   |  |
|  | 🔔 A cada 60 min (Ativo)    |  |
|  | Próximo toque: ~15:10       |  |
|  +-----------------------------+  |
|                                   |
|  Lembretes Ativos (@capacitor)    |
|  • Lembrete #101 - Beber água     |
|                                   |
|  --- THUMB ZONE (Ações) --------- |
|  Registrar Agora:                 |
|  [ 200ml ]  [ 300ml ]  [ 500ml ]  |  <- Toque único com polegar
|  [ Outro ml ]  [ + Registrar ]    |
|                                   |
|  Agendar Alerta Nativo:           |
|  [ 30m ] [ 60m ] [ 90m ]          |
|  [ 🔔 Agendar Lembrete Nativo ]   |  <- Ação Nativa Capacitor
|  [ Progresso ]   |   [ Alertas ]  |  <- Bottom Tab Bar fixa
+-----------------------------------+
```
