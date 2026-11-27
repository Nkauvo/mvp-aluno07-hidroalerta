# Projeto Final Mobile II — HidroAlerta Diário (Aluno 07)

## 1. Situação-Problema
Estudantes e trabalhadores passam horas no computador e esquecem de beber água regularmente ao longo do dia.

## 2. Escopo Obrigatório do MVP
- **Autenticação:** Login e Cadastro via Supabase Auth
- **Banco de Dados (CRUD):** Persistência no PostgreSQL (Supabase)
- **Recurso Nativo (Capacitor):** Notificações (`@capacitor/local-notifications`)

## 3. Jornada de Telas (Mobile-First)
1. **Login / Cadastro** — Autenticação por e-mail e senha via Supabase Auth (com modo demonstração local caso as variáveis do Supabase ainda não estejam configuradas).
2. **Meta Diária & Progresso (Feed / Listagem CRUD)** — Anel/barra de progresso da meta diária (ml), ajuste da meta diária e listagem completa dos registros de água do dia com criação rápida, edição de quantidade e exclusão.
3. **Registrar Copo & Agendar Alerta (Ação Nativa)** — Atalhos na Thumb Zone para registrar copos/garrafas (200 ml, 300 ml, 500 ml ou valor personalizado) e agendamento de lembretes nativos recorrentes ou pontuais usando `@capacitor/local-notifications` (com fallback para Notification API / feedback visual no navegador).

## 4. Modelagem SQL Inicial
```sql
create table registros_agua (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  quantidade_ml int not null,
  data_registro date default current_date,
  hora timestamptz default now()
);
```

> O script completo com políticas de segurança **Row Level Security (RLS)** e suporte opcional à meta diária por usuário está em [`supabase/schema.sql`](supabase/schema.sql).

## 5. Checklist Aula 17 (Kickoff)
- [x] Protótipo das telas principais desenhado (Thumb Zone) — [`docs/prototipo-thumb-zone.md`](docs/prototipo-thumb-zone.md)
- [x] Projeto React + Vite + Tailwind + Capacitor inicializado
- [x] Repositório `mvp-aluno07-hidroalerta` público e sincronizado no GitHub

## Download do APK (Android)
- Arquivo no repositório: [`apk/HidroAlerta-Diario.apk`](apk/HidroAlerta-Diario.apk)
- Download direto para celular: [Baixar HidroAlerta-Diario.apk](https://github.com/Nkauvo/mvp-aluno07-hidroalerta/raw/main/apk/HidroAlerta-Diario.apk)

## Stack & Dependências
- **Frontend:** React 19 + Vite + Tailwind CSS v4 + Lucide Icons
- **Backend / Auth / DB:** `@supabase/supabase-js` (Supabase Auth + PostgreSQL)
- **Mobile Híbrido / Nativo:** `@capacitor/core`, `@capacitor/cli`, `@capacitor/local-notifications`

## Como Configurar e Rodar

### 1. Variáveis de Ambiente (Supabase)
Copie `.env.example` para `.env` e preencha com as credenciais do seu projeto Supabase:
```bash
cp .env.example .env
```
Execute o SQL em [`supabase/schema.sql`](supabase/schema.sql) no **SQL Editor** do painel do Supabase.

> **Nota:** Se `.env` não estiver preenchido, o app continua funcionando em **Modo Demo Local** (usando `localStorage`) para que você possa testar todas as telas e o protótipo imediatamente.

### 2. Executar na Web (Dev)
```bash
npm install
npm run dev
```

### 3. Gerar Build & Sincronizar com Capacitor (Android/iOS)
```bash
npm run build
npx cap add android   # na primeira vez
npx cap sync
npx cap open android
```
<img width="125" height="545" alt="unnamed (2)" src="https://github.com/user-attachments/assets/519ff024-901e-41af-b2ea-f96118d566a0" />
<img width="125" height="545" alt="unnamed (1)" src="https://github.com/user-attachments/assets/ee12e01c-6b7d-41fc-857f-6c0e51cdde59" />
<img width="125" height="545" alt="unnamed" src="https://github.com/user-attachments/assets/eccbe238-dc80-49e9-b6d8-57a637b62fef" />
