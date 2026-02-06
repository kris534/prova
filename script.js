const prodotti = [
  { id: "C1", nome: "Caffè", prezzo: 1.2 },
  { id: "C2", nome: "Cappuccino", prezzo: 1.8 },
  { id: "B1", nome: "Birra piccola", prezzo: 3.5 },
  { id: "B2", nome: "Birra media", prezzo: 4.5 },
  { id: "A1", nome: "Aperitivo analcolico", prezzo: 4.0 },
  { id: "A2", nome: "Spritz", prezzo: 5.0 },
  { id: "P1", nome: "Panino", prezzo: 4.5 },
  { id: "P2", nome: "Toast", prezzo: 3.5 },
];

let righeScontrino = [];

function formatEuro(val) {
  return val.toLocaleString("it-IT", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  });
}

function renderListino() {
  const tbody = document.getElementById("prodotti-body");
  tbody.innerHTML = "";

  prodotti.forEach((p) => {
    const tr = document.createElement("tr");

    const tdNome = document.createElement("td");
    tdNome.textContent = p.nome;

    const tdPrezzo = document.createElement("td");
    tdPrezzo.className = "price";
    tdPrezzo.textContent = formatEuro(p.prezzo);

    const tdQta = document.createElement("td");
    const input = document.createElement("input");
    input.type = "number";
    input.min = "1";
    input.step = "1";
    input.value = "1";
    input.dataset.id = p.id;
    tdQta.appendChild(input);

    const tdAzione = document.createElement("td");
    const btn = document.createElement("button");
    btn.textContent = "Aggiungi";
    btn.addEventListener("click", () => {
      const qta = parseInt(input.value || "1", 10);
      aggiungiRiga(p.id, isNaN(qta) || qta <= 0 ? 1 : qta);
    });
    tdAzione.appendChild(btn);

    tr.appendChild(tdNome);
    tr.appendChild(tdPrezzo);
    tr.appendChild(tdQta);
    tr.appendChild(tdAzione);

    tbody.appendChild(tr);
  });
}

function calcolaTotale() {
  return righeScontrino.reduce(
    (sum, r) => sum + r.prezzoUnitario * r.quantita,
    0
  );
}

function renderScontrino() {
  const lista = document.getElementById("righe-scontrino");
  const placeholder = document.getElementById("scontrino-vuoto");
  const totaleSpan = document.getElementById("totale");

  lista.innerHTML = "";

  if (righeScontrino.length === 0) {
    placeholder.classList.remove("hidden");
  } else {
    placeholder.classList.add("hidden");
  }

  righeScontrino.forEach((riga, index) => {
    const li = document.createElement("li");
    li.className = "riga";

    const info = document.createElement("div");
    info.className = "riga-info";

    const nome = document.createElement("div");
    nome.className = "riga-nome";
    nome.textContent = riga.nome;

    const meta = document.createElement("div");
    meta.className = "riga-meta";
    meta.textContent = `${riga.quantita} × ${formatEuro(
      riga.prezzoUnitario
    )} = ${formatEuro(riga.quantita * riga.prezzoUnitario)}`;

    info.appendChild(nome);
    info.appendChild(meta);

    const azioni = document.createElement("div");
    azioni.className = "riga-azioni";

    const btnPiu = document.createElement("button");
    btnPiu.textContent = "+";
    btnPiu.addEventListener("click", () => {
      righeScontrino[index].quantita += 1;
      aggiornaScontrino();
    });

    const btnMeno = document.createElement("button");
    btnMeno.textContent = "−";
    btnMeno.addEventListener("click", () => {
      if (righeScontrino[index].quantita > 1) {
        righeScontrino[index].quantita -= 1;
      } else {
        righeScontrino.splice(index, 1);
      }
      aggiornaScontrino();
    });

    const btnRimuovi = document.createElement("button");
    btnRimuovi.textContent = "x";
    btnRimuovi.classList.add("danger");
    btnRimuovi.addEventListener("click", () => {
      righeScontrino.splice(index, 1);
      aggiornaScontrino();
    });

    azioni.appendChild(btnPiu);
    azioni.appendChild(btnMeno);
    azioni.appendChild(btnRimuovi);

    li.appendChild(info);
    li.appendChild(azioni);

    lista.appendChild(li);
  });

  const totale = calcolaTotale();
  totaleSpan.textContent = formatEuro(totale);
}

function aggiornaScontrino() {
  renderScontrino();
  resetResto();
}

function aggiungiRiga(idProdotto, quantita) {
  const prodotto = prodotti.find((p) => p.id === idProdotto);
  if (!prodotto) return;

  const esistente = righeScontrino.find((r) => r.id === idProdotto);
  if (esistente) {
    esistente.quantita += quantita;
  } else {
    righeScontrino.push({
      id: prodotto.id,
      nome: prodotto.nome,
      prezzoUnitario: prodotto.prezzo,
      quantita,
    });
  }
  aggiornaScontrino();
}

function resetScontrino() {
  righeScontrino = [];
  document.getElementById("importo-ricevuto").value = "";
  resetResto();
  aggiornaScontrino();
}

function resetResto() {
  const wrapper = document.getElementById("resto-wrapper");
  wrapper.classList.add("hidden");
  wrapper.classList.remove("negative");
}

function chiudiScontrino() {
  const totale = calcolaTotale();
  if (totale <= 0) {
    alert("Nessun articolo nello scontrino.");
    return;
  }

  const input = document.getElementById("importo-ricevuto");
  const val = parseFloat(input.value.replace(",", "."));

  if (isNaN(val) || val <= 0) {
    alert("Inserisci un importo ricevuto valido.");
    return;
  }

  const wrapper = document.getElementById("resto-wrapper");
  const restoSpan = document.getElementById("resto");

  const resto = val - totale;
  restoSpan.textContent = formatEuro(resto);
  wrapper.classList.remove("hidden");

  if (resto < 0) {
    wrapper.classList.add("negative");
  } else {
    wrapper.classList.remove("negative");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderListino();
  aggiornaScontrino();

  document
    .getElementById("btn-chiudi")
    .addEventListener("click", chiudiScontrino);

  document.getElementById("btn-nuovo").addEventListener("click", () => {
    if (
      righeScontrino.length > 0 &&
      !confirm("Svuotare lo scontrino corrente?")
    ) {
      return;
    }
    resetScontrino();
  });
});

