// === Dados dos produtos (LOCAIS) ==
const produtos = [
    { nome: "Notebook Gamer", preco: "R$ 4.999", imagem: "img/produtos/notebook-gamer.jpg", alt: "Notebook Gamer" },
    { nome: "PC Gamer Completo", preco: "R$ 7.299", imagem: "img/produtos/pc-gamer-completo.jpg", alt: "PC Gamer" },
    { nome: "Monitor 144Hz", preco: "R$ 1.299", imagem: "img/produtos/monitor-144hz.jpg", alt: "Monitor 144Hz" },
    { nome: "Teclado Mecânico RGB", preco: "R$ 399", imagem: "img/produtos/teclado-mecanico.jpg", alt: "Teclado Mecânico" },
    { nome: "Mouse Gamer", preco: "R$ 199", imagem: "img/produtos/mouse-gamer.jpg", alt: "Mouse Gamer" },
    { nome: "Headset 7.1", preco: "R$ 349", imagem: "img/produtos/headset-71.jpg", alt: "Headset 7.1" },
    { nome: "Webcam Full HD", preco: "R$ 279", imagem: "img/produtos/webcam-fullhd.jpg", alt: "Webcam Full HD" },
    { nome: "Cadeira Gamer", preco: "R$ 1.199", imagem: "img/produtos/cadeira-gamer.jpg", alt: "Cadeira Gamer" }
];

function renderizarProdutos(produtosArray) {
    const container = document.getElementById('carouselProdutosInner');
    if (!container) return;
    container.innerHTML = '';
    const produtosPorSlide = 4;
    const totalSlides = Math.ceil(produtosArray.length / produtosPorSlide);
    
    for (let i = 0; i < totalSlides; i++) {
        const slideDiv = document.createElement('div');
        slideDiv.className = `carousel-item ${i === 0 ? 'active' : ''}`;
        const rowDiv = document.createElement('div');
        rowDiv.className = 'row';
        
        const inicio = i * produtosPorSlide;
        const fatia = produtosArray.slice(inicio, inicio + produtosPorSlide);
        
        fatia.forEach(prod => {
            const col = document.createElement('div');
            col.className = 'col-md-3 col-sm-6';
            col.innerHTML = `
                <div class="card mb-4">
                    <img src="${prod.imagem}" class="card-img-top" alt="${prod.alt}" style="height: 200px; object-fit: cover;">
                    <div class="card-body">
                        <h5 class="card-title">${prod.nome}</h5>
                        <p class="card-text">${prod.preco}</p>
                        <button class="btn btn-primary comprar w-100">Comprar</button>
                    </div>
                </div>
            `;
            rowDiv.appendChild(col);
        });
        slideDiv.appendChild(rowDiv);
        container.appendChild(slideDiv);
    }
    
    const carrosselElement = document.getElementById('carrosselProdutos');
    if (carrosselElement && typeof bootstrap !== 'undefined') {
        let existingCarousel = bootstrap.Carousel.getInstance(carrosselElement);
        if (existingCarousel) existingCarousel.dispose();
        new bootstrap.Carousel(carrosselElement, { interval: false });
    }
}

// =ON - locais | OFF - CMS
async function carregarProdutosDoCMS() {
    try {
        const resposta = await fetch('https://seudominio.com/wp-json/wp/v2/produtos?_embed');
        if (!resposta.ok) throw new Error('Erro ao buscar produtos');
        const dados = await resposta.json();
        const produtosCMS = dados.map(item => ({
            nome: item.title.rendered,
            preco: item.acf?.preco || "R$ 0,00",
            imagem: item._embedded?.['wp:featuredmedia']?.[0]?.source_url || "img/placeholder.jpg",
            alt: item.title.rendered
        }));
        renderizarProdutos(produtosCMS);
    } catch (erro) {
        console.warn('Erro no CMS, usando dados locais:', erro);
        renderizarProdutos(produtos);
    }
}

renderizarProdutos(produtos);

const darkToggle = document.getElementById('darkModeToggle');
if (darkToggle) {
    darkToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const icon = darkToggle.querySelector('i');
        if (document.body.classList.contains('dark-mode')) {
            icon.classList.remove('bi-moon-stars');
            icon.classList.add('bi-sun');
        } else {
            icon.classList.remove('bi-sun');
            icon.classList.add('bi-moon-stars');
        }
    });
}

// === FEEDBACK Botao comprar (TOAST) ==
function mostrarToast(mensagem) {
    // Verifica se o elemento toast existe
    let toastEl = document.getElementById('feedbackToast');
    if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.id = 'feedbackToast';
        toastEl.className = 'toast align-items-center text-white bg-success border-0 position-fixed bottom-0 end-0 m-3';
        toastEl.setAttribute('role', 'alert');
        toastEl.setAttribute('aria-live', 'assertive');
        toastEl.setAttribute('aria-atomic', 'true');
        toastEl.style.zIndex = '11';
        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">✅ ${mensagem}</div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        document.body.appendChild(toastEl);
    } else {
        toastEl.querySelector('.toast-body').innerHTML = `✅ ${mensagem}`;
    }
    
    const bsToast = new bootstrap.Toast(toastEl, { delay: 2000, autohide: true });
    bsToast.show();
}


document.addEventListener('click', (e) => {
    if (e.target.classList.contains('comprar')) {
        mostrarToast('Produto adicionado ao carrinho!');
        
        const btn = e.target;
        const textoOriginal = btn.innerText;
        btn.innerText = '✓ Adicionado!';
        btn.disabled = true;
        setTimeout(() => {
            btn.innerText = textoOriginal;
            btn.disabled = false;
        }, 1500);
    }
});

// === Fecha menu MOBILE ==
const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
const navbarCollapse = document.querySelector('.navbar-collapse');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (navbarCollapse && navbarCollapse.classList.contains('show')) {
            new bootstrap.Collapse(navbarCollapse).toggle();
        }
    });
});