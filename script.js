// Encontra um elemento pelo seu id.
function buscar(id) {
  return document.getElementById(id);
}

// Formata números usando vírgula decimal.
function formatarNumero(numero, casas) {
  return numero.toLocaleString('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas
  });
}

function formatarCientifico(numero, expoente) {
  var algarismos = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  var expoenteTexto = String(expoente);
  var expoenteFormatado = '';
  var i;

  for (i = 0; i < expoenteTexto.length; i++) {
    if (expoenteTexto[i] === '-') {
      expoenteFormatado += '⁻';
    } else {
      expoenteFormatado += algarismos[Number(expoenteTexto[i])];
    }
  }

  return formatarNumero(numero / Math.pow(10, expoente), 3) + ' × 10' + expoenteFormatado;
}

// Faz o cálculo escolhido em cada formulário.
function calcular(tipo, valores) {
  if (tipo === 'force') return valores.pressure * valores.area;
  if (tipo === 'stress') return valores.force / valores.area;
  if (tipo === 'strain') return valores.delta / valores.length;
  if (tipo === 'age-load') return (valores.age1 + valores.age2 + valores.age3 + valores.age4) * 100;
  if (tipo === 'min-area') return valores.force / valores.stress;
  if (tipo === 'inertia') return Math.PI / 4 * (Math.pow(valores.outer, 4) - Math.pow(valores.inner, 4));
  if (tipo === 'euler') return Math.pow(Math.PI, 2) * valores.elasticity * valores.inertia / Math.pow(valores.length, 2);
  if (tipo === 'curvature') return -valores.force * valores.deflection / (valores.elasticity * valores.inertia);
  if (tipo === 'deflection') {
    return valores.c1 * Math.cos(valores.lambda * valores.position) +
      valores.c2 * Math.sin(valores.lambda * valores.position);
  }
  if (tipo === 'mode-load') {
    return Math.pow(valores.mode, 2) * Math.pow(Math.PI, 2) *
      valores.elasticity * valores.inertia / Math.pow(valores.length, 2);
  }
}

// Lê os campos de um formulário, calcula e mostra o resultado.
function calcularFormulario(formulario) {
  var campos = formulario.querySelectorAll('[data-key]');
  var valores = {};
  var todosPreenchidos = true;
  var todosNumericos = true;
  var resultado = formulario.querySelector('.calculator-result');
  var seletorResultado = formulario.querySelector('[data-output-unit]');
  var tipo = formulario.dataset.calc;
  var valor;
  var i;

  for (i = 0; i < campos.length; i++) {
    var campo = campos[i];
    var seletorUnidade = campo.parentElement.querySelector('select');
    var fatorUnidade = 1;

    if (campo.value.trim() === '') {
      todosPreenchidos = false;
    }
    if (seletorUnidade) {
      fatorUnidade = Number(seletorUnidade.value);
    }

    valores[campo.dataset.key] = Number(campo.value) * fatorUnidade;
    if (!Number.isFinite(valores[campo.dataset.key])) {
      todosNumericos = false;
    }
  }

  valor = calcular(tipo, valores);
  var valido = todosPreenchidos && todosNumericos && Number.isFinite(valor);

  if (tipo === 'inertia' && !(valores.outer > valores.inner && valores.inner >= 0)) {
    valido = false;
  }
  if ((tipo === 'euler' || tipo === 'mode-load') &&
      !(valores.elasticity > 0 && valores.inertia > 0 && valores.length > 0)) {
    valido = false;
  }
  if (tipo === 'curvature' && !(valores.elasticity !== 0 && valores.inertia !== 0)) {
    valido = false;
  }
  if (tipo === 'mode-load' && valores.mode < 0) {
    valido = false;
  }

  resultado.classList.toggle('calculator-error', !valido);
  if (!valido) {
    resultado.textContent = 'Confira os valores informados.';
    return;
  }

  var unidade = seletorResultado.options[seletorResultado.selectedIndex].textContent;
  var valorConvertido = valor / Number(seletorResultado.value);
  resultado.textContent = valorConvertido.toLocaleString('pt-BR', {
    maximumSignificantDigits: 7
  }) + ' ' + unidade;
}

// Ativa o botão de cálculo em cada formulário.
var formularios = document.querySelectorAll('form[data-calc]');
for (var f = 0; f < formularios.length; f++) {
  (function (formulario) {
    formulario.addEventListener('submit', function (evento) {
      evento.preventDefault();
      calcularFormulario(formulario);
    });

    formulario.querySelector('button').addEventListener('click', function () {
      calcularFormulario(formulario);
    });
  })(formularios[f]);
}

// Dados usados nos cálculos da estrutura do Grupo 1.
var elasticidade = 250 * Math.pow(10, 9);
var raioExterno = 0.025;
var raioInterno = 0.021;
var comprimento = 0.65;
var limiteProporcionalidade = 228.17 * Math.pow(10, 6);
var limiteEscoamento = 255.01 * Math.pow(10, 6);
var inercia = Math.PI / 4 * (Math.pow(raioExterno, 4) - Math.pow(raioInterno, 4));
var area = Math.PI * (Math.pow(raioExterno, 2) - Math.pow(raioInterno, 2));

function calcularCargaCritica(modulo, modo) {
  return Math.pow(modo, 2) * Math.pow(Math.PI, 2) * modulo * inercia / Math.pow(comprimento, 2);
}

var cargaCritica = calcularCargaCritica(elasticidade, 1);
buscar('m-I').textContent = 'I = ' + formatarCientifico(inercia, -7) + ' m⁴';
buscar('m-P').textContent = 'Pcr = ' + formatarCientifico(cargaCritica, 5) + ' N';
buscar('m-rng').textContent = 'Para E = 230 GPa, Pcr = ' +
  formatarNumero(calcularCargaCritica(230 * Math.pow(10, 9), 1) / 1000, 1) +
  ' kN; para E = 270 GPa, Pcr = ' +
  formatarNumero(calcularCargaCritica(270 * Math.pow(10, 9), 1) / 1000, 1) +
  ' kN. Valor central: ' + formatarNumero(cargaCritica / 1000, 1) + ' kN.';
buscar('r-P').textContent = formatarNumero(cargaCritica / 1000, 1) + ' kN';

var linhasTabela = [
  [0, '0 N', 'Sem carga e sem deflexão lateral'],
  [1, formatarNumero(cargaCritica / 1000, 1) + ' kN', 'Carga crítica (1º modo)'],
  [2, formatarNumero(4 * cargaCritica / 1000, 1) + ' kN', '4 × Pcr (2º modo)'],
  [3, formatarNumero(9 * cargaCritica / 1000, 1) + ' kN', '9 × Pcr (3º modo)']
];
var conteudoTabela = '';
for (var t = 0; t < linhasTabela.length; t++) {
  conteudoTabela += '<tr><td>' + linhasTabela[t][0] + '</td><td>' +
    linhasTabela[t][1] + '</td><td>' + linhasTabela[t][2] + '</td></tr>';
}
buscar('tb').innerHTML = conteudoTabela;

// Texto da análise dos resultados.
var tensaoCritica = cargaCritica / area;
var raioGiro = Math.sqrt(inercia / area);
var esbeltez = comprimento / raioGiro;
var esbeltezMinima = Math.PI * Math.sqrt(elasticidade / limiteProporcionalidade);
var cargaEscoamento = limiteEscoamento * area;

buscar('r-s').textContent = 'σcr = Pcr / A ≈ ' + formatarNumero(tensaoCritica / 1000000, 0) +
  ' MPa, contra limite de proporcionalidade de 228,17 MPa.';
buscar('r-l').textContent = 'L/rg ≈ ' + formatarNumero(esbeltez, 1) +
  ', com rg = √(I/A). Para que a tensão de Euler fique dentro do limite de proporcionalidade, ' +
  'a esbeltez deve ser de pelo menos ' + formatarNumero(esbeltezMinima, 0) + '.';
buscar('r-n').textContent = 'Como a tensão associada a Pcr supera o limite de proporcionalidade, o resultado de Euler está fora do regime elástico linear. Em compressão uniforme, a resistência ao escoamento de 255,01 MPa corresponde a uma carga estimada de ' +
  formatarNumero(cargaEscoamento / 1000, 1) +
  ' kN. A carga real de instabilidade pode depender de efeitos inelásticos e imperfeições da coluna.';

// Desenha as curvas dos modos de flambagem no gráfico.
function desenharGrafico(progresso) {
  var canvas = buscar('cv');
  var largura = canvas.clientWidth;
  var altura = canvas.clientHeight;
  if (largura === 0) return;

  var escala = window.devicePixelRatio || 1;
  canvas.width = largura * escala;
  canvas.height = altura * escala;
  var contexto = canvas.getContext('2d');
  contexto.scale(escala, escala);

  var esquerda = 44;
  var direita = 14;
  var cima = 14;
  var baixo = 34;

  function posicaoX(valor) {
    return esquerda + valor * (largura - esquerda - direita);
  }
  function posicaoY(valor) {
    return cima + (1.2 - valor) / 2.4 * (altura - cima - baixo);
  }

  contexto.font = '12px "Exo 2", system-ui';
  contexto.fillStyle = '#58666F';
  contexto.strokeStyle = '#D5D9DC';
  contexto.lineWidth = 1;

  var valoresY = [-1, -0.5, 0, 0.5, 1];
  for (var y = 0; y < valoresY.length; y++) {
    contexto.beginPath();
    contexto.moveTo(esquerda, posicaoY(valoresY[y]));
    contexto.lineTo(largura - direita, posicaoY(valoresY[y]));
    contexto.stroke();
    contexto.textAlign = 'right';
    contexto.fillText(formatarNumero(valoresY[y], 1), esquerda - 6, posicaoY(valoresY[y]) + 4);
  }

  var valoresX = [0, 0.25, 0.5, 0.75, 1];
  for (var x = 0; x < valoresX.length; x++) {
    contexto.textAlign = 'center';
    contexto.fillText(formatarNumero(valoresX[x], 2), posicaoX(valoresX[x]), altura - 18);
  }
  contexto.fillText('Posição x / L', largura / 2, altura - 4);
  contexto.save();
  contexto.translate(11, altura / 2);
  contexto.rotate(-Math.PI / 2);
  contexto.fillText('Deflexão normalizada y', 0, 0);
  contexto.restore();

  var modos = [3, 2, 1];
  var cores = ['#0077C8', '#003A70', '#DA291C'];
  for (var m = 0; m < modos.length; m++) {
    contexto.strokeStyle = cores[m];
    contexto.lineWidth = 2.5;
    contexto.beginPath();
    contexto.moveTo(posicaoX(0), posicaoY(0));

    var passos = Math.max(1, Math.ceil(200 * progresso));
    for (var p = 1; p <= passos; p++) {
      var posicao = progresso * p / passos;
      contexto.lineTo(posicaoX(posicao), posicaoY(Math.sin(modos[m] * Math.PI * posicao)));
    }
    contexto.stroke();
  }
}

// Perguntas da seção de fixação.
var perguntas = [
  {
    pergunta: 'O que acontece com a carga crítica quando o comprimento de uma coluna aumenta?',
    opcoes: ['A carga crítica aumenta.', 'A carga crítica diminui.', 'A carga crítica permanece constante.', 'A carga crítica não depende do comprimento.'],
    resposta: 1,
    explicacao: 'Como P = π²EI/L², a carga crítica é inversamente proporcional ao quadrado do comprimento: colunas mais longas flambam com cargas menores.'
  },
  {
    pergunta: 'Quais são as condições de contorno usadas na EDO da coluna com apoios articulados?',
    opcoes: ['y(0) = 0 e y(L) = 0', 'y(0) = L e y(L) = 0', 'y″(0) = 0 e y′(L) = 0', 'y(0) = P e y(L) = P'],
    resposta: 0,
    explicacao: 'Os apoios articulados impedem o deslocamento transversal nas duas extremidades, mas permitem a rotação.'
  },
  {
    pergunta: 'Qual valor de k na solução λ = kπ/L fornece a carga crítica?',
    opcoes: ['k = 0', 'k = 1', 'k = 2', 'k = 3'],
    resposta: 1,
    explicacao: 'O primeiro modo de flambagem é k = 1, com P = π²EI/L². Para P = 0, a EDO dá y″ = 0 e os dois apoios impõem y(x) = 0.'
  },
  {
    pergunta: 'Para k = 2, a carga P é quantas vezes a carga crítica?',
    opcoes: ['2 vezes', '3 vezes', '4 vezes', '9 vezes'],
    resposta: 2,
    explicacao: 'Como P = k²π²EI/L², k = 2 resulta em 4 vezes a carga crítica.'
  }
];

var perguntaAtual = 0;
var acertos = 0;
var respondeu = false;

function mostrarQuestionario() {
  var caixa = buscar('quiz');
  var barra = buscar('q-bar');
  barra.style.width = (perguntaAtual / perguntas.length * 100) + '%';
  caixa.innerHTML = '';

  if (perguntaAtual >= perguntas.length) {
    var porcentagem = Math.round(acertos / perguntas.length * 100);
    caixa.innerHTML = '<h3>Resultado final</h3><p class="quiz-result"><b>' +
      acertos + ' de ' + perguntas.length + ' acertos (' + porcentagem + '%)</b></p>';
    var refazer = document.createElement('button');
    refazer.className = 'btn';
    refazer.textContent = 'Refazer';
    refazer.onclick = function () {
      perguntaAtual = 0;
      acertos = 0;
      mostrarQuestionario();
    };
    caixa.appendChild(refazer);
    return;
  }

  respondeu = false;
  var pergunta = perguntas[perguntaAtual];
  var titulo = document.createElement('h3');
  titulo.className = 'quiz-question';
  titulo.textContent = 'Pergunta ' + (perguntaAtual + 1) + ' de ' + perguntas.length + ': ' + pergunta.pergunta;
  caixa.appendChild(titulo);

  var explicacao = document.createElement('div');
  for (var i = 0; i < pergunta.opcoes.length; i++) {
    criarBotaoOpcao(caixa, explicacao, pergunta, i);
  }
  caixa.appendChild(explicacao);
}

function criarBotaoOpcao(caixa, explicacao, pergunta, indice) {
  var botao = document.createElement('button');
  botao.className = 'opt';
  botao.textContent = 'ABCD'[indice] + '. ' + pergunta.opcoes[indice];
  botao.onclick = function () {
    if (respondeu) return;
    respondeu = true;

    var acertou = indice === pergunta.resposta;
    if (acertou) acertos++;

    var botoes = caixa.querySelectorAll('.opt');
    for (var i = 0; i < botoes.length; i++) {
      botoes[i].disabled = true;
      if (i === pergunta.resposta) botoes[i].classList.add('ok');
      else if (i === indice) botoes[i].classList.add('bad');
    }

    explicacao.className = 'expl';
    explicacao.innerHTML = '<b>' + (acertou ? 'Resposta correta.' : 'Resposta incorreta.') +
      '</b> ' + pergunta.explicacao + '<br>';

    var proximo = document.createElement('button');
    proximo.className = 'btn quiz-next';
    proximo.textContent = perguntaAtual < perguntas.length - 1 ? 'Próxima pergunta' : 'Ver resultado';
    proximo.onclick = function () {
      perguntaAtual++;
      mostrarQuestionario();
    };
    explicacao.appendChild(proximo);

    var placar = document.createElement('p');
    placar.className = 'quiz-score';
    placar.textContent = 'Acertos até agora: ' + acertos + ' de ' + (perguntaAtual + 1);
    caixa.appendChild(placar);
  };
  caixa.appendChild(botao);
}

// Atualiza a seção selecionada no menu enquanto a pessoa rola a página.
var navegacao = document.querySelector('nav');
var linksNavegacao = navegacao.querySelectorAll('a');
var secoes = [];
var indiceLeitura = document.querySelector('.reading-index');
var alturaNavegacao = 0;
var quadroRolagem = 0;

for (var n = 0; n < linksNavegacao.length; n++) {
  secoes.push(buscar(linksNavegacao[n].hash.slice(1)));
}

function atualizarNavegacao() {
  quadroRolagem = 0;
  var chegouAoFim = window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  var ativa = secoes[0];

  for (var i = 0; i < secoes.length; i++) {
    if (secoes[i].getBoundingClientRect().top <= alturaNavegacao + 2) {
      ativa = secoes[i];
    }
  }
  if (chegouAoFim) ativa = secoes[secoes.length - 1];

  for (var j = 0; j < linksNavegacao.length; j++) {
    var selecionado = linksNavegacao[j].hash === '#' + ativa.id;
    linksNavegacao[j].classList.toggle('on', selecionado);
    if (selecionado) linksNavegacao[j].setAttribute('aria-current', 'location');
    else linksNavegacao[j].removeAttribute('aria-current');
  }
}

function agendarAtualizacaoNavegacao() {
  if (quadroRolagem === 0) {
    quadroRolagem = requestAnimationFrame(atualizarNavegacao);
  }
}

function medirNavegacao() {
  var topo = parseFloat(getComputedStyle(navegacao).top) || 0;
  alturaNavegacao = Math.ceil(navegacao.getBoundingClientRect().height + topo) + 12;
  document.documentElement.style.scrollPaddingTop = alturaNavegacao + 'px';
  indiceLeitura.style.top = alturaNavegacao + 'px';

  if (window.innerWidth > 860) {
    indiceLeitura.style.maxHeight = 'calc(100dvh - ' + alturaNavegacao + 'px - 16px)';
  } else {
    indiceLeitura.style.maxHeight = 'none';
  }
  agendarAtualizacaoNavegacao();
}

medirNavegacao();
window.addEventListener('resize', medirNavegacao);
window.addEventListener('scroll', agendarAtualizacaoNavegacao);
window.addEventListener('hashchange', agendarAtualizacaoNavegacao);
new ResizeObserver(medirNavegacao).observe(navegacao);

// Anima o gráfico e respeita a preferência de movimento reduzido.
var prefereMovimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
var grafico = buscar('cv');
var quadroGrafico = 0;
var progressoGrafico = 1;

function animarGrafico() {
  cancelAnimationFrame(quadroGrafico);
  if (prefereMovimentoReduzido.matches) {
    progressoGrafico = 1;
    desenharGrafico(progressoGrafico);
    return;
  }

  var inicio = null;
  function avancar(tempo) {
    if (inicio === null) inicio = tempo;
    progressoGrafico = Math.min((tempo - inicio) / 1100, 1);
    desenharGrafico(progressoGrafico);
    if (progressoGrafico < 1) quadroGrafico = requestAnimationFrame(avancar);
  }
  quadroGrafico = requestAnimationFrame(avancar);
}

function atualizarPreferenciaDeMovimento() {
  buscar('chart-actions').hidden = prefereMovimentoReduzido.matches;
  if (prefereMovimentoReduzido.matches) {
    cancelAnimationFrame(quadroGrafico);
    progressoGrafico = 1;
    desenharGrafico(progressoGrafico);
  }
}

buscar('replay-chart').addEventListener('click', animarGrafico);
prefereMovimentoReduzido.addEventListener('change', atualizarPreferenciaDeMovimento);
atualizarPreferenciaDeMovimento();
new ResizeObserver(function () {
  desenharGrafico(progressoGrafico);
}).observe(grafico);

// Anima o gráfico quando ele aparece na tela e destaca os resultados.
var elementosParaDestacar = document.querySelectorAll('.res, #r-n');
var observador = new IntersectionObserver(function (entradas) {
  for (var i = 0; i < entradas.length; i++) {
    if (!entradas[i].isIntersecting) continue;
    if (entradas[i].target === grafico) {
      animarGrafico();
    } else {
      entradas[i].target.classList.add('result-highlight');
    }
    observador.unobserve(entradas[i].target);
  }
}, { threshold: 0.25 });

observador.observe(grafico);
for (var e = 0; e < elementosParaDestacar.length; e++) {
  observador.observe(elementosParaDestacar[e]);
}

// Mostra o trecho de código escolhido na seção Sobre o projeto.
function selecionarTrechoCodigo(evento) {
  var nome = evento.currentTarget.dataset.codeTab;
  var botoes = document.querySelectorAll('[data-code-tab]');
  var paineis = document.querySelectorAll('[data-code-panel]');
  var descricoes = document.querySelectorAll('[data-code-description]');

  for (var i = 0; i < botoes.length; i++) {
    var selecionado = botoes[i].dataset.codeTab === nome;
    botoes[i].classList.toggle('active', selecionado);
    botoes[i].setAttribute('aria-pressed', selecionado);
  }
  for (var j = 0; j < paineis.length; j++) {
    paineis[j].hidden = paineis[j].dataset.codePanel !== nome;
  }
  for (var k = 0; k < descricoes.length; k++) {
    descricoes[k].hidden = descricoes[k].dataset.codeDescription !== nome;
  }
}

var botoesDeCodigo = document.querySelectorAll('[data-code-tab]');
for (var c = 0; c < botoesDeCodigo.length; c++) {
  botoesDeCodigo[c].addEventListener('click', selecionarTrechoCodigo);
}

mostrarQuestionario();
