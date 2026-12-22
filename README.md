# Cipoense: front-end

App da Associação Desportiva Cipoense, para organizar os atletas, os treinos e o desempenho da base. Um só código para web, Android e iOS.

Ele depende da API do [Cipoense-Back-end](https://github.com/Joaobatiist/Cipoense-Back-end).

## Tecnologias

Expo 54, React Native 0.81, React 19, expo-router, TypeScript e axios.

## Telas

| Tela | Quem usa |
|---|---|
| Agenda e comunicados | supervisor, coordenador e técnico |
| Lista de presença | supervisor, coordenador e técnico |
| Avaliação, relatórios e análise da IA | supervisor, coordenador e técnico |
| Lista e cadastro de atletas | supervisor e coordenador |
| Lista e cadastro de funcionários | supervisor e coordenador |
| Documentos e estoque | supervisor e coordenador |
| Início e perfil do atleta | atleta |

O menu muda conforme o cargo. Quem decide o que cada um pode ver é o back-end; esconder no app é só para facilitar o uso.

## Rodar

Precisa do Node 22.

1. `npm ci`
2. Copie `.env.example` para `.env` e coloque o endereço do back-end em `EXPO_PUBLIC_API_BASE_URL`. No celular use o IP do computador, não `localhost`.
3. Suba o back-end.
4. `npm run web` (ou `npm start` para escolher a plataforma). Mudou o `.env`? Reinicie com `npx expo start --clear`.

Na web, o endereço do front precisa estar em `CORS_ALLOWED_ORIGINS` no back-end. `localhost:8080` e `localhost:8081` já estão.

Antes de subir uma alteração: `npx tsc --noEmit` e `npm run lint`.

O `.env` não vai para o git. Tudo que começa com `EXPO_PUBLIC_` fica visível para quem usa o app, então nunca coloque senha ou chave ali.

### Publicar a web

`npm run build` gera o site em `web-build`. Com Docker, passe o endereço da API na hora de montar:

```
docker build --build-arg EXPO_PUBLIC_API_BASE_URL=https://sua-api.com -t cipoense-front .
```

## Pastas (`src`)

| Pasta | O que tem |
|---|---|
| `app` | Telas. O caminho do arquivo é a rota: `app/tarefas/documentos.tsx` abre em `/tarefas/documentos` |
| `components/ui` | Peças básicas do visual: botão, campo, janela, seletor, avisos, cartões, rolagem |
| `components/layout` | Menu e moldura das telas (lateral no computador, barra embaixo no celular) |
| `components` | Partes de tela reaproveitadas, por assunto |
| `hooks` | Estado e regras de cada tela |
| `services` | Chamadas à API, um arquivo por assunto |
| `types` | Formatos que a API envia e recebe |
| `constants` | Rotas, menu, tema (cores e fontes), tamanhos de tela, posições e subdivisões |
| `utils` | Avisos, datas, arquivos |

O caminho é sempre o mesmo: tela → hook → service → `services/api.ts`.

## Visual

- Cores do escudo: azul-marinho, azul e dourado. Fontes: Barlow e Barlow Condensed. Tudo em `constants/theme.ts`.
- Celular até 699 px, tablet de 700 a 1023 e computador a partir de 1024 (`constants/breakpoints.ts`).
- As animações de entrada respeitam a opção "reduzir movimento" do aparelho.

## Regras

- Toda chamada passa por `services/api.ts`, que envia o token. Resposta 401 encerra a sessão e volta ao login. Resposta 403 só mostra a mensagem.
- Mensagens na tela: `utils/aviso.ts`. Confirmação antes de excluir: `confirmar`, no mesmo arquivo.
- Quem está logado e o cargo: `hooks/useAuth.ts`.
- Fotos e PDFs exigem o token: use `FotoAtleta` ou `arquivoService.baixar`, nunca a URL direto.

### Para criar uma tela

1. Crie o arquivo em `app/`, em minúsculas e com hífen.
2. Inclua o caminho em `constants/routes.ts`. Se o técnico não puder abrir, inclua também em `ROTAS_GESTAO`.
3. Se ela for para o menu, inclua em `constants/menu.ts`.
4. Monte com `Tela` ou `TelaLista` e as peças de `components/ui`. Cores e fontes vêm de `constants/theme.ts`.
