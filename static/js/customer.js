// ========================================
// Tilapilon Cafe - FOOD ORDERING APP
// ========================================

const CURRENCY = '₱';
const TRACKING_KEY = 'tilapilon_tracking_token';

function formatPrice(amount) {
    return `${CURRENCY}${amount.toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}

let menuItems = [];
let menuCategories = [];
let restaurantSettings = null;

async function fetchMenuItems() {
    const res = await fetch("/api/menu");
    if (!res.ok) {
        console.error("Failed to fetch menu items");
        return [];
    }
    return await res.json();
}

async function fetchCategories() {
    try {
        const res = await fetch('/api/categories');
        if (!res.ok) return [];
        return await res.json();
    } catch { return []; }
}

async function checkRestaurantStatus() {
    try {
        const res = await fetch('/api/settings');
        if (!res.ok) return;
        restaurantSettings = await res.json();
        const banner = document.getElementById('paused-banner');
        if (!restaurantSettings.accepting_orders) {
            banner.classList.remove('hidden');
        } else {
            banner.classList.add('hidden');
        }
    } catch { /* silent */ }
}


// App State
let cart = {};
let currentCategory = 'all';
let searchQuery = '';
let editingItemId = null;
let currentOrder = null;
let cutleryPreference = 'none';   // 'none' or 'with' (takeout only)
let orderType = 'dine-in';        // 'dine-in' or 'takeout'
let paymentMethod = 'cash';       // 'cash' or 'gcash'
let currentWizardStep = 1;
const WIZARD_TOTAL_STEPS = 4;

// ========================================
// CART KEY HELPERS (variant support)
// ========================================
// Non-variant cart key:  itemId (UUID)
// Variant cart key:      itemId::variantSig (e.g. "uuid::Large,Cold")
// Cart entry for variants: { quantity, notes, price, variantLabel }

function getCartBaseId(cartKey) {
    const idx = cartKey.indexOf('::');
    return idx === -1 ? cartKey : cartKey.substring(0, idx);
}

function getMenuItemFromCartKey(cartKey) {
    const baseId = getCartBaseId(cartKey);
    return menuItems.find(m => String(m.id) === String(baseId)) || null;
}

function getCartEntryPrice(cartKey, cartEntry) {
    if (cartEntry.price !== undefined) return cartEntry.price;
    const menuItem = getMenuItemFromCartKey(cartKey);
    return menuItem ? menuItem.price : 0;
}

function getMenuItemCartQuantity(itemId) {
    return Object.entries(cart).reduce((sum, [key, entry]) => {
        return getCartBaseId(key) === String(itemId) ? sum + entry.quantity : sum;
    }, 0);
}

// DOM Elements
const screens = {
    menu: document.getElementById('menu-screen'),
    cart: document.getElementById('cart-screen'),
    status: document.getElementById('status-screen')
};

const elements = {
    menuItems: document.getElementById('menu-items'),
    cartItems: document.getElementById('cart-items'),
    cartSummary: document.getElementById('cart-summary'),
    cartCount: document.getElementById('cart-count'),
    cartTotal: document.getElementById('cart-total'),
    cartTotalLarge: document.getElementById('cart-total-large'),
    subtotal: document.getElementById('subtotal'),
    tableNumber: document.getElementById('table-number'),
    customerName: document.getElementById('customer-name'),
    phoneNumber: document.getElementById('phone-number'),
    deliveryNotes: document.getElementById('delivery-notes'),
    placeOrderBtn: document.getElementById('place-order-btn'),
    viewCartBtn: document.getElementById('view-cart-btn'),
    backToMenuBtn: document.getElementById('back-to-menu'),
    clearCartBtn: document.getElementById('clear-cart-btn'),
    browseMenuBtn: document.getElementById('browse-menu-btn'),
    newOrderBtn: document.getElementById('new-order-btn'),
    cartEmptyState: document.querySelector('.cart-empty-state'),
    editModal: document.getElementById('edit-modal'),
    editItemName: document.getElementById('edit-item-name'),
    editQuantity: document.getElementById('edit-quantity'),
    editNotes: document.getElementById('edit-notes'),
    closeModalBtn: document.getElementById('close-modal'),
    qtyDecreaseBtn: document.getElementById('qty-decrease'),
    qtyIncreaseBtn: document.getElementById('qty-increase'),
    removeItemBtn: document.getElementById('remove-item-btn'),
    saveChangesBtn: document.getElementById('save-changes-btn'),
    orderNumber: document.getElementById('order-number'),
    deliveryUnit: document.getElementById('delivery-unit'),
    estTime: document.getElementById('est-time'),
    orderItemsList: document.getElementById('order-items-list'),
    modalOverlay: document.querySelector('#edit-modal .modal-overlay'),
    // Item detail modal
    itemDetailModal: document.getElementById('item-detail-modal'),
    detailImage: document.getElementById('detail-image'),
    detailName: document.getElementById('detail-item-name'),
    detailDescription: document.getElementById('detail-description'),
    detailPrice: document.getElementById('detail-price'),
    detailAddBtn: document.getElementById('detail-add-btn'),
    detailCloseBtn: document.getElementById('close-detail'),
    detailOverlay: document.getElementById('detail-overlay'),
    statusIcon: document.getElementById('status-icon'),
    statusText: document.getElementById('status-text'),
    statusMessage: document.getElementById('status-message'),
    progressFill: document.getElementById('progress-fill')
};

// ========================================
// INITIALIZATION
// ========================================
async function init() {
    await checkRestaurantStatus();
    menuCategories = await fetchCategories();
    renderCategoryTabs();
    menuItems = await fetchMenuItems();
    renderMenu();
    setupEventListeners();

    // Resume tracking if we have a saved token
    const savedToken = localStorage.getItem(TRACKING_KEY);
    if (savedToken) {
        try {
            const res = await fetch(`/api/orders/track/${savedToken}`);
            if (res.ok) {
                const order = await res.json();
                if (order.status === 'delivered') {
                    localStorage.removeItem(TRACKING_KEY);
                } else {
                    currentOrder = {
                        trackingToken: order.tracking_token,
                        orderNumber: order.order_number,
                        unitNumber: order.unit_number,
                        customerName: order.email || '',
                        items: order.items,
                        total: order.total,
                        status: order.status,
                        orderType: order.order_type || 'dine-in',
                        paymentMethod: order.payment_method || 'cash'
                    };
                    showScreen('status');
                    renderOrderStatus();
                    startStatusPolling();
                }
            } else {
                localStorage.removeItem(TRACKING_KEY);
            }
        } catch {
            // Network error — keep token, retry on next load
        }
    }
}


// ========================================
// CATEGORY TABS
// ========================================
function renderCategoryTabs() {
    const container = document.getElementById('category-tabs');
    if (!container) return;

    let html = `<button class="tab-btn active" data-category="all"><span>🍽️</span><span>All</span></button>`;
    menuCategories.forEach(cat => {
        html += `<button class="tab-btn" data-category="${cat.name}"><span>${cat.emoji || ''}</span><span>${cat.display_name}</span></button>`;
    });
    container.innerHTML = html;
}

// ========================================
// MENU FUNCTIONS
// ========================================
function renderMenu() {
    let filteredItems;
    if (searchQuery) {
        filteredItems = menuItems;
    } else {
        filteredItems = currentCategory === 'all'
            ? menuItems
            : menuItems.filter(item => item.category === currentCategory);
    }

    if (searchQuery) {
        const tokens = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
        filteredItems = filteredItems.filter(item => {
            const haystack = (item.name + ' ' + (item.description || '') + ' ' + (item.category || '')).toLowerCase();
            return tokens.every(t => haystack.includes(t));
        });
    }

    if (filteredItems.length === 0) {
        elements.menuItems.innerHTML = `
            <div class="empty-menu">
                <p>No items found</p>
            </div>
        `;
        return;
    }

    elements.menuItems.innerHTML = filteredItems.map(item => {
        const quantity = getMenuItemCartQuantity(item.id);

        return `
            <div class="food-card" data-id="${item.id}">
                <div class="food-image">
                    <img
                        src="${item.image_url || '/static/images/placeholder.png'}"
                        alt="${item.name}"
                        loading="lazy"
                    />
                </div>
                <div class="food-info">
                    <h3 class="food-name">${item.name}</h3>
                    <p class="food-description">${item.description}</p>
                    <div class="food-bottom">
                        <p class="food-price">${formatPrice(item.price)}</p>
                        <div class="food-actions">
                            ${quantity > 0 ? `<span class="quantity-badge">${quantity}</span>` : ''}
                            <button class="btn-add" data-id="${item.id}" data-action="add">+</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function filterMenu(category) {
    currentCategory = category;

    const tabContainer = document.getElementById('category-tabs');
    if (tabContainer) {
        tabContainer.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
    }

    renderMenu();
}

// ========================================
// CART FUNCTIONS
// ========================================
function addToCart(cartKey) {
    if (!cart[cartKey]) {
        cart[cartKey] = { quantity: 0, notes: '' };
    }
    cart[cartKey].quantity++;

    renderMenu();
    updateCartSummary();

    elements.cartSummary.style.animation = 'none';
    setTimeout(() => {
        elements.cartSummary.style.animation = '';
    }, 10);
}

function addVariantItemToCart(itemId, price, variantLabel, variantSig) {
    const cartKey = `${itemId}::${variantSig}`;
    if (!cart[cartKey]) {
        cart[cartKey] = { quantity: 0, notes: '', price, variantLabel };
    }
    cart[cartKey].quantity++;

    renderMenu();
    updateCartSummary();

    elements.cartSummary.style.animation = 'none';
    setTimeout(() => {
        elements.cartSummary.style.animation = '';
    }, 10);
}

function removeFromCart(cartKey) {
    if (cart[cartKey] && cart[cartKey].quantity > 0) {
        cart[cartKey].quantity--;
        if (cart[cartKey].quantity === 0) {
            delete cart[cartKey];
        }
    }

    renderMenu();
    renderCart();
    updateCartSummary();
}

function clearCart() {
    if (Object.keys(cart).length === 0) return;

    if (confirm('Are you sure you want to clear your cart?')) {
        cart = {};
        renderMenu();
        renderCart();
        updateCartSummary();
    }
}

function getCartTotals() {
    let totalItems = 0;
    let totalPrice = 0;

    Object.entries(cart).forEach(([key, entry]) => {
        if (entry.quantity > 0) {
            totalItems += entry.quantity;
            totalPrice += getCartEntryPrice(key, entry) * entry.quantity;
        }
    });

    return { totalItems, totalPrice };
}

function updateCartSummary() {
    const { totalItems, totalPrice } = getCartTotals();

    elements.cartCount.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
    elements.cartTotal.textContent = formatPrice(totalPrice);
    elements.subtotal.textContent = formatPrice(totalPrice);
    elements.cartTotalLarge.textContent = formatPrice(totalPrice);

    if (totalItems > 0) {
        elements.cartSummary.classList.remove('hidden');
    } else {
        elements.cartSummary.classList.add('hidden');
    }
}

function renderCart() {
    const activeEntries = Object.entries(cart).filter(([, e]) => e.quantity > 0);

    if (activeEntries.length === 0) {
        elements.cartItems.classList.add('hidden');
        elements.cartEmptyState.classList.remove('hidden');
        elements.placeOrderBtn.disabled = true;
        showWizardUI(false);
    } else {
        elements.cartItems.classList.remove('hidden');
        elements.cartEmptyState.classList.add('hidden');
        showWizardUI(true);

        elements.cartItems.innerHTML = activeEntries.map(([key, entry]) => {
            const menuItem = getMenuItemFromCartKey(key);
            if (!menuItem) return '';
            const price = getCartEntryPrice(key, entry);
            const itemTotal = price * entry.quantity;
            // Encode the cart key safely for data attribute
            const safeKey = encodeURIComponent(key);

            return `
                <div class="cart-item" data-id="${safeKey}">
                    <div class="cart-item-image"><img src="${menuItem.image_url || '/static/images/placeholder.png'}" alt="${menuItem.name}" style="width:100%;height:100%;object-fit:cover;border-radius:var(--radius)"></div>
                    <div class="cart-item-details">
                        <h4 class="cart-item-name">${menuItem.name}</h4>
                        ${entry.variantLabel ? `<p class="cart-item-variant">${entry.variantLabel}</p>` : ''}
                        ${entry.notes ? `<p class="cart-item-notes">"${entry.notes}"</p>` : ''}
                        <p class="cart-item-price">${formatPrice(itemTotal)}</p>
                    </div>
                    <div class="cart-item-qty">
                        <button class="qty-btn" data-id="${safeKey}" data-action="decrease">−</button>
                        <span class="qty-value">${entry.quantity}</span>
                        <button class="qty-btn" data-id="${safeKey}" data-action="increase">+</button>
                    </div>
                </div>
            `;
        }).join('');

        updatePlaceOrderState();
    }
}

function updatePlaceOrderState() {
    const hasItems = Object.keys(cart).some(id => cart[id].quantity > 0);
    const gcashValid = paymentMethod !== 'gcash' || document.getElementById('gcash-ref').value.trim();
    elements.placeOrderBtn.disabled = !hasItems || !gcashValid;
}

// ========================================
// WIZARD FUNCTIONS
// ========================================
const wizardElements = {
    headerWrap: document.getElementById('wizard-header-wrap'),
    stepsContainer: document.getElementById('wizard-steps'),
    nav: document.getElementById('wizard-nav'),
    backBtn: document.getElementById('wizard-back-btn'),
    nextBtn: document.getElementById('wizard-next-btn'),
    indicators: document.querySelectorAll('.wizard-indicator'),
    dots: document.querySelectorAll('.wizard-dot'),
    lines: document.querySelectorAll('.wizard-line')
};

function goToWizardStep(step) {
    currentWizardStep = step;

    document.querySelectorAll('.wizard-step').forEach(el => {
        el.classList.toggle('active', parseInt(el.dataset.step) === step);
    });

    wizardElements.indicators.forEach(ind => {
        const s = parseInt(ind.dataset.step);
        ind.classList.remove('active', 'completed');
        ind.querySelector('.wizard-dot').classList.remove('active', 'completed');
        if (s === step) {
            ind.classList.add('active');
            ind.querySelector('.wizard-dot').classList.add('active');
        } else if (s < step) {
            ind.classList.add('completed');
            ind.querySelector('.wizard-dot').classList.add('completed');
        }
    });

    wizardElements.lines.forEach((line, i) => {
        line.classList.toggle('completed', (i + 1) < step);
    });

    if (step === 1) {
        wizardElements.backBtn.classList.add('hidden');
    } else {
        wizardElements.backBtn.classList.remove('hidden');
    }

    if (step === WIZARD_TOTAL_STEPS) {
        wizardElements.nextBtn.classList.add('hidden');
    } else {
        wizardElements.nextBtn.classList.remove('hidden');
    }

    window.scrollTo(0, 0);
}

function validateWizardStep(step) {
    switch (step) {
        case 1: {
            const hasItems = Object.keys(cart).some(id => cart[id].quantity > 0);
            if (!hasItems) {
                alert('Your cart is empty. Add some items first.');
                return false;
            }
            return true;
        }
        case 2: {
            // Order type is always pre-selected; nothing extra to validate
            return true;
        }
        case 3: {
            const allergenChecked = document.getElementById('allergen-ack').checked;
            if (!allergenChecked) {
                alert('Please acknowledge the food allergy warning before continuing.');
                return false;
            }
            const name = elements.customerName.value.trim();
            if (!name) {
                alert('Please enter your name.');
                elements.customerName.focus();
                return false;
            }
            if (orderType === 'dine-in') {
                const table = elements.tableNumber.value.trim();
                if (!table) {
                    alert('Please enter your table number.');
                    elements.tableNumber.focus();
                    return false;
                }
            }
            return true;
        }
        default:
            return true;
    }
}

function wizardNext() {
    if (!validateWizardStep(currentWizardStep)) return;
    if (currentWizardStep < WIZARD_TOTAL_STEPS) {
        goToWizardStep(currentWizardStep + 1);
    }
}

function wizardBack() {
    if (currentWizardStep > 1) {
        goToWizardStep(currentWizardStep - 1);
    }
}

function showWizardUI(show) {
    if (show) {
        wizardElements.headerWrap.classList.remove('hidden');
        wizardElements.stepsContainer.classList.remove('hidden');
        wizardElements.nav.classList.remove('hidden');
        goToWizardStep(currentWizardStep);
    } else {
        wizardElements.headerWrap.classList.add('hidden');
        wizardElements.stepsContainer.classList.add('hidden');
        wizardElements.nav.classList.add('hidden');
    }
}

// ========================================
// EDIT MODAL FUNCTIONS
// ========================================
function openEditModal(encodedKey) {
    const cartKey = decodeURIComponent(encodedKey);
    const menuItem = getMenuItemFromCartKey(cartKey);
    const cartEntry = cart[cartKey];

    if (!menuItem || !cartEntry) return;

    editingItemId = cartKey;
    elements.editItemName.textContent = menuItem.name + (cartEntry.variantLabel ? ` — ${cartEntry.variantLabel}` : '');
    elements.editQuantity.textContent = cartEntry.quantity;
    elements.editNotes.value = cartEntry.notes || '';

    elements.editModal.classList.remove('hidden');
}

function closeEditModal() {
    elements.editModal.classList.add('hidden');
    editingItemId = null;
}

function updateEditQuantity(change) {
    const currentQty = parseInt(elements.editQuantity.textContent);
    const newQty = Math.max(0, currentQty + change);
    elements.editQuantity.textContent = newQty;
}

function saveEditChanges() {
    if (!editingItemId) return;

    const cartKey = editingItemId;  // editingItemId is already the cart key
    const newQuantity = parseInt(elements.editQuantity.textContent);
    const newNotes = elements.editNotes.value.trim();

    if (newQuantity === 0) {
        delete cart[cartKey];
    } else {
        cart[cartKey].quantity = newQuantity;
        cart[cartKey].notes = newNotes;
    }

    renderMenu();
    renderCart();
    updateCartSummary();
    closeEditModal();
}

function removeItemFromModal() {
    if (!editingItemId) return;

    if (confirm('Remove this item from your cart?')) {
        delete cart[editingItemId];
        renderMenu();
        renderCart();
        updateCartSummary();
        closeEditModal();
    }
}

// ========================================
// ITEM DETAIL MODAL FUNCTIONS
// ========================================
let detailItemId = null;
let detailSelectedVariants = {};  // groupIndex → optionIndex

function openItemDetail(itemId) {
    const item = menuItems.find(m => String(m.id) === String(itemId));
    if (!item) return;

    detailItemId = itemId;
    detailSelectedVariants = {};

    elements.detailName.textContent = item.name;
    elements.detailImage.src = item.image_url || '/static/images/placeholder.png';
    elements.detailImage.alt = item.name;
    elements.detailDescription.textContent = item.description || '';

    const hasVariants = Array.isArray(item.variants) && item.variants.length > 0;
    renderDetailVariants(item);
    updateDetailPrice(item);

    elements.itemDetailModal.classList.remove('hidden');
}

function renderDetailVariants(item) {
    const container = document.getElementById('detail-variants');
    if (!container) return;

    const variants = item.variants;
    if (!Array.isArray(variants) || variants.length === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = variants.map((group, gi) => `
        <div class="detail-variant-group">
            <div class="detail-variant-label">
                ${group.name}${group.required ? ' <span class="variant-required-tag">Required</span>' : ''}
            </div>
            <div class="detail-variant-options">
                ${group.options.map((opt, oi) => `
                    <button type="button"
                            class="variant-opt-btn"
                            data-group="${gi}"
                            data-option="${oi}"
                            onclick="selectDetailVariant(${gi}, ${oi})">
                        ${opt.label}${opt.price_add > 0 ? ` <span class="variant-opt-price-tag">+${CURRENCY}${opt.price_add}</span>` : ''}
                    </button>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function selectDetailVariant(groupIndex, optionIndex) {
    detailSelectedVariants[groupIndex] = optionIndex;

    // Update button active states for this group
    document.querySelectorAll(`.variant-opt-btn[data-group="${groupIndex}"]`).forEach(btn => {
        btn.classList.toggle('selected', parseInt(btn.dataset.option) === optionIndex);
    });

    const item = menuItems.find(m => String(m.id) === String(detailItemId));
    if (item) updateDetailPrice(item);
}

function calcDetailPrice(item) {
    let price = item.price;
    const variants = item.variants;
    if (Array.isArray(variants)) {
        variants.forEach((group, gi) => {
            const selectedOi = detailSelectedVariants[gi];
            if (selectedOi !== undefined && group.options[selectedOi]) {
                price += group.options[selectedOi].price_add || 0;
            }
        });
    }
    return price;
}

function updateDetailPrice(item) {
    const price = calcDetailPrice(item);
    elements.detailPrice.textContent = formatPrice(price);
}

function closeItemDetail() {
    elements.itemDetailModal.classList.add('hidden');
    detailItemId = null;
    detailSelectedVariants = {};
}

// ========================================
// NAVIGATION FUNCTIONS
// ========================================
function showScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[screenName].classList.add('active');
    if (screenName === 'cart') {
        goToWizardStep(1);
    }
    window.scrollTo(0, 0);
}

// ========================================
// ORDER FUNCTIONS
// ========================================
async function placeOrder() {
    await checkRestaurantStatus();
    if (restaurantSettings && !restaurantSettings.accepting_orders) {
        alert('Sorry, the restaurant is not accepting orders right now. Please try again later.');
        return;
    }

    const allergenChecked = document.getElementById('allergen-ack').checked;
    if (!allergenChecked) {
        alert('Please acknowledge the food allergy warning before placing your order.');
        return;
    }

    const name = elements.customerName.value.trim();
    if (!name) {
        alert('Please enter your name.');
        return;
    }

    const gcashRef = document.getElementById('gcash-ref').value.trim();
    if (paymentMethod === 'gcash' && !gcashRef) {
        alert('Please enter your GCash reference number.');
        document.getElementById('gcash-ref').focus();
        return;
    }

    // Build payload: unit_number holds table (dine-in) or name (takeout)
    let unitNumberPayload, emailPayload, phonePayload;

    if (orderType === 'dine-in') {
        const table = elements.tableNumber.value.trim().toUpperCase();
        if (!table) {
            alert('Please enter your table number.');
            elements.tableNumber.focus();
            return;
        }
        unitNumberPayload = table;   // table number → unit_number field
        emailPayload = name;          // customer name → email field
        phonePayload = null;
    } else {
        unitNumberPayload = name;     // customer name → unit_number field (primary ID for takeout)
        emailPayload = null;
        const rawPhone = elements.phoneNumber.value.trim().replace(/\s+/g, '');
        phonePayload = rawPhone
            ? (rawPhone.startsWith('+') ? rawPhone : '+63' + rawPhone.replace(/^0/, ''))
            : null;
    }

    const deliveryNotes = elements.deliveryNotes.value.trim();

    const orderItems = Object.entries(cart)
        .filter(([, entry]) => entry.quantity > 0)
        .map(([key, entry]) => {
            const menuItem = getMenuItemFromCartKey(key);
            if (!menuItem) return null;
            const price = getCartEntryPrice(key, entry);
            return {
                id: menuItem.id,
                name: menuItem.name,
                price,
                quantity: entry.quantity,
                notes: entry.notes || null,
                variant_label: entry.variantLabel || null,
            };
        })
        .filter(Boolean);

    const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    elements.placeOrderBtn.disabled = true;
    elements.placeOrderBtn.textContent = 'Placing order...';

    try {
        const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                unit_number: unitNumberPayload,
                phone_number: phonePayload,
                email: emailPayload,
                delivery_notes: deliveryNotes || null,
                cutlery: orderType === 'takeout' && cutleryPreference === 'with',
                order_type: orderType,
                payment_method: paymentMethod,
                gcash_ref: paymentMethod === 'gcash' ? gcashRef : null,
                items: orderItems,
                total
            })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Failed to place order');
        }

        const order = await res.json();

        localStorage.setItem(TRACKING_KEY, order.tracking_token);

        currentOrder = {
            trackingToken: order.tracking_token,
            orderNumber: order.order_number,
            unitNumber: order.unit_number,      // table (dine-in) or name (takeout)
            customerName: order.email || '',    // name for dine-in (stored in email)
            items: order.items,
            total: order.total,
            status: order.status,
            orderType: order.order_type || 'dine-in',
            paymentMethod: order.payment_method || 'cash'
        };

        resetForm();
        showScreen('status');
        renderOrderStatus();
        startStatusPolling();
    } catch (err) {
        alert(err.message || 'Something went wrong. Please try again.');
    } finally {
        elements.placeOrderBtn.disabled = false;
        elements.placeOrderBtn.textContent = 'Place Order';
    }
}

function resetForm() {
    cart = {};

    // Clear inputs
    elements.tableNumber.value = '';
    elements.customerName.value = '';
    elements.phoneNumber.value = '';
    elements.deliveryNotes.value = '';
    document.getElementById('allergen-ack').checked = false;

    // Reset to dine-in
    orderType = 'dine-in';
    document.getElementById('btn-dinein').classList.add('active');
    document.getElementById('btn-takeout').classList.remove('active');
    document.getElementById('table-number-group').classList.remove('hidden');
    document.getElementById('phone-number-group').classList.add('hidden');
    document.getElementById('cutlery-section').classList.add('hidden');

    // Reset cutlery
    cutleryPreference = 'none';
    document.getElementById('btn-no-cutlery').classList.add('active');
    document.getElementById('btn-with-cutlery').classList.remove('active');

    // Reset payment
    paymentMethod = 'cash';
    document.getElementById('btn-cash').classList.add('active');
    document.getElementById('btn-gcash').classList.remove('active');
    document.getElementById('cash-info').classList.remove('hidden');
    document.getElementById('gcash-info').classList.add('hidden');
    document.getElementById('gcash-ref').value = '';

    currentWizardStep = 1;
    updateCartSummary();
    renderMenu();
}

const STATUS_MAP = {
    'new':       { step: 1, text: 'Order Received',        icon: '📋', message: 'Your order has been received!' },
    'preparing': { step: 2, text: 'Preparing Your Order',  icon: '🍳', message: 'The kitchen is working on it!' },
    'ready':     { step: 3, text: 'Your Order is Ready!',  icon: '✅', message: 'Your food is ready!' },
    'delivered': { step: 4, text: 'Done!',                 icon: '🍽️', message: 'Enjoy your meal!' }
};

let statusPollTimer = null;

function renderOrderStatus() {
    elements.orderNumber.textContent = currentOrder.orderNumber;

    const isDineIn = currentOrder.orderType === 'dine-in';
    document.getElementById('status-order-type').textContent = isDineIn ? '🍽️ Dine-in' : '🥡 Takeout';
    document.getElementById('status-unit-label').textContent = isDineIn ? 'Table' : 'Name';
    document.getElementById('delivery-unit').textContent = currentOrder.unitNumber;

    const payLabel = currentOrder.paymentMethod === 'gcash' ? 'GCash' : 'Cash';
    document.getElementById('status-payment').textContent = payLabel;

    if (restaurantSettings && restaurantSettings.prep_time_minutes) {
        const min = restaurantSettings.prep_time_minutes;
        const max = min + 10;
        elements.estTime.textContent = `${min}-${max} min`;
    }

    elements.orderItemsList.innerHTML = currentOrder.items.map(item => `
        <div class="order-item-line">
            <span><span class="qty">${item.quantity}×</span> ${item.name}</span>
            <span>${formatPrice(item.price * item.quantity)}</span>
        </div>
    `).join('');

    elements.newOrderBtn.classList.add('hidden');
    applyStatusUI(currentOrder.status);
}

function applyStatusUI(status) {
    const info = STATUS_MAP[status];
    if (!info) return;
    updateStatusUI(info.step, info.text, info.icon, info.message);

    if (status === 'delivered') {
        elements.newOrderBtn.classList.remove('hidden');
    }
}

function startStatusPolling() {
    if (statusPollTimer) clearInterval(statusPollTimer);

    statusPollTimer = setInterval(async () => {
        if (!currentOrder || !currentOrder.trackingToken) {
            clearInterval(statusPollTimer);
            return;
        }

        try {
            const res = await fetch(`/api/orders/track/${currentOrder.trackingToken}`);
            if (!res.ok) return;

            const order = await res.json();
            currentOrder.status = order.status;
            applyStatusUI(order.status);

            if (order.status === 'delivered') {
                clearInterval(statusPollTimer);
                statusPollTimer = null;
            }
        } catch {
            // Silently retry on next interval
        }
    }, 5000);
}

function updateStatusUI(step, text, icon, message) {
    elements.statusText.textContent = text;
    elements.statusIcon.textContent = icon;
    elements.statusMessage.textContent = message;

    const progress = ((step - 1) / 3) * 100;
    elements.progressFill.style.width = `${progress}%`;

    document.querySelectorAll('.p-step').forEach((el, index) => {
        const stepNum = index + 1;
        el.classList.remove('active', 'completed');

        if (stepNum === step) {
            el.classList.add('active');
        } else if (stepNum < step) {
            el.classList.add('completed');
        }
    });
}

// ========================================
// EVENT LISTENERS
// ========================================
function setupEventListeners() {
    // Search
    const searchInput = document.getElementById('search-input');
    let searchTimeout;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            searchQuery = searchInput.value.trim();
            renderMenu();
        }, 200);
    });

    // Category tabs
    const tabContainer = document.getElementById('category-tabs');
    if (tabContainer) {
        tabContainer.addEventListener('click', (e) => {
            const btn = e.target.closest('.tab-btn');
            if (btn) filterMenu(btn.dataset.category);
        });
    }

    // Menu item actions
    elements.menuItems.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action="add"]');
        if (btn) {
            addToCart(btn.dataset.id);
            return;
        }
        const card = e.target.closest('.food-card');
        if (card) {
            openItemDetail(card.dataset.id);
        }
    });

    // Cart item actions
    elements.cartItems.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        const cartItem = e.target.closest('.cart-item');

        if (btn) {
            const encodedKey = btn.dataset.id;
            const cartKey = decodeURIComponent(encodedKey);
            const action = btn.dataset.action;

            if (action === 'increase') {
                if (!cart[cartKey]) return;
                cart[cartKey].quantity++;
                renderMenu();
                renderCart();
                updateCartSummary();
            } else if (action === 'decrease') {
                removeFromCart(cartKey);
            }
        } else if (cartItem) {
            openEditModal(cartItem.dataset.id);
        }
    });

    // Navigation
    elements.viewCartBtn.addEventListener('click', () => {
        renderCart();
        showScreen('cart');
    });

    elements.backToMenuBtn.addEventListener('click', () => showScreen('menu'));
    elements.browseMenuBtn.addEventListener('click', () => showScreen('menu'));

    elements.newOrderBtn.addEventListener('click', () => {
        if (statusPollTimer) {
            clearInterval(statusPollTimer);
            statusPollTimer = null;
        }
        localStorage.removeItem(TRACKING_KEY);
        currentOrder = null;
        cart = {};
        renderMenu();
        updateCartSummary();
        showScreen('menu');
    });

    elements.clearCartBtn.addEventListener('click', clearCart);

    // Wizard navigation
    wizardElements.nextBtn.addEventListener('click', wizardNext);
    wizardElements.backBtn.addEventListener('click', wizardBack);

    // Place order
    elements.placeOrderBtn.addEventListener('click', placeOrder);

    // Order type toggle — Dine-in
    document.getElementById('btn-dinein').addEventListener('click', () => {
        orderType = 'dine-in';
        document.getElementById('btn-dinein').classList.add('active');
        document.getElementById('btn-takeout').classList.remove('active');
        document.getElementById('table-number-group').classList.remove('hidden');
        document.getElementById('phone-number-group').classList.add('hidden');
        document.getElementById('cutlery-section').classList.add('hidden');
    });

    // Order type toggle — Takeout
    document.getElementById('btn-takeout').addEventListener('click', () => {
        orderType = 'takeout';
        document.getElementById('btn-takeout').classList.add('active');
        document.getElementById('btn-dinein').classList.remove('active');
        document.getElementById('table-number-group').classList.add('hidden');
        document.getElementById('phone-number-group').classList.remove('hidden');
        document.getElementById('cutlery-section').classList.remove('hidden');
    });

    // Payment method toggle
    document.getElementById('btn-cash').addEventListener('click', () => {
        paymentMethod = 'cash';
        document.getElementById('btn-cash').classList.add('active');
        document.getElementById('btn-gcash').classList.remove('active');
        document.getElementById('cash-info').classList.remove('hidden');
        document.getElementById('gcash-info').classList.add('hidden');
        updatePlaceOrderState();
    });

    document.getElementById('btn-gcash').addEventListener('click', () => {
        paymentMethod = 'gcash';
        document.getElementById('btn-gcash').classList.add('active');
        document.getElementById('btn-cash').classList.remove('active');
        document.getElementById('gcash-info').classList.remove('hidden');
        document.getElementById('cash-info').classList.add('hidden');
        updatePlaceOrderState();
    });

    document.getElementById('gcash-ref').addEventListener('input', updatePlaceOrderState);

    // Cutlery toggle
    document.getElementById('btn-no-cutlery').addEventListener('click', () => {
        cutleryPreference = 'none';
        document.getElementById('btn-no-cutlery').classList.add('active');
        document.getElementById('btn-with-cutlery').classList.remove('active');
    });

    document.getElementById('btn-with-cutlery').addEventListener('click', () => {
        cutleryPreference = 'with';
        document.getElementById('btn-with-cutlery').classList.add('active');
        document.getElementById('btn-no-cutlery').classList.remove('active');
    });

    // Modal actions
    elements.closeModalBtn.addEventListener('click', closeEditModal);
    elements.modalOverlay.addEventListener('click', closeEditModal);

    elements.qtyDecreaseBtn.addEventListener('click', () => updateEditQuantity(-1));
    elements.qtyIncreaseBtn.addEventListener('click', () => updateEditQuantity(1));

    elements.removeItemBtn.addEventListener('click', removeItemFromModal);
    elements.saveChangesBtn.addEventListener('click', saveEditChanges);

    // Detail modal actions
    elements.detailCloseBtn.addEventListener('click', closeItemDetail);
    elements.detailOverlay.addEventListener('click', closeItemDetail);
    elements.detailAddBtn.addEventListener('click', () => {
        if (!detailItemId) return;

        const item = menuItems.find(m => String(m.id) === String(detailItemId));
        if (!item) return;

        const hasVariants = Array.isArray(item.variants) && item.variants.length > 0;

        if (hasVariants) {
            // Validate all required groups have a selection
            const missing = item.variants.some((group, gi) =>
                group.required && detailSelectedVariants[gi] === undefined
            );
            if (missing) {
                alert('Please make all required selections before adding to cart.');
                return;
            }

            const price = calcDetailPrice(item);
            const variantParts = item.variants.map((group, gi) => {
                const oi = detailSelectedVariants[gi];
                return oi !== undefined ? group.options[oi].label : null;
            }).filter(Boolean);
            const variantLabel = variantParts.join(', ');
            const variantSig = variantParts.join(',');

            addVariantItemToCart(detailItemId, price, variantLabel, variantSig);
        } else {
            addToCart(detailItemId);
        }

        closeItemDetail();
    });
}

// Start the app
init();
