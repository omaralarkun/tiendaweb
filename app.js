/**
 * LA TIENDA DE IAN — VINTAGE & THRIFT SNEAKER SHOP
 * JS Logic & Frontend Architecture (GitHub Pages Ready)
 */

// Global State
let allSneakers = [];
let filteredSneakers = [];
let cart = JSON.parse(localStorage.getItem('ian_thrift_cart')) || [];

const activeFilters = {
  search: '',
  brands: new Set(),
  categories: new Set(),
  sizes: new Set(),
  maxPrice: 1000,
  sort: 'featured'
};

// WhatsApp Config (Change to Ian's real phone if needed)
const WHATSAPP_PHONE = '51951810545'; 

// DOM Elements Object Cache
let DOM = {};

document.addEventListener('DOMContentLoaded', () => {
  initDOMReferences();
  initApp();
});

/**
 * Caches all static DOM elements for efficiency
 */
function initDOMReferences() {
  DOM = {
    productsGrid: document.getElementById('products-grid'),
    emptyState: document.getElementById('empty-state'),
    resultsCount: document.getElementById('results-count'),
    sortSelect: document.getElementById('sort-select'),
    
    // Search inputs
    searchDesktop: document.getElementById('search-input-desktop'),
    searchMobile: document.getElementById('search-input-mobile'),
    mobileSearchBtn: document.getElementById('mobile-search-btn'),
    mobileSearchContainer: document.getElementById('mobile-search-container'),
    
    // Sidebar Filter elements (Desktop)
    brandContainer: document.getElementById('brand-filters-container'),
    categoryContainer: document.getElementById('category-filters-container'),
    sizeContainer: document.getElementById('size-filters-container'),
    priceRangeDesktop: document.getElementById('price-range-desktop'),
    priceSliderValueDesktop: document.getElementById('price-slider-value-desktop'),
    clearFiltersDesktop: document.getElementById('clear-filters-btn-desktop'),
    
    // Sidebar Filter elements (Mobile Drawer)
    mobileFiltersTrigger: document.getElementById('mobile-filters-trigger-btn'),
    mobileFiltersOverlay: document.getElementById('mobile-filters-overlay'),
    mobileFiltersDrawer: document.getElementById('mobile-filters-drawer'),
    mobileFiltersClose: document.getElementById('mobile-filters-close-btn'),
    brandContainerMobile: document.getElementById('brand-filters-container-mobile'),
    categoryContainerMobile: document.getElementById('category-filters-container-mobile'),
    sizeContainerMobile: document.getElementById('size-filters-container-mobile'),
    priceRangeMobile: document.getElementById('price-range-mobile'),
    priceSliderValueMobile: document.getElementById('price-slider-value-mobile'),
    clearFiltersMobile: document.getElementById('clear-filters-btn-mobile'),
    applyFiltersMobile: document.getElementById('apply-filters-btn-mobile'),
    
    // Cart elements
    cartCountBadge: document.getElementById('cart-count-badge'),
    cartTrigger: document.getElementById('cart-trigger-btn'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartOverlay: document.getElementById('cart-drawer-overlay'),
    cartClose: document.getElementById('cart-close-btn'),
    cartItemsContainer: document.getElementById('cart-items-container'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartTotal: document.getElementById('cart-total'),
    checkoutTrigger: document.getElementById('checkout-trigger-btn'),
    clearCartBtn: document.getElementById('clear-cart-btn'),
    cartSubtitle: document.getElementById('cart-drawer-subtitle'),
    
    // Detail Modal elements
    detailModal: document.getElementById('detail-modal'),
    detailCard: document.getElementById('detail-modal-card'),
    detailClose: document.getElementById('detail-modal-close-btn'),
    detailImage: document.getElementById('detail-image'),
    detailBadgeContainer: document.getElementById('detail-badge-container'),
    detailBrand: document.getElementById('detail-brand'),
    detailCategory: document.getElementById('detail-category'),
    detailTitle: document.getElementById('detail-title'),
    detailPriceOffer: document.getElementById('detail-price-offer'),
    detailPriceOriginal: document.getElementById('detail-price-original'),
    detailDiscount: document.getElementById('detail-discount'),
    detailSizeUs: document.getElementById('detail-size-us'),
    detailSizeEur: document.getElementById('detail-size-eur'),
    detailStateValue: document.getElementById('detail-state-value'),
    detailStateDesc: document.getElementById('detail-state-desc'),
    detailText: document.getElementById('detail-text'),
    detailAddToCartBtn: document.getElementById('detail-add-to-cart-btn'),
    detailBuyNowBtn: document.getElementById('detail-buy-now-btn'),
    
    // Checkout Modal elements
    checkoutModal: document.getElementById('checkout-modal'),
    checkoutCard: document.getElementById('checkout-modal-card'),
    checkoutClose: document.getElementById('checkout-close-btn'),
    checkoutForm: document.getElementById('checkout-form'),
    checkoutName: document.getElementById('checkout-name'),
    checkoutPhone: document.getElementById('checkout-phone'),
    addressContainer: document.getElementById('address-container'),
    checkoutAddress: document.getElementById('checkout-address'),
    checkoutSummaryCount: document.getElementById('checkout-summary-count'),
    checkoutSummaryTotal: document.getElementById('checkout-summary-total'),
    methodRecojoLabel: document.getElementById('method-recojo-label'),
    methodDeliveryLabel: document.getElementById('method-delivery-label'),
    
    // Help modal
    comoFuncionaBtn: document.getElementById('como-funciona-btn'),
    howModal: document.getElementById('how-modal'),
    howClose: document.getElementById('how-close-btn'),
    howUnderstand: document.getElementById('how-understand-btn'),
    
    resetFiltersBtnEmpty: document.getElementById('reset-filters-btn-empty')
  };
}

/**
 * Initializes the application flow
 */
async function initApp() {
  try {
    // 1. Fetch JSON Data
    const response = await fetch('zapatillas.json');
    if (!response.ok) throw new Error('No se pudo cargar la base de datos de zapatillas.');
    allSneakers = await response.json();
    filteredSneakers = [...allSneakers];
    
    // 2. Setup dynamic filter criteria based on loaded sneakers
    generateFilterControls();
    
    // 3. Register Event Listeners
    setupEventListeners();
    
    // 4. Initial Render
    applyFilters();
    updateCartUI();
    
    // Initialize Lucide Icons for static elements
    lucide.createIcons();
  } catch (error) {
    console.error('Initialization error:', error);
    DOM.productsGrid.innerHTML = `
      <div class="col-span-full py-12 text-center text-red-400">
        <i data-lucide="alert-triangle" class="w-12 h-12 mx-auto mb-4 text-red-400"></i>
        <p class="font-display font-semibold">Error al conectar con el servidor de la tienda</p>
        <p class="text-xs text-zinc-500 mt-1">${error.message}</p>
      </div>
    `;
    lucide.createIcons();
  }
}

/**
 * Generates dynamic checkboxes/buttons for filters based on actual products in JSON
 */
function generateFilterControls() {
  const brands = new Set();
  const categories = new Set();
  const sizes = new Set(); // US sizes
  
  allSneakers.forEach(snk => {
    brands.add(snk.marca);
    categories.add(snk.categoria);
    sizes.add(snk.talla_us);
  });
  
  // Sort values
  const sortedBrands = Array.from(brands).sort();
  const sortedCategories = Array.from(categories).sort();
  const sortedSizes = Array.from(sizes).sort((a, b) => parseFloat(a) - parseFloat(b));

  // Render Brands (Desktop & Mobile)
  renderBrandCheckboxes(sortedBrands, DOM.brandContainer, 'desktop');
  renderBrandCheckboxes(sortedBrands, DOM.brandContainerMobile, 'mobile');
  
  // Render Categories (Desktop & Mobile)
  renderCategoryCheckboxes(sortedCategories, DOM.categoryContainer, 'desktop');
  renderCategoryCheckboxes(sortedCategories, DOM.categoryContainerMobile, 'mobile');

  // Render Sizes (Desktop & Mobile)
  renderSizeButtons(sortedSizes, DOM.sizeContainer, 'desktop');
  renderSizeButtons(sortedSizes, DOM.sizeContainerMobile, 'mobile');
}

function renderBrandCheckboxes(brandsList, container, scope) {
  container.innerHTML = brandsList.map(brand => `
    <label class="flex items-center gap-3 text-sm text-zinc-300 hover:text-white cursor-pointer group transition-colors">
      <input 
        type="checkbox" 
        data-brand="${brand}" 
        data-scope="${scope}"
        class="brand-checkbox w-4 h-4 rounded bg-zinc-950 border-zinc-800 text-accent-lime focus:ring-accent-lime focus:ring-offset-zinc-900 focus:ring-1"
      >
      <span class="group-hover:translate-x-0.5 transition-transform font-light">${brand}</span>
    </label>
  `).join('');
}

function renderCategoryCheckboxes(categoriesList, container, scope) {
  container.innerHTML = categoriesList.map(cat => `
    <label class="flex items-center gap-3 text-sm text-zinc-300 hover:text-white cursor-pointer group transition-colors">
      <input 
        type="checkbox" 
        data-category="${cat}" 
        data-scope="${scope}"
        class="category-checkbox w-4 h-4 rounded bg-zinc-950 border-zinc-800 text-accent-lime focus:ring-accent-lime focus:ring-offset-zinc-900 focus:ring-1"
      >
      <span class="group-hover:translate-x-0.5 transition-transform font-light">${cat}</span>
    </label>
  `).join('');
}

function renderSizeButtons(sizesList, container, scope) {
  container.innerHTML = sizesList.map(size => `
    <button 
      type="button"
      data-size="${size}"
      data-scope="${scope}"
      class="size-filter-btn text-center text-xs py-2 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 font-semibold font-display rounded-lg transition-all"
    >
      ${size}
    </button>
  `).join('');
}

/**
 * Binds all application event listeners
 */
function setupEventListeners() {
  // --- SEARCH EVENTS ---
  const handleSearchInput = (e) => {
    activeFilters.search = e.target.value.toLowerCase().trim();
    // Sync search text between inputs
    if (e.target === DOM.searchDesktop) {
      DOM.searchMobile.value = e.target.value;
    } else {
      DOM.searchDesktop.value = e.target.value;
    }
    applyFilters();
  };
  DOM.searchDesktop.addEventListener('input', handleSearchInput);
  DOM.searchMobile.addEventListener('input', handleSearchInput);
  
  DOM.mobileSearchBtn.addEventListener('click', () => {
    DOM.mobileSearchContainer.classList.toggle('hidden');
    if (!DOM.mobileSearchContainer.classList.contains('hidden')) {
      DOM.searchMobile.focus();
    }
  });

  // --- FILTER CHANGE EVENTS ---
  // Event Delegation for generated checkboxes/buttons
  document.addEventListener('change', (e) => {
    if (e.target.classList.contains('brand-checkbox')) {
      const brand = e.target.getAttribute('data-brand');
      const scope = e.target.getAttribute('data-scope');
      
      toggleFilterCheckbox('brands', brand, e.target.checked);
      syncCheckboxes('brand-checkbox', 'data-brand', brand, e.target.checked);
      
      if (scope === 'desktop') applyFilters();
    }
    
    if (e.target.classList.contains('category-checkbox')) {
      const category = e.target.getAttribute('data-category');
      const scope = e.target.getAttribute('data-scope');
      
      toggleFilterCheckbox('categories', category, e.target.checked);
      syncCheckboxes('category-checkbox', 'data-category', category, e.target.checked);
      
      if (scope === 'desktop') applyFilters();
    }
  });

  document.addEventListener('click', (e) => {
    const sizeBtn = e.target.closest('.size-filter-btn');
    if (sizeBtn) {
      const size = sizeBtn.getAttribute('data-size');
      const scope = sizeBtn.getAttribute('data-scope');
      
      const isSelected = activeFilters.sizes.has(size);
      if (isSelected) {
        activeFilters.sizes.delete(size);
      } else {
        activeFilters.sizes.add(size);
      }
      
      syncSizeButtons(size, !isSelected);
      
      if (scope === 'desktop') applyFilters();
    }
  });

  // Helper functions for filters state
  function toggleFilterCheckbox(setKey, value, isChecked) {
    if (isChecked) {
      activeFilters[setKey].add(value);
    } else {
      activeFilters[setKey].delete(value);
    }
  }

  function syncCheckboxes(className, attrName, value, isChecked) {
    document.querySelectorAll(`.${className}[${attrName}="${value}"]`).forEach(box => {
      box.checked = isChecked;
    });
  }

  function syncSizeButtons(size, isSelected) {
    document.querySelectorAll(`.size-filter-btn[data-size="${size}"]`).forEach(btn => {
      if (isSelected) {
        btn.classList.remove('bg-zinc-950', 'border-zinc-800', 'text-zinc-300');
        btn.classList.add('bg-accent-lime', 'border-accent-lime', 'text-zinc-950');
      } else {
        btn.classList.add('bg-zinc-950', 'border-zinc-800', 'text-zinc-300');
        btn.classList.remove('bg-accent-lime', 'border-accent-lime', 'text-zinc-950');
      }
    });
  }

  // --- PRICE RANGE SLIDER ---
  const handlePriceRangeInput = (e, valueDisplay, otherSlider) => {
    const val = parseInt(e.target.value);
    activeFilters.maxPrice = val;
    valueDisplay.textContent = `S/. ${val}`;
    otherSlider.value = val; // Synchronize
    applyFilters();
  };
  
  DOM.priceRangeDesktop.addEventListener('input', (e) => 
    handlePriceRangeInput(e, DOM.priceSliderValueDesktop, DOM.priceRangeMobile)
  );
  DOM.priceRangeMobile.addEventListener('input', (e) => 
    handlePriceRangeInput(e, DOM.priceSliderValueMobile, DOM.priceRangeDesktop)
  );

  // --- SORT CONTROL ---
  DOM.sortSelect.addEventListener('change', (e) => {
    activeFilters.sort = e.target.value;
    applyFilters();
  });

  // --- CLEAR FILTERS ---
  const clearAllFilters = () => {
    activeFilters.search = '';
    activeFilters.brands.clear();
    activeFilters.categories.clear();
    activeFilters.sizes.clear();
    activeFilters.maxPrice = 1000;
    activeFilters.sort = 'featured';

    // Reset UI
    DOM.searchDesktop.value = '';
    DOM.searchMobile.value = '';
    DOM.sortSelect.value = 'featured';
    
    document.querySelectorAll('.brand-checkbox, .category-checkbox').forEach(box => box.checked = false);
    document.querySelectorAll('.size-filter-btn').forEach(btn => {
      btn.classList.add('bg-zinc-950', 'border-zinc-800', 'text-zinc-300');
      btn.classList.remove('bg-accent-lime', 'border-accent-lime', 'text-zinc-950');
    });

    DOM.priceRangeDesktop.value = 1000;
    DOM.priceRangeMobile.value = 1000;
    DOM.priceSliderValueDesktop.textContent = 'S/. 1000';
    DOM.priceSliderValueMobile.textContent = 'S/. 1000';

    applyFilters();
  };

  DOM.clearFiltersDesktop.addEventListener('click', clearAllFilters);
  DOM.clearFiltersMobile.addEventListener('click', clearAllFilters);
  DOM.resetFiltersBtnEmpty.addEventListener('click', clearAllFilters);

  // --- CART DRAWER TOGGLES ---
  const openCart = () => toggleDrawer(DOM.cartDrawer, DOM.cartOverlay, true);
  const closeCart = () => toggleDrawer(DOM.cartDrawer, DOM.cartOverlay, false);
  
  DOM.cartTrigger.addEventListener('click', openCart);
  DOM.cartClose.addEventListener('click', closeCart);
  DOM.cartOverlay.addEventListener('click', closeCart);

  // --- MOBILE FILTERS DRAWER ---
  const openMobileFilters = () => toggleDrawer(DOM.mobileFiltersDrawer, DOM.mobileFiltersOverlay, true);
  const closeMobileFilters = () => toggleDrawer(DOM.mobileFiltersDrawer, DOM.mobileFiltersOverlay, false);
  
  DOM.mobileFiltersTrigger.addEventListener('click', openMobileFilters);
  DOM.mobileFiltersClose.addEventListener('click', closeMobileFilters);
  DOM.mobileFiltersOverlay.addEventListener('click', closeMobileFilters);
  DOM.applyFiltersMobile.addEventListener('click', () => {
    applyFilters();
    closeMobileFilters();
  });

  // Helper drawer animator
  function toggleDrawer(drawer, overlay, open) {
    if (open) {
      overlay.classList.remove('pointer-events-none', 'opacity-0');
      overlay.classList.add('pointer-events-auto', 'opacity-100');
      drawer.classList.remove('translate-x-full', '-translate-x-full');
    } else {
      overlay.classList.add('pointer-events-none', 'opacity-0');
      overlay.classList.remove('pointer-events-auto', 'opacity-100');
      if (drawer === DOM.cartDrawer) {
        drawer.classList.add('translate-x-full');
      } else {
        drawer.classList.add('-translate-x-full');
      }
    }
  }

  // --- SNEAKER DETAILS MODAL ---
  DOM.detailClose.addEventListener('click', closeDetailModal);
  DOM.detailModal.addEventListener('click', (e) => {
    if (e.target === DOM.detailModal) closeDetailModal();
  });

  // --- CART ACTIONS ---
  DOM.clearCartBtn.addEventListener('click', clearCart);
  
  // Event delegation in cart item list
  DOM.cartItemsContainer.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('.cart-remove-btn');
    if (removeBtn) {
      const id = parseInt(removeBtn.getAttribute('data-id'));
      removeFromCart(id);
    }
  });

  // --- CHECKOUT FORM & TRIGGER ---
  DOM.checkoutTrigger.addEventListener('click', () => {
    closeCart();
    openCheckoutModal();
  });
  DOM.checkoutClose.addEventListener('click', closeCheckoutModal);
  DOM.checkoutModal.addEventListener('click', (e) => {
    if (e.target === DOM.checkoutModal) closeCheckoutModal();
  });

  // Toggle delivery address on checkout
  const methodRadios = DOM.checkoutForm.querySelectorAll('input[name="delivery-method"]');
  methodRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const isDelivery = e.target.value === 'delivery';
      
      if (isDelivery) {
        DOM.addressContainer.classList.remove('hidden');
        DOM.checkoutAddress.required = true;
        DOM.methodDeliveryLabel.classList.add('border-accent-lime');
        DOM.methodDeliveryLabel.classList.remove('border-transparent');
        DOM.methodDeliveryLabel.querySelector('i').classList.add('text-accent-lime');
        DOM.methodDeliveryLabel.querySelector('i').classList.remove('text-zinc-500');
        DOM.methodDeliveryLabel.querySelector('span').classList.add('text-white');
        DOM.methodDeliveryLabel.querySelector('span').classList.remove('text-zinc-400');
        
        DOM.methodRecojoLabel.classList.remove('border-accent-lime');
        DOM.methodRecojoLabel.classList.add('border-transparent');
        DOM.methodRecojoLabel.querySelector('i').classList.remove('text-accent-lime');
        DOM.methodRecojoLabel.querySelector('i').classList.add('text-zinc-500');
        DOM.methodRecojoLabel.querySelector('span').classList.remove('text-white');
        DOM.methodRecojoLabel.querySelector('span').classList.add('text-zinc-400');
      } else {
        DOM.addressContainer.classList.add('hidden');
        DOM.checkoutAddress.required = false;
        DOM.methodRecojoLabel.classList.add('border-accent-lime');
        DOM.methodRecojoLabel.classList.remove('border-transparent');
        DOM.methodRecojoLabel.querySelector('i').classList.add('text-accent-lime');
        DOM.methodRecojoLabel.querySelector('i').classList.remove('text-zinc-500');
        DOM.methodRecojoLabel.querySelector('span').classList.add('text-white');
        DOM.methodRecojoLabel.querySelector('span').classList.remove('text-zinc-400');
        
        DOM.methodDeliveryLabel.classList.remove('border-accent-lime');
        DOM.methodDeliveryLabel.classList.add('border-transparent');
        DOM.methodDeliveryLabel.querySelector('i').classList.remove('text-accent-lime');
        DOM.methodDeliveryLabel.querySelector('i').classList.add('text-zinc-500');
        DOM.methodDeliveryLabel.querySelector('span').classList.remove('text-white');
        DOM.methodDeliveryLabel.querySelector('span').classList.add('text-zinc-400');
      }
      
      updateCheckoutTotal();
    });
  });

  DOM.checkoutForm.addEventListener('submit', handleCheckoutSubmit);

  // --- HOW IT WORKS MODAL ---
  const toggleHowModal = (open) => {
    if (open) {
      DOM.howModal.classList.remove('pointer-events-none', 'opacity-0');
      DOM.howModal.querySelector('.bg-zinc-950').classList.remove('scale-95');
      DOM.howModal.querySelector('.bg-zinc-950').classList.add('scale-100');
    } else {
      DOM.howModal.classList.add('pointer-events-none', 'opacity-0');
      DOM.howModal.querySelector('.bg-zinc-950').classList.add('scale-95');
      DOM.howModal.querySelector('.bg-zinc-950').classList.remove('scale-100');
    }
  };
  DOM.comoFuncionaBtn.addEventListener('click', () => toggleHowModal(true));
  DOM.howClose.addEventListener('click', () => toggleHowModal(false));
  DOM.howUnderstand.addEventListener('click', () => toggleHowModal(false));
  DOM.howModal.addEventListener('click', (e) => {
    if (e.target === DOM.howModal) toggleHowModal(false);
  });
}

/**
 * Filters and sorts sneakers based on user criteria
 */
function applyFilters() {
  filteredSneakers = allSneakers.filter(snk => {
    // 1. Search Query
    const queryMatch = !activeFilters.search || 
                       snk.marca.toLowerCase().includes(activeFilters.search) || 
                       snk.modelo.toLowerCase().includes(activeFilters.search) || 
                       snk.categoria.toLowerCase().includes(activeFilters.search);
    
    // 2. Brand Checkboxes
    const brandMatch = activeFilters.brands.size === 0 || activeFilters.brands.has(snk.marca);
    
    // 3. Category Checkboxes
    const categoryMatch = activeFilters.categories.size === 0 || activeFilters.categories.has(snk.categoria);
    
    // 4. US Size Checks
    const sizeMatch = activeFilters.sizes.size === 0 || activeFilters.sizes.has(snk.talla_us);
    
    // 5. Price Limit
    const priceMatch = snk.precio_oferta <= activeFilters.maxPrice;
    
    return queryMatch && brandMatch && categoryMatch && sizeMatch && priceMatch;
  });

  // Sorting Logic
  if (activeFilters.sort === 'price-asc') {
    filteredSneakers.sort((a, b) => a.precio_oferta - b.precio_oferta);
  } else if (activeFilters.sort === 'price-desc') {
    filteredSneakers.sort((a, b) => b.precio_oferta - a.precio_oferta);
  } else if (activeFilters.sort === 'condition-desc') {
    // Convert e.g. "9.5/10" to float (9.5) and sort desc
    const parseCondition = str => parseFloat(str.split('/')[0]) || 0;
    filteredSneakers.sort((a, b) => parseCondition(b.estado) - parseCondition(a.estado));
  } else {
    // Featured / default sorting (keep JSON original order)
    filteredSneakers.sort((a, b) => a.id - b.id);
  }

  renderProductsGrid();
}

/**
 * Renders the products grid dynamically
 */
function renderProductsGrid() {
  DOM.resultsCount.textContent = filteredSneakers.length;

  if (filteredSneakers.length === 0) {
    DOM.productsGrid.classList.add('hidden');
    DOM.emptyState.classList.remove('hidden');
    DOM.emptyState.classList.add('flex');
    return;
  }

  DOM.productsGrid.classList.remove('hidden');
  DOM.emptyState.classList.add('hidden');
  DOM.emptyState.classList.remove('flex');

  DOM.productsGrid.innerHTML = filteredSneakers.map(snk => {
    const discountPercent = Math.round((1 - (snk.precio_oferta / snk.precio_original)) * 100);
    const inCart = cart.some(item => item.id === snk.id);

    return `
      <div class="group relative bg-zinc-900 border border-zinc-900 hover:border-zinc-800 rounded-2xl p-4 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
        <!-- Badge Container -->
        <div class="absolute top-6 left-6 z-10 flex flex-col gap-1.5">
          <span class="bg-zinc-950/80 backdrop-blur-md border border-zinc-800 text-accent-lime font-display font-extrabold text-[10px] px-2.5 py-1 rounded-md tracking-wider uppercase">
            Estado ${snk.estado}
          </span>
          ${discountPercent > 0 ? `
            <span class="bg-emerald-500 text-zinc-950 font-display font-black text-[10px] px-2 py-0.5 rounded-md text-center">
              -${discountPercent}% OFF
            </span>
          ` : ''}
        </div>

        <!-- Detail Card Trigger Wrapper -->
        <div class="cursor-pointer" onclick="openDetailModal(${snk.id})">
          <!-- Image Section -->
          <div class="h-44 sm:h-48 rounded-xl overflow-hidden bg-zinc-950 flex items-center justify-center relative">
            <img 
              src="${snk.imagen}" 
              alt="${snk.modelo}" 
              loading="lazy"
              class="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-500"
            >
            <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <span class="bg-white/10 backdrop-blur-md border border-white/20 text-white font-display text-xs font-bold py-2 px-4 rounded-xl flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                Ver Detalles <i data-lucide="eye" class="w-3.5 h-3.5"></i>
              </span>
            </div>
          </div>

          <!-- Product Meta Info -->
          <div class="mt-4 space-y-1">
            <div class="flex justify-between items-center text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
              <span>${snk.marca}</span>
              <span class="text-zinc-400 font-light">${snk.categoria}</span>
            </div>
            <h3 class="font-display font-bold text-base text-white tracking-tight group-hover:text-accent-lime transition-colors truncate">
              ${snk.modelo}
            </h3>
            <p class="text-xs text-zinc-500 font-light italic">
              Talla: ${snk.talla_us} US (${snk.talla_eur} EUR)
            </p>
          </div>
        </div>

        <!-- Price and Actions -->
        <div class="mt-4 pt-3 border-t border-zinc-800/60 flex flex-col gap-3">
          <div class="flex items-baseline justify-between">
            <div class="flex items-baseline gap-2">
              <span class="text-lg font-display font-extrabold text-white">S/. ${snk.precio_oferta}</span>
              ${snk.precio_original > snk.precio_oferta ? `
                <span class="text-xs text-zinc-500 line-through">S/. ${snk.precio_original}</span>
              ` : ''}
            </div>
            <span class="text-[10px] text-zinc-500 font-light uppercase">Única unidad</span>
          </div>

          <!-- Add to Cart Button -->
          <button 
            onclick="handleAddToCartClick(${snk.id}, this)"
            class="w-full font-display font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all duration-300 ${
              inCart 
                ? 'bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-red-400 hover:border-red-500/30 hover:bg-red-500/5 group/btn'
                : 'bg-zinc-950 hover:bg-accent-lime hover:text-zinc-950 border border-zinc-800 hover:border-accent-lime text-zinc-100 hover:shadow-[0_0_15px_rgba(163,230,53,0.15)]'
            }"
          >
            ${inCart 
              ? `<span class="group-hover/btn:hidden flex items-center gap-1.5"><i data-lucide="check" class="w-3.5 h-3.5 text-accent-lime"></i> Agregado</span>
                 <span class="hidden group-hover/btn:flex items-center gap-1.5"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i> Quitar del Carrito</span>`
              : `<i data-lucide="shopping-bag" class="w-3.5 h-3.5"></i> Añadir al Carrito`
            }
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Re-generate Lucide Icons for newly injected dynamic HTML
  lucide.createIcons();
}

/**
 * Handle direct card click event for add to cart
 */
function handleAddToCartClick(id, btnElement) {
  const inCart = cart.some(item => item.id === id);
  if (inCart) {
    removeFromCart(id);
  } else {
    addToCart(id);
    
    // Visual feedback on the button
    btnElement.classList.add('scale-95');
    setTimeout(() => btnElement.classList.remove('scale-95'), 150);
  }
}

/**
 * Adds sneaker to Cart (max capacity 1 because of thrift uniqueness)
 */
function addToCart(id) {
  const sneaker = allSneakers.find(snk => snk.id === id);
  if (!sneaker) return;

  const isAlreadyInCart = cart.some(item => item.id === id);
  if (isAlreadyInCart) {
    alert(`¡Este modelo ${sneaker.modelo} ya está en tu carrito! Recuerda que es una zapatilla vintage única.`);
    return;
  }

  // Add item
  cart.push({ id });
  updateCartUI();
  applyFilters(); // Re-render to show updated "Agregado" button states

  // Small bounce effect on the Floating Cart button
  DOM.cartTrigger.classList.add('scale-105', 'border-accent-lime');
  setTimeout(() => {
    DOM.cartTrigger.classList.remove('scale-105', 'border-accent-lime');
  }, 300);
}

/**
 * Removes sneaker from Cart
 */
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCartUI();
  applyFilters(); // Re-render products grid to sync states
}

/**
 * Empties all items in cart
 */
function clearCart() {
  cart = [];
  updateCartUI();
  applyFilters();
}

/**
 * Recalculates cart counts, totals, persists to local storage, and renders drawer items
 */
function updateCartUI() {
  // Save state
  localStorage.setItem('ian_thrift_cart', JSON.stringify(cart));

  // Count & Badge
  const totalItems = cart.length;
  DOM.cartCountBadge.textContent = totalItems;
  
  if (totalItems > 0) {
    DOM.cartCountBadge.classList.remove('scale-0');
    DOM.cartCountBadge.classList.add('scale-100');
    DOM.checkoutTrigger.removeAttribute('disabled');
    DOM.cartSubtitle.textContent = `${totalItems} ${totalItems === 1 ? 'producto seleccionado' : 'productos seleccionados'}`;
  } else {
    DOM.cartCountBadge.classList.add('scale-0');
    DOM.cartCountBadge.classList.remove('scale-100');
    DOM.checkoutTrigger.setAttribute('disabled', 'true');
    DOM.cartSubtitle.textContent = '0 productos seleccionados';
  }

  // Subtotal Calc
  let subtotal = 0;
  cart.forEach(item => {
    const snk = allSneakers.find(s => s.id === item.id);
    if (snk) {
      subtotal += snk.precio_oferta;
    }
  });

  DOM.cartSubtotal.textContent = `S/. ${subtotal.toFixed(2)}`;
  DOM.cartTotal.textContent = `S/. ${subtotal.toFixed(2)}`;

  // Populate list
  if (totalItems === 0) {
    DOM.cartItemsContainer.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full text-center space-y-4 py-16">
        <div class="p-3 bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-600">
          <i data-lucide="shopping-cart" class="w-8 h-8"></i>
        </div>
        <div>
          <h3 class="font-display font-semibold text-white">El carrito está vacío</h3>
          <p class="text-zinc-500 text-xs mt-1 max-w-[240px]">Explora el catálogo y agrega tus zapatillas vintage antes de que vuelen.</p>
        </div>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  DOM.cartItemsContainer.innerHTML = cart.map(item => {
    const snk = allSneakers.find(s => s.id === item.id);
    if (!snk) return '';

    const discountPercent = Math.round((1 - (snk.precio_oferta / snk.precio_original)) * 100);

    return `
      <div class="flex items-center gap-4 bg-zinc-900 border border-zinc-900 hover:border-zinc-800 p-3.5 rounded-xl transition-all">
        <!-- Thumbnail -->
        <div class="w-16 h-16 rounded-lg overflow-hidden bg-zinc-950 shrink-0 border border-zinc-800 flex items-center justify-center relative">
          <img src="${snk.imagen}" alt="${snk.modelo}" class="object-cover w-full h-full">
        </div>
        
        <!-- Info -->
        <div class="flex-1 min-w-0 space-y-0.5">
          <span class="text-[9px] text-accent-lime font-display font-semibold tracking-wider uppercase bg-accent-lime/10 px-1.5 py-0.5 rounded">
            Talla ${snk.talla_us} US
          </span>
          <h4 class="font-display font-bold text-sm text-white truncate mt-1">${snk.modelo}</h4>
          <div class="flex items-center gap-2">
            <span class="font-display font-bold text-xs text-zinc-200">S/. ${snk.precio_oferta}</span>
            ${snk.precio_original > snk.precio_oferta ? `
              <span class="text-[10px] text-zinc-500 line-through">S/. ${snk.precio_original}</span>
            ` : ''}
          </div>
        </div>

        <!-- Remove trigger -->
        <button 
          data-id="${snk.id}" 
          class="cart-remove-btn p-2 hover:bg-red-500/10 hover:border-red-500/20 border border-transparent rounded-xl text-zinc-500 hover:text-red-400 transition-all"
          title="Eliminar del Carrito"
        >
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    `;
  }).join('');

  lucide.createIcons();
}

/**
 * Detail Modal Actions
 */
window.openDetailModal = function(id) {
  const snk = allSneakers.find(s => s.id === id);
  if (!snk) return;

  const discountPercent = Math.round((1 - (snk.precio_oferta / snk.precio_original)) * 100);
  const inCart = cart.some(item => item.id === snk.id);

  // Inject detail data
  DOM.detailImage.src = snk.imagen;
  DOM.detailImage.alt = snk.modelo;
  
  DOM.detailBrand.textContent = snk.marca;
  DOM.detailCategory.textContent = snk.categoria;
  DOM.detailTitle.textContent = snk.modelo;
  DOM.detailPriceOffer.textContent = `S/. ${snk.precio_oferta}`;
  DOM.detailPriceOriginal.textContent = snk.precio_original > snk.precio_oferta ? `S/. ${snk.precio_original}` : '';
  DOM.detailDiscount.textContent = discountPercent > 0 ? `Ahorras ${discountPercent}%` : '';
  if (discountPercent === 0) DOM.detailDiscount.classList.add('hidden');
  else DOM.detailDiscount.classList.remove('hidden');

  DOM.detailSizeUs.textContent = `${snk.talla_us} US`;
  DOM.detailSizeEur.textContent = `${snk.talla_eur} EUR`;
  
  DOM.detailStateValue.textContent = snk.estado;
  
  // Custom text summary for conservation states
  const score = parseFloat(snk.estado.split('/')[0]) || 10;
  let scoreDesc = "";
  if (score >= 9.5) scoreDesc = "Como nuevo. Excelente estado, prácticamente sin marcas de uso, listo para lucir.";
  else if (score >= 9.0) scoreDesc = "Excelente estado vintage. Mínimo desgaste casi imperceptible, cuero súper conservado.";
  else if (score >= 8.0) scoreDesc = "Muy buen estado general. Marcas cosméticas normales en entresuela y suela con excelente agarre.";
  else scoreDesc = "Estado vintage aceptable. Detalles estéticos marcados, pieza súper retro y con gran personalidad urbana.";
  
  DOM.detailStateDesc.textContent = scoreDesc;
  DOM.detailText.textContent = snk.detalles;

  // Render Badges
  DOM.detailBadgeContainer.innerHTML = `
    <span class="bg-zinc-950 border border-zinc-800 text-accent-lime font-display font-extrabold text-[10px] px-3 py-1 rounded-md tracking-wider uppercase shadow-md">
      Estado ${snk.estado}
    </span>
    <span class="bg-zinc-950 border border-zinc-800 text-zinc-300 font-display font-medium text-[10px] px-3 py-1 rounded-md tracking-wider uppercase shadow-md">
      ${snk.categoria}
    </span>
  `;

  // Render Button status
  updateModalCartButtonState(inCart);

  // Modal Actions
  DOM.detailAddToCartBtn.onclick = () => {
    const isNowInCart = cart.some(item => item.id === snk.id);
    if (isNowInCart) {
      removeFromCart(snk.id);
      updateModalCartButtonState(false);
    } else {
      addToCart(snk.id);
      updateModalCartButtonState(true);
    }
  };

  DOM.detailBuyNowBtn.onclick = () => {
    const isNowInCart = cart.some(item => item.id === snk.id);
    if (!isNowInCart) {
      addToCart(snk.id);
    }
    closeDetailModal();
    openCheckoutModal();
  };

  function updateModalCartButtonState(added) {
    if (added) {
      DOM.detailAddToCartBtn.innerHTML = `<i data-lucide="check" class="w-4 h-4 text-accent-lime"></i> Agregado en Carrito`;
      DOM.detailAddToCartBtn.classList.remove('bg-zinc-900', 'border-zinc-800');
      DOM.detailAddToCartBtn.classList.add('bg-zinc-800', 'border-zinc-700', 'text-zinc-400');
    } else {
      DOM.detailAddToCartBtn.innerHTML = `<i data-lucide="shopping-bag" class="w-4 h-4"></i> Añadir al Carrito`;
      DOM.detailAddToCartBtn.classList.add('bg-zinc-900', 'border-zinc-800');
      DOM.detailAddToCartBtn.classList.remove('bg-zinc-800', 'border-zinc-700', 'text-zinc-400');
    }
    lucide.createIcons();
  }

  // Open modal animation
  DOM.detailModal.classList.remove('pointer-events-none', 'opacity-0');
  DOM.detailModal.classList.add('pointer-events-auto', 'opacity-100');
  DOM.detailCard.classList.remove('scale-95', 'opacity-0');
  DOM.detailCard.classList.add('scale-100', 'opacity-100');
};

function closeDetailModal() {
  DOM.detailModal.classList.add('pointer-events-none', 'opacity-0');
  DOM.detailModal.classList.remove('pointer-events-auto', 'opacity-100');
  DOM.detailCard.classList.add('scale-95', 'opacity-0');
  DOM.detailCard.classList.remove('scale-100', 'opacity-100');
}

/**
 * Checkout modal management
 */
function openCheckoutModal() {
  DOM.checkoutModal.classList.remove('pointer-events-none', 'opacity-0');
  DOM.checkoutModal.classList.add('pointer-events-auto', 'opacity-100');
  DOM.checkoutCard.classList.remove('scale-95', 'opacity-0');
  DOM.checkoutCard.classList.add('scale-100', 'opacity-100');
  
  DOM.checkoutSummaryCount.textContent = `${cart.length} ${cart.length === 1 ? 'zapatilla' : 'zapatillas'}`;
  updateCheckoutTotal();
}

function closeCheckoutModal() {
  DOM.checkoutModal.classList.add('pointer-events-none', 'opacity-0');
  DOM.checkoutModal.classList.remove('pointer-events-auto', 'opacity-100');
  DOM.checkoutCard.classList.add('scale-95', 'opacity-0');
  DOM.checkoutCard.classList.remove('scale-100', 'opacity-100');
}

/**
 * Computes subtotal + shipping costs inside the form dynamically
 */
function updateCheckoutTotal() {
  let total = 0;
  cart.forEach(item => {
    const snk = allSneakers.find(s => s.id === item.id);
    if (snk) total += snk.precio_oferta;
  });

  const selectedMethod = DOM.checkoutForm.querySelector('input[name="delivery-method"]:checked').value;
  if (selectedMethod === 'delivery') {
    total += 15; // delivery fee
  }

  DOM.checkoutSummaryTotal.textContent = `S/. ${total.toFixed(2)}`;
}

/**
 * Handles order confirmation & compiles WhatsApp web message
 */
function handleCheckoutSubmit(e) {
  e.preventDefault();

  const name = DOM.checkoutName.value.trim();
  const phone = DOM.checkoutPhone.value.trim();
  const deliveryMethod = DOM.checkoutForm.querySelector('input[name="delivery-method"]:checked').value;
  const address = DOM.checkoutAddress.value.trim();

  let orderTotal = 0;
  let itemsListText = '';

  cart.forEach((item, index) => {
    const snk = allSneakers.find(s => s.id === item.id);
    if (snk) {
      orderTotal += snk.precio_oferta;
      itemsListText += `   - 1x ${snk.marca} ${snk.modelo} (Talla ${snk.talla_us} US / ${snk.talla_eur} EUR) - S/. ${snk.precio_oferta}\n`;
    }
  });

  let methodLabel = '';
  let finalTotalText = '';

  if (deliveryMethod === 'delivery') {
    methodLabel = '🏍️ Delivery Express (+ S/. 15)';
    orderTotal += 15;
    finalTotalText = `S/. ${orderTotal} (Subtotal + Envíos)`;
  } else {
    methodLabel = '📍 Recojo en Tienda';
    finalTotalText = `S/. ${orderTotal} (Solo productos)`;
  }

  // Formatting WhatsApp text structure
  let message = `¡Hola Ian! Me interesa comprar en tu tienda. Aquí está mi pedido:\n\n`;
  message += itemsListText;
  message += `\n🛒 *Total*: ${finalTotalText}\n\n`;
  message += `👤 *Cliente*: ${name}\n`;
  message += `📞 *Teléfono*: ${phone}\n`;
  message += `📦 *Entrega*: ${methodLabel}\n`;

  if (deliveryMethod === 'delivery') {
    message += `🏠 *Dirección*: ${address}\n`;
  }

  message += `\nQuedo a la espera de los datos para realizar el pago por Yape/Plin. ¡Muchas gracias! 🔥👟`;

  // Encode text for URL safety
  const encodedText = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodedText}`;

  // Reset form, clear cart, close modals
  DOM.checkoutForm.reset();
  clearCart();
  closeCheckoutModal();

  // Redirect to WhatsApp Web/App
  window.open(whatsappUrl, '_blank');
}
