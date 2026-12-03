# Hockey de Robôs
 
> Jogo multiplayer de hóquei de robôs, 3 × 3, jogado direto no navegador.
> Projeto do **PAC** do curso de **Engenharia de Software** da **Católica SC** (2026).
 
[![Jogar agora](https://img.shields.io/badge/🎮_Jogar_agora-hockey.catolica.digital-9b1536?style=for-the-badge)](https://hockey.catolica.digital)
 
| | |
| --- | --- |
| **Jogo** | https://hockey.catolica.digital |
| **Guia de regras** | https://hockey.catolica.digital/guia |
| **Quem fez** | https://hockey.catolica.digital/alunos |
 
Cada partida acontece em uma sala criada por um anfitrião, que compartilha um código de 5 caracteres (ou um link) com os colegas. As regras são baseadas no hóquei de robôs da RoboCore® (revisão de 15/01/2024).
 
---
 
## Sumário
 
- [Sobre o projeto](#sobre-o-projeto)
- [Como jogar](#como-jogar)
- [Arquitetura](#arquitetura)
- [Protocolo WebSocket](#protocolo-websocket)
- [Decisões técnicas](#decisões-técnicas)
- [Qualidade e CI/CD](#qualidade-e-cicd)
- [Rodando localmente](#rodando-localmente)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Design](#design)
- [Equipe](#equipe)
 
---
 
## Sobre o projeto
 
Este é um projeto de turma desenvolvido na disciplina de Engenharia de Software, no contexto do PAC da Católica SC. A turma trabalhou sobre uma base de código existente e a evoluiu como um software real, em produção, com:
 
- servidor de jogo em tempo real com física autoritativa;
- salas isoladas com lobby, placar e cronômetro;
- tratamento de latência no cliente (netcode);
- testes automatizados e pipeline de CI/CD;
- páginas de guia de regras e de créditos;
- identidade visual da instituição.
 
O objetivo é que a turma jogue junto e que o trabalho seja mostrado como um projeto público e funcional, e não como uma maquete.
 
## Como jogar
 
1. Abra **https://hockey.catolica.digital** e **crie uma sala** (ou entre em uma com o código).
2. Compartilhe o **código de 5 caracteres** ou o link `?sala=CODIGO`.
3. Cada jogador escolhe uma vaga no **Time Azul** ou no **Time Vermelho**.
4. O anfitrião inicia a partida. **Vagas vazias são jogadas pelo computador.**
 
| Item | Detalhe |
| --- | --- |
| Controles | `W` `A` `S` `D` ou setas do teclado |
| Times | 3 × 3: atacante (ATK), ala (ALA) e goleiro (GOL) |
| Duração | 5 minutos |
| Empate | Morte súbita (golden goal) |
| Plataforma | Navegador no computador, com teclado |
 
O guia completo de regras está em [`/guia`](https://hockey.catolica.digital/guia) e os créditos em [`/alunos`](https://hockey.catolica.digital/alunos).
 
## Arquitetura
 
```mermaid
flowchart LR
    subgraph Cliente["Navegador (public/)"]
        UI["game.js<br/>lobby, canvas, resultado"]
        NET["netcode.js<br/>interpolação e extrapolação"]
    end
 
    subgraph Servidor["Node.js (backend/)"]
        SRV["server.js<br/>HTTP + WebSocket"]
        RM["RoomManager<br/>salas por código"]
        ROOM["Room<br/>lobby + partida"]
        PHY["physics.js<br/>física pura"]
    end
 
    UI <--> NET
    NET <-- "WebSocket (JSON)" --> SRV
    SRV --> RM --> ROOM --> PHY
    SRV -- "arquivos estáticos" --> UI
```
 
**Responsabilidades**
 
- `server.js` cuida só do transporte: serve os arquivos estáticos, expõe `/health` e encaminha as mensagens do WebSocket.
- `RoomManager` cria e encontra salas (limite de 500 simultâneas).
- `Room` guarda o lobby, os slots, o placar, o tempo e o laço da partida. Funciona com qualquer objeto `{ id, ws, room, slot }`, o que permite testá-la sem rede.
- `physics.js` é física pura: opera sobre um `world` sem conhecer rede, salas ou tempo real.
- `constants.js` define o ringue, os tempos e a formação inicial.
 
O ringue oficial (7,3 × 3,7 m) é representado em um canvas lógico de **600 × 800**, girado 90°: os gols ficam no topo e no fundo.
 
## Protocolo WebSocket
 
Todas as mensagens são JSON com um campo `type`.
 
**Cliente → servidor**
 
| `type` | Função |
| --- | --- |
| `ping` | Mede a latência |
| `create_room` | Cria uma sala e entra nela como anfitrião |
| `join_room` | Entra em uma sala pelo `code` |
| `leave_room` | Sai da sala |
| `join` | Ocupa uma vaga (`slot`) com um `name` |
| `start_game` | Inicia a partida (somente o anfitrião) |
| `input` | Envia as teclas pressionadas (`keys`) |
| `restart` | Reinicia após o fim da partida |
 
**Servidor → cliente**
 
| `type` | Função |
| --- | --- |
| `welcome`, `config` | Identificador do cliente e dimensões do ringue |
| `room_joined`, `room_left` | Confirmação de entrada e saída |
| `lobby` | Estado do lobby (vagas, anfitrião) |
| `joined`, `start` | Vaga confirmada e início da partida |
| `state` | Posições de robôs e disco, ~60 vezes por segundo |
| `goal`, `overtime`, `ended` | Eventos da partida |
| `pong`, `error` | Resposta ao ping e erros de uso |
 
## Decisões técnicas
 
**Servidor autoritativo.** A física roda só no servidor, e o cliente apenas envia teclas e desenha o estado recebido. Isso evita divergências entre jogadores.
 
**Laço de jogo com relógio monotônico.** Cada passo é agendado por `nextStepAt += TICK_MS`, e não por "tempo depois do último passo", para não acumular atraso. Se o processo travar, o servidor recupera no máximo 5 passos de uma vez e só envia o último estado pela rede.
 
**Netcode no cliente.** O servidor fica nos EUA e os jogadores no Brasil, com cerca de 170 ms de latência. Como o WebSocket usa TCP, a perda de um pacote congelaria a tela. Por isso o cliente:
 
- interpola um pouco no passado, com atraso adaptativo de 50 a 100 ms;
- extrapola pela última velocidade conhecida por até 200 ms quando os dados atrasam;
- converge suavemente para a posição real quando os dados voltam;
- faz *snap* em saltos grandes, como a reposição após um gol.
 
**Códigos de sala legíveis.** O alfabeto omite caracteres ambíguos (`0/O`, `1/I/L`), para o código ser ditado em sala de aula sem erro.
 
**Sem build no frontend.** HTML, CSS e JavaScript puro, servidos pelo mesmo processo Node. Não há framework nem bundler, e o Bootstrap 5 vem por CDN na página do jogo.
 
## Qualidade e CI/CD
 
```bash
cd backend
npm test        # node --test
```
 
Há testes unitários de **física**, **salas** e **netcode**, além de um smoke test ponta a ponta (`scripts/smoke-rooms.js`) que cria uma sala com um cliente, entra com outro e confirma que ambos recebem o mesmo lobby.
 
O workflow `.github/workflows/deploy.yml` roda a cada push ou pull request na `main`:
 
1. verificação de sintaxe de todos os `.js`;
2. testes unitários;
3. smoke test com o servidor no ar (`/health`, salas, `/guia`, `/alunos`);
4. build da imagem Docker;
5. **deploy no Railway**, apenas em push na `main` e depois que o CI passa.
 
O Railway usa o `Dockerfile` e verifica a saúde do serviço em `GET /health`.
 
> Segredos necessários no repositório (ambiente `production`): `RAILWAY_TOKEN` e `RAILWAY_SERVICE_ID`.
 
## Rodando localmente
 
Pré-requisito: **Node.js 20 ou superior**.
 
```bash
git clone <url-do-repositorio>
cd projeto_hockey/backend
npm install
npm start
```
 
Acesse http://localhost:3000 (a versão em produção está em https://hockey.catolica.digital). O terminal também mostra o endereço da rede local, para jogar com outras pessoas na mesma rede. A porta pode ser alterada com a variável `PORT`.
 
Para desenvolvimento com recarga automática: `npm run dev`.
 
**Com Docker**
 
```bash
docker build -t hockey .
docker run -p 3000:3000 hockey
```
 
## Estrutura de pastas
 
```
├── backend/
│   ├── server.js              # HTTP (estáticos, /health) e WebSocket
│   ├── game/
│   │   ├── constants.js       # Ringue, tempos, formação
│   │   ├── physics.js         # Física pura
│   │   ├── Room.js            # Lobby e partida de uma sala
│   │   └── RoomManager.js     # Criação e busca de salas
│   ├── scripts/smoke-rooms.js # Smoke test ponta a ponta
│   └── test/                  # physics, rooms, netcode
├── public/
│   ├── index.html             # Home: criar ou entrar em sala
│   ├── game.js                # Lobby, partida e resultado
│   ├── netcode.js             # Netcode do cliente
│   ├── guia.html              # Guia de regras
│   ├── alunos.html / .js      # Créditos
│   ├── data/alunos.json       # Equipe e alunos
│   ├── style.css, zine.css    # Estilos
│   └── fonts/                 # Montserrat, Poppins, Permanent Marker
├── DESIGN.md                  # Sistema de design
├── PRODUCT.md                 # Contexto e princípios do produto
├── Dockerfile
├── railway.json
└── .github/workflows/deploy.yml
```
 
## Design
 
A identidade visual segue a da Católica SC: vinho `#9b1536`, Montserrat como fonte principal e Poppins nos botões. O estilo é de "zine": marcador sobre papel pautado, com os robôs amarelos do jogo como guias.
 
- [`DESIGN.md`](DESIGN.md): cores, tipografia e componentes.
- [`PRODUCT.md`](PRODUCT.md): público, propósito e princípios do produto.
 
Metas de acessibilidade: contraste WCAG AA, navegação por teclado e textos legíveis em projetor.
 
## Equipe
 
**Instituição:** Católica SC, curso de Engenharia de Software, 2026
 
**Professores e coordenação**
 
- Mauricio Henning, coordenador do curso de Engenharia de Software
- Mirian Bernadete Bertoldi Oberziner, coordenadora da extensão
- Luiz Almeida Junior, professor do PAC
 
**Código original do jogo:** Lucas Heiler ([@LucasHeiler24](https://github.com/LucasHeiler24))
 
**Turma**
 
Alisson de Carvalho · Ana Paula Morais Iuds · Andrielly Maria Fachin · Ariel da Silva Hames · Arthur Athos Andrade da Costa Bergamo · Ayra Rodrigues Camelo · Brayan Marques Eger · Bruno Gabriel Rhoden · Carlos Daniel da Silva Machado · Denzell Evangelista do Nascimento · Ederson Melo · Eduardo Luchini do Canto · Ezequiel Alves da Silva · Felipe Utpadel · Fernando de Morais Alves · Gabriel Leopoldo Wodtke · Jonathan Felipe Dinis Kovaleski · José Paulo Lenckulh Neto · Klarck Viana Costa Santos · Lucas Heiler · Lucas Vieira Oliveira · Mateus Guilherme Rosa · Matheus Negrele Scherer · Miguel de Oliveira Roweder · Natanael Jose Tribess · Pedro Henrique Garcia Schuch · Rafael Fernando Safanelli · Rafael Rodrigues Antonio · Samara Alice Schumovski Konkol · Samuel Lampert Alchini · Tayguer Machado Rosa · Thiago Chaves Betz · Tiago Bezerra de Almeida · Willian Gabriel Paes Scolaro · Yuri Marcelo Aparecido Lopes
