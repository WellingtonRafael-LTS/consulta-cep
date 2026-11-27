const cepInput = document.getElementById('cep-input');
const searchBtn = document.getElementById('search-btn');
const errorMessage = document.getElementById('error-message');
const resultsList = document.getElementById('results-list');

let historico = [];

const salvos = localStorage.getItem('historico_cep');
if (salvos) {
  historico = JSON.parse(salvos);
  mostrarLista();
}

searchBtn.addEventListener('click', buscarCep);

async function buscarCep() {
  const cep = cepInput.value.replace(/\D/g, '');
  errorMessage.textContent = '';

  if (cep.length !== 8) {
    errorMessage.textContent = 'CEP inválido! Digite 8 números.';
    return;
  }

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const dados = await resposta.json();

    if (dados.erro) {
      errorMessage.textContent = 'CEP inexistente!';
      return;
    }

    historico = historico.filter(item => item.cep.replace(/\D/g, '') !== cep);

    historico.unshift({
      cep: dados.cep,
      logradouro: dados.logradouro,
      bairro: dados.bairro,
      cidade: dados.localidade,
      uf: dados.uf
    });

    if (historico.length > 5) {
      historico.pop();
    }

    localStorage.setItem('historico_cep', JSON.stringify(historico));
    mostrarLista();
    cepInput.value = '';

  } catch (error) {
    errorMessage.textContent = 'Erro ao buscar o CEP. Verifique sua conexão.';
  }
}

function mostrarLista() {
  resultsList.innerHTML = '';

  historico.forEach(item => {
    const div = document.createElement('div');
    div.className = 'item-cep';
    div.innerHTML = `
      <p><b>CEP:</b> ${item.cep}</p>
      <p><b>Logradouro:</b> ${item.logradouro || 'N/A'}</p>
      <p><b>Bairro:</b> ${item.bairro || 'N/A'}</p>
      <p><b>Cidade:</b> ${item.cidade}</p>
      <p><b>Estado:</b> ${item.uf}</p>
    `;
    resultsList.appendChild(div);
  });
}
