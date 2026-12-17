// Aviso de recesso de fim de ano: bloco no topo da página inicial + formulário de cupom
// Tudo some sozinho depois de RECESSO.fim; para desligar antes, troque ativo para false.
const RECESSO = {
  ativo: true,
  // a partir de quando o aviso aparece no site (pedidos desde 21/12 só saem em 07/01)
  inicioAviso: '2026-12-21T00:00:00-03:00',
  // último instante do recesso (o aviso some depois disso)
  fim: '2027-01-06T23:59:59-03:00',
  periodo: '22/12 a 06/01',
  retomada: '07/01',
  // nome do cupom criado pelo lojista; vazio = botão e formulário escondidos
  cupom: 'FERIAS',
  cupomDescricao: '15% de desconto',
  cupomRegras: 'Válido de 21/12/2026 a 31/01/2027, 1 uso por CPF.',
  // URL do Apps Script (/exec) que grava os contatos na planilha; vazio = não envia
  planilhaUrl: '',
  paginaFormulario: '/pages/recesso'
}

const agora = Date.now()
// ?recesso=preview na URL mostra o aviso fora do período (para conferir antes)
const preview = /[?&]recesso=preview/.test(window.location.search)
const noPeriodo = preview || (RECESSO.ativo &&
  agora >= new Date(RECESSO.inicioAviso).getTime() &&
  agora <= new Date(RECESSO.fim).getTime())

const css = `
.recesso-home,.recesso-home *,.recesso-form *,.recesso-cupom{box-sizing:border-box}
.recesso-home{background:linear-gradient(135deg,#2c1050 0%,#4a2280 100%);color:#fff;text-align:center;
  font-family:Ubuntu,sans-serif;padding:3rem 1.2rem;border-bottom:6px solid #62b0b3}
.recesso-home__inner{max-width:760px;margin:0 auto}
.recesso-home__emoji{font-size:3rem;line-height:1;margin-bottom:.8rem}
.recesso-home h2{color:#fff;font-size:2rem;font-weight:700;margin:0 0 1rem;line-height:1.2}
.recesso-home__datas{display:inline-block;background:#62b0b3;color:#fff;font-weight:700;font-size:1.3rem;
  border-radius:30px;padding:.4rem 1.4rem;margin-bottom:1.2rem}
.recesso-home p{color:#efe7fa;font-size:1.1rem;margin:0 0 .9rem;line-height:1.5}
.recesso-home strong{color:#fff}
.recesso-home .recesso-btn{background:#fff;color:#2c1050!important;font-size:1.1rem;padding:.9rem 2rem;margin-top:.6rem}
.recesso-home .recesso-btn:hover{background:#62b0b3;color:#fff!important}
.recesso-btn{display:inline-block;background:#62b0b3;color:#fff!important;font-weight:700;border:0;
  border-radius:30px;padding:.75rem 1.6rem;font-size:1rem;cursor:pointer;text-decoration:none!important;margin-top:.4rem}
.recesso-btn:hover{background:#2c1050}
.recesso-link{display:block;margin-top:.8rem;color:#777;font-size:.85rem;text-decoration:underline}
@media(max-width:576px){.recesso-home{padding:2rem 1rem}.recesso-home h2{font-size:1.5rem}
  .recesso-home__datas{font-size:1.1rem}.recesso-home p{font-size:1rem}}
.recesso-form{max-width:460px;margin:1.5rem auto;text-align:left;font-family:Ubuntu,sans-serif}
.recesso-form label{font-weight:700;color:#2c1050;margin-bottom:.2rem;display:block}
.recesso-form input{width:100%;border:2px solid #62b0b3;border-radius:8px;padding:.6rem .8rem;margin-bottom:1rem;font-size:1rem}
.recesso-form .recesso-check{display:flex;gap:.5rem;align-items:flex-start;font-weight:400;color:#444;font-size:.9rem}
.recesso-form .recesso-check input{width:auto;margin:.2rem 0 0}
.recesso-form .recesso-btn{width:100%}
.recesso-cupom{text-align:center;border:2px dashed #62b0b3;border-radius:12px;padding:1.5rem 1rem;margin:1.5rem auto;max-width:460px}
.recesso-cupom__code{display:inline-block;font-size:2rem;font-weight:700;letter-spacing:.12em;color:#2c1050;
  background:#f1eaf8;border-radius:8px;padding:.3rem 1rem;margin:.6rem 0}
.recesso-erro{color:#c0392b;font-size:.9rem;margin:-.5rem 0 1rem}
`

const injetarCss = () => {
  const style = document.createElement('style')
  style.textContent = css
  document.head.appendChild(style)
}

// bloco de aviso no topo da página inicial, antes dos banners
const avisoHome = () => {
  const home = document.querySelector('#content.page--home')
  if (!home) return
  const bloco = document.createElement('section')
  bloco.className = 'recesso-home'
  const chamadaCupom = RECESSO.cupom
    ? `<p>Para agradecer a sua paciência, preparamos um <strong>cupom de desconto</strong> para você.</p>
      <a class="recesso-btn" href="${RECESSO.paginaFormulario}">Quero meu cupom</a>`
    : ''
  bloco.innerHTML = `<div class="recesso-home__inner">
      <div class="recesso-home__emoji">💜</div>
      <h2>Estamos em recesso de fim de ano</h2>
      <div class="recesso-home__datas">${RECESSO.periodo}</div>
      <p>Nossa equipe está aproveitando as festas, mas a loja <strong>continua aberta</strong> para você comprar normalmente.</p>
      <p>Os pedidos feitos neste período serão <strong>enviados a partir de ${RECESSO.retomada}</strong>, com a mesma discrição de sempre.</p>
      ${chamadaCupom}
    </div>`
  home.insertBefore(bloco, home.firstChild)
}

const mostrarCupom = (container, nome) => {
  container.innerHTML = `<div class="recesso-cupom">
      <p style="margin:0">${nome ? `Prontinho, ${nome}! ` : ''}Seu cupom de <strong>${RECESSO.cupomDescricao}</strong>:</p>
      <div class="recesso-cupom__code">${RECESSO.cupom}</div>
      <p style="margin:.4rem 0 1rem;color:#666;font-size:.9rem">Use no carrinho, no campo "cupom de desconto".<br>${RECESSO.cupomRegras}</p>
      <button type="button" class="recesso-btn" data-copiar>Copiar cupom</button>
      <a class="recesso-link" href="/">Ir para a loja</a>
    </div>`
  const btn = container.querySelector('[data-copiar]')
  btn.addEventListener('click', () => {
    const ok = () => { btn.textContent = 'Copiado!' }
    if (navigator.clipboard) navigator.clipboard.writeText(RECESSO.cupom).then(ok, ok)
  })
}

const formulario = () => {
  const container = document.getElementById('recesso-cupom')
  if (!container || !RECESSO.cupom) return
  if (window.localStorage.getItem('recesso-cupom-ok')) {
    mostrarCupom(container, window.localStorage.getItem('recesso-cupom-nome'))
    return
  }
  container.innerHTML = `<form class="recesso-form" novalidate>
      <label for="recesso-nome">Nome</label>
      <input id="recesso-nome" name="nome" autocomplete="given-name" required>
      <label for="recesso-email">E-mail</label>
      <input id="recesso-email" name="email" type="email" autocomplete="email" required>
      <label for="recesso-whats">WhatsApp (opcional)</label>
      <input id="recesso-whats" name="whatsapp" type="tel" autocomplete="tel">
      <label class="recesso-check"><input type="checkbox" name="aceite" required>
        Aceito receber ofertas da Loja LOV por e-mail e WhatsApp.</label>
      <div class="recesso-erro" hidden></div>
      <button type="submit" class="recesso-btn">Gerar meu cupom</button>
    </form>`
  const form = container.querySelector('form')
  const erro = form.querySelector('.recesso-erro')
  form.addEventListener('submit', e => {
    e.preventDefault()
    const dados = Object.fromEntries(new FormData(form))
    let msg = ''
    if (!dados.nome || !dados.nome.trim()) msg = 'Informe seu nome.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email || '')) msg = 'Informe um e-mail válido.'
    else if (!dados.aceite) msg = 'Marque o aceite para receber o cupom.'
    if (msg) {
      erro.textContent = msg
      erro.hidden = false
      return
    }
    const nome = dados.nome.trim().split(' ')[0]
    if (window.dataLayer) {
      window.dataLayer.push({ event: 'generate_lead', lead_source: 'recesso-fim-de-ano' })
    }
    if (RECESSO.planilhaUrl) {
      const corpo = new URLSearchParams({
        nome: dados.nome.trim(),
        email: dados.email.trim(),
        whatsapp: (dados.whatsapp || '').trim()
      })
      // no-cors: o Apps Script não devolve CORS; o cupom aparece mesmo se a planilha falhar
      window.fetch(RECESSO.planilhaUrl, { method: 'POST', mode: 'no-cors', body: corpo }).catch(() => {})
    }
    window.localStorage.setItem('recesso-cupom-ok', '1')
    window.localStorage.setItem('recesso-cupom-nome', nome)
    mostrarCupom(container, nome)
  })
}

const iniciar = () => {
  injetarCss()
  // a página do formulário funciona mesmo fora do período de aviso
  formulario()
  if (noPeriodo) {
    avisoHome()
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciar)
} else {
  iniciar()
}
