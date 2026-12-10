# Portfolio — Leonardo

Angular 22, PHP puro, GSAP, Lenis e Three.js.

## Desenvolvimento

Requisitos: Node.js compatível com Angular CLI 22.3 (22.22.3+, 24.15+ ou 26+ nas respectivas linhas suportadas), npm e PHP 8.x.

Na raiz do projeto, execute `npm ci`.

Terminal 1: `php -S localhost:8000 -t backend`

Terminal 2: `npm start`

Abra http://localhost:4200. O proxy Angular encaminha `/api` ao PHP.

## Dados

Edite `backend/data/profile.php` para alterar o perfil, foto e links. Os contatos vazios permanecem ocultos; nenhum dado pessoal foi inventado. A seção de projetos mantém o conteúdo original.

## Produção

Execute `npm run build`. Publique `dist/portfolio/browser` como raiz pública e disponibilize `/api/profile.php` no mesmo domínio, preservando a estrutura PHP `api` e `data` (mantenha `data` fora do acesso público ou bloqueie seu acesso direto). O proxy Angular é exclusivo do desenvolvimento.
