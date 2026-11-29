
(async function () {
  const estilo = document.createElement("style");

  estilo.textContent = `
    #dz-catalogo {
      padding: 35px 18px;
      color: white;
      background: #100b18;
      font-family: Arial, sans-serif;
    }

    #dz-catalogo h2 {
      color: #bd83ff;
      font-size: 27px;
      margin-bottom: 20px;
    }

    #dz-lista {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
      gap: 16px;
    }

    .dz-card {
      background: #21152f;
      border: 1px solid #42245c;
      border-radius: 13px;
      overflow: hidden;
    }

    .dz-card img, .dz-capa {
      width: 100%;
      height: 190px;
      object-fit: cover;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(145deg, #32104f, #100b18);
      color: #d8b8ff;
      font-weight: bold;
      text-align: center;
    }

    .dz-info {
      padding: 12px;
    }

    .dz-info h3 {
      margin: 0 0 8px;
      font-size: 16px;
    }

    .dz-info p {
      font-size: 12px;
      color: #c8b9d5;
    }

    .dz-btn {
      background: #8428c9;
      color: white;
      border: 0;
      padding: 10px;
      border-radius: 7px;
      cursor: pointer;
      width: 100%;
      margin-top: 8px;
    }

    #dz-detalhes {
      display: none;
      margin-top: 25px;
      padding: 18px;
      background: #21152f;
      border-radius: 13px;
    }

    #dz-detalhes select {
      background: #100b18;
      color: white;
      padding: 10px;
      margin: 7px 0;
      width: 100%;
      border: 1px solid #8428c9;
      border-radius: 7px;
    }

    #dz-player {
      width: 100%;
      margin-top: 15px;
      background: black;
      border-radius: 10px;
    }

    #dz-mensagem {
      color: #d6b5ff;
      font-size: 14px;
    }
  `;

  document.head.appendChild(estilo);

  const area = document.createElement("section");
  area.id = "dz-catalogo";

  area.innerHTML = `
    <h2>Catálogo de Animes</h2>
    <div id="dz-lista">Carregando animes...</div>
    <div id="dz-detalhes">
      <h2 id="dz-titulo"></h2>
      <p id="dz-descricao"></p>
      <label>Temporada</label>
      <select id="dz-temporada"></select>
      <label>Episódio</label>
      <select id="dz-episodio"></select>
      <button class="dz-btn" id="dz-assistir">Assistir episódio</button>
      <p id="dz-mensagem"></p>
      <video id="dz-player" controls playsinline></video>
    </div>
  `;

  document.body.appendChild(area);

  const lista = document.getElementById("dz-lista");
  const detalhes = document.getElementById("dz-detalhes");
  const temporadaSelect = document.getElementById("dz-temporada");
  const episodioSelect = document.getElementById("dz-episodio");
  const player = document.getElementById("dz-player");
  const mensagem = document.getElementById("dz-mensagem");

  let animes = [];
  let animeAtual = null;

  function abrirAnime(anime) {
    animeAtual = anime;

    document.getElementById("dz-titulo").textContent = anime.titulo;
    document.getElementById("dz-descricao").textContent =
      anime.descricao || "";

    temporadaSelect.innerHTML = "";

    (anime.temporadas || []).forEach((temporada, indice) => {
      const option = document.createElement("option");
      option.value = indice;
      option.textContent = "Temporada " + temporada.numero;
      temporadaSelect.appendChild(option);
    });

    detalhes.style.display = "block";
    atualizarEpisodios();

    detalhes.scrollIntoView({ behavior: "smooth" });
  }

  function atualizarEpisodios() {
    const temporada = animeAtual.temporadas[
      Number(temporadaSelect.value)
    ];

    episodioSelect.innerHTML = "";

    (temporada?.episodios || []).forEach((episodio, indice) => {
      const option = document.createElement("option");
      option.value = indice;
      option.textContent =
        "Episódio " + episodio.numero + " — " + episodio.titulo;
      episodioSelect.appendChild(option);
    });

    player.pause();
    player.removeAttribute("src");
    player.load();
    mensagem.textContent = "";
  }

  temporadaSelect.addEventListener("change", atualizarEpisodios);

  document.getElementById("dz-assistir").addEventListener("click", () => {
    const temporada = animeAtual.temporadas[
      Number(temporadaSelect.value)
    ];

    const episodio = temporada.episodios[
      Number(episodioSelect.value)
    ];

    if (
      animeAtual.autorizacao !== true ||
      episodio.disponivel !== true ||
      !episodio.videoUrl
    ) {
      mensagem.textContent =
        "Este episódio ainda não está disponível para assistir.";
      player.pause();
      player.removeAttribute("src");
      player.load();
      return;
    }

    player.src = episodio.videoUrl;

    if (episodio.legendaUrl) {
      player.innerHTML = `
        <track
          kind="subtitles"
          src="${episodio.legendaUrl}"
          srclang="pt"
          label="Português"
          default
        >
      `;
    } else {
      player.innerHTML = "";
    }

    player.load();
    player.play().catch(() => {
      mensagem.textContent =
        "Toque no botão de reprodução para assistir.";
    });

    mensagem.textContent = "Episódio carregado.";
  });

  try {
    const resposta = await fetch("./catalogo.json");

    if (!resposta.ok) {
      throw new Error("Não foi possível carregar o catálogo.");
    }

    const dados = await resposta.json();
    animes = dados.catalogo || [];

    lista.innerHTML = "";

    if (!animes.length) {
      lista.textContent = "Nenhum anime cadastrado.";
      return;
    }

    animes.forEach((anime) => {
      const card = document.createElement("article");
      card.className = "dz-card";

      const capa = anime.capa
        ? document.createElement("img")
        : document.createElement("div");

      if (anime.capa) {
        capa.src = anime.capa;
        capa.alt = anime.titulo;
      } else {
        capa.className = "dz-capa";
        capa.textContent = "DZ ANIME";
      }

      const info = document.createElement("div");
      info.className = "dz-info";

      const titulo = document.createElement("h3");
      titulo.textContent = anime.titulo;

      const descricao = document.createElement("p");
      descricao.textContent = anime.descricao || "";

      const botao = document.createElement("button");
      botao.className = "dz-btn";
      botao.textContent = "Ver anime";
      botao.addEventListener("click", () => abrirAnime(anime));

      info.append(titulo, descricao, botao);
      card.append(capa, info);
      lista.appendChild(card);
    });
  } catch (erro) {
    lista.textContent =
      "Erro ao carregar o catálogo. Verifique o arquivo catalogo.json.";
    console.error(erro);
  }
})();
