//Busca no ViaCEP
document.getElementById("cep").addEventListener("blur", async () => {
  const cep = document.getElementById("cep").value.replace(/\D/g, "");
  if (cep.length !== 8) return;

  const url = `https://viacep.com.br/ws/${cep}/json/`;
  const dados = await fetch(url).then((r) => r.json());

  if (dados.erro) {
    alert("CEP não encontrado");
    return;
  }

  document.getElementById("logradouro").value = dados.logradouro;
  document.getElementById("bairro").value = dados.bairro;
  document.getElementById("cidade").value = dados.localidade;
  document.getElementById("estado").value = dados.uf;
});

//Salva no lS
document.getElementById("cliente").addEventListener("submit", async (e) => {
  e.preventDefault();

  const cliente = {
    nome: nome.value,
    email: email.value,
    telefone: telefone.value,
    cep: cep.value,
    logradouro: logradouro.value,
    bairro: bairro.value,
    cidade: cidade.value,
    estado: estado.value,
  };

  localStorage.setItem("cliente", JSON.stringify(cliente));


  buscarClima(cliente.cidade);
});

//Busca clima pela cidade
async function buscarClima(cidade) {

  const geo = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${cidade}&count=1`
  ).then((r) => r.json());

  if (!geo.results) {
    alert("Não foi possível encontrar a cidade.");
    return;
  }

  const { latitude, longitude, timezone } = geo.results[0];

  const clima = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=${timezone}`
  ).then((r) => r.json());

  const temp = clima.current_weather.temperature;

  //Atualiza DOM
  const temperate = document.getElementById("temperatura");
  const cidadenome = document.getElementById("cidadezin");
  temperate.textContent = temp + "°C";
  cidadenome.textContent = cidade;

  temperate.className = "";
  if (temp < 15) temperate.classList.add("temp-frio");
  else if (temp <= 30) temperate.classList.add("temp-ameno");
  else temperate.classList.add("temp-quente");

  document.getElementById("hora").textContent = new Date().toLocaleString(
    "pt-BR",
    { timeZone: timezone }
  );

  document.getElementById("clima").classList.remove("hidden");
}

window.onload = () => {
  const salvo = localStorage.getItem("cliente");
  if (salvo) {
    const cliente = JSON.parse(salvo);

    nome.value = cliente.nome;
    email.value = cliente.email;
    telefone.value = cliente.telefone;
    cep.value = cliente.cep;
    logradouro.value = cliente.logradouro;
    bairro.value = cliente.bairro;
    cidade.value = cliente.cidade;
    estado.value = cliente.estado;

    buscarClima(cliente.cidade);
  }
}