
const PRODUCT_CATALOG = {
  unbranded: {
    id: 'unbranded',
    name: 'Rizz Magnet — Unbranded',
    price: 4990
  },

  personalised: {
    id: 'personalised',
    name: 'Rizz Magnet — Personalised',
    price: 6990
  }
};


const CART_STORAGE_KEY = 'rizz-magnet-cart-v1';

let cart = [];

try {
  cart = JSON.parse(
    localStorage.getItem(CART_STORAGE_KEY) || '[]'
  );
} catch {
  cart = [];
}


const basketButton =
  document.getElementById('basketButton');

const basketCount =
  document.getElementById('basketCount');

const cartDrawer =
  document.getElementById('cartDrawer');

const cartBackdrop =
  document.getElementById('cartBackdrop');

const cartClose =
  document.getElementById('cartClose');

const cartItems =
  document.getElementById('cartItems');

const cartEmpty =
  document.getElementById('cartEmpty');

const cartFooter =
  document.getElementById('cartFooter');

const cartSubtotal =
  document.getElementById('cartSubtotal');

const checkoutButton =
  document.getElementById('checkoutButton');

const checkoutModal =
  document.getElementById('checkoutModal');

const checkoutClose =
  document.getElementById('checkoutClose');

const checkoutLoading =
  document.getElementById('checkoutLoading');

const checkoutMount =
  document.getElementById('checkout');


let embeddedCheckout = null;
let editingPersonalisedIndex = null;

const personalisedAddButton =
  document.getElementById('personalisedAddButton');


function money(pence) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP'
  }).format(pence / 100);
}


function saveCart() {
  localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify(cart)
  );

  renderCart();
}


function itemKey(item) {
  return item.productId === 'personalised'
    ? `${item.productId}:${item.personalisation}`
    : item.productId;
}


function resetPersonalisedButton() {

  editingPersonalisedIndex = null;

  if (personalisedAddButton) {
    personalisedAddButton.textContent =
      'Add personalised — £69.90';
  }
}


function addToCart(productId) {

  const product =
    PRODUCT_CATALOG[productId];

  if (!product) return;

  let personalisation = '';

  if (productId === 'personalised') {

    const input =
      document.getElementById('nameInput');

    personalisation =
      (input?.value || '')
        .trim()
        .toUpperCase()
        .slice(0, 18);

    if (
      !personalisation ||
      personalisation === 'YOUR BARBER'
    ) {

      document
        .getElementById('personalise')
        ?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });

      if (input) {
        input.focus();

        input.classList.add(
          'input-attention'
        );

        setTimeout(() => {
          input.classList.remove(
            'input-attention'
          );
        }, 1400);
      }

      return;
    }


    // Updating a personalised item already in basket
    if (
      editingPersonalisedIndex !== null &&
      cart[editingPersonalisedIndex]
    ) {

      cart[editingPersonalisedIndex].personalisation =
        personalisation;

      saveCart();
      resetPersonalisedButton();
      openCart();

      return;
    }
  }


  const newItem = {
    productId,
    personalisation,
    quantity: 1
  };

  const key =
    itemKey(newItem);

  const existing =
    cart.find(
      item => itemKey(item) === key
    );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push(newItem);
  }

  saveCart();
  resetPersonalisedButton();
  openCart();
}

function changeQuantity(index, amount) {

  if (!cart[index]) return;

  cart[index].quantity += amount;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  saveCart();
}


function editPersonalisation(index) {

  const item = cart[index];

  if (
    !item ||
    item.productId !== 'personalised'
  ) {
    return;
  }

  editingPersonalisedIndex = index;

  const input =
    document.getElementById('nameInput');

  if (input) {
    input.value =
      item.personalisation || '';

    input.dispatchEvent(
      new Event('input', {
        bubbles: true
      })
    );
  }

  if (personalisedAddButton) {
    personalisedAddButton.textContent =
      'Update personalised — £69.90';
  }

  closeCart();

  setTimeout(() => {

    document
      .getElementById('personalise')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });

    setTimeout(() => {
      input?.focus();
      input?.select();
    }, 450);

  }, 100);
}


function removeItem(index) {

  cart.splice(index, 1);

  saveCart();
}


function renderCart() {

  const totalQty =
    cart.reduce(
      (sum, item) =>
        sum + item.quantity,
      0
    );


  if (basketCount) {
    basketCount.textContent =
      totalQty;

    basketCount.classList.toggle(
      'is-empty',
      totalQty === 0
    );
  }


  if (!cartItems) return;


  cartItems.innerHTML = '';


  if (!cart.length) {

    cartEmpty.style.display =
      'flex';

    cartFooter.style.display =
      'none';

    return;
  }


  cartEmpty.style.display =
    'none';

  cartFooter.style.display =
    'block';


  let subtotal = 0;


  cart.forEach((item, index) => {

    const product =
      PRODUCT_CATALOG[item.productId];

    if (!product) return;


    subtotal +=
      product.price *
      item.quantity;


    const row =
      document.createElement('div');

    row.className =
      'cart-item';


    const option =
      item.productId === 'personalised'
        ? `<div class="personalisation-summary">
             <small>Name: ${escapeHtml(item.personalisation)}</small>
             <button type="button"
                     class="personalisation-edit"
                     data-edit-personalisation="${index}">
               Edit
             </button>
           </div>`
        : `<small>Clean unbranded top rail</small>`;


    row.innerHTML = `
      <div class="cart-item-info">
        <strong>${product.name}</strong>
        ${option}
        <span>${money(product.price)}</span>
      </div>

      <div class="cart-item-actions">

        <div class="qty-control">

          <button type="button"
                  data-cart-minus="${index}"
                  aria-label="Decrease quantity">
            −
          </button>

          <span>${item.quantity}</span>

          <button type="button"
                  data-cart-plus="${index}"
                  aria-label="Increase quantity">
            +
          </button>

        </div>

        <button class="cart-remove"
                type="button"
                data-cart-remove="${index}">
          Remove
        </button>

      </div>
    `;


    cartItems.appendChild(row);
  });


  cartSubtotal.textContent =
    money(subtotal);


  document
    .querySelectorAll(
      '[data-cart-minus]'
    )
    .forEach(button => {

      button.addEventListener(
        'click',
        () => changeQuantity(
          Number(
            button.dataset.cartMinus
          ),
          -1
        )
      );

    });


  document
    .querySelectorAll(
      '[data-cart-plus]'
    )
    .forEach(button => {

      button.addEventListener(
        'click',
        () => changeQuantity(
          Number(
            button.dataset.cartPlus
          ),
          1
        )
      );

    });


  document
    .querySelectorAll(
      '[data-edit-personalisation]'
    )
    .forEach(button => {

      button.addEventListener(
        'click',
        () => editPersonalisation(
          Number(
            button.dataset.editPersonalisation
          )
        )
      );

    });


  document
    .querySelectorAll(
      '[data-cart-remove]'
    )
    .forEach(button => {

      button.addEventListener(
        'click',
        () => removeItem(
          Number(
            button.dataset.cartRemove
          )
        )
      );

    });
}


function escapeHtml(value) {

  const div =
    document.createElement('div');

  div.textContent =
    value;

  return div.innerHTML;
}


function lockBody() {
  document.body.classList.add(
    'shop-open'
  );
}


function unlockBody() {

  if (
    !cartDrawer.classList.contains(
      'open'
    ) &&
    !checkoutModal.classList.contains(
      'open'
    )
  ) {

    document.body.classList.remove(
      'shop-open'
    );
  }
}


function openCart() {

  cartDrawer.classList.add(
    'open'
  );

  cartBackdrop.classList.add(
    'open'
  );

  cartDrawer.setAttribute(
    'aria-hidden',
    'false'
  );

  lockBody();
}


function closeCart() {

  cartDrawer.classList.remove(
    'open'
  );

  cartBackdrop.classList.remove(
    'open'
  );

  cartDrawer.setAttribute(
    'aria-hidden',
    'true'
  );

  unlockBody();
}


async function openCheckout() {

  if (!cart.length) return;


  closeCart();


  checkoutModal.classList.add(
    'open'
  );

  checkoutModal.setAttribute(
    'aria-hidden',
    'false'
  );

  lockBody();


  checkoutLoading.style.display =
    'flex';

  checkoutLoading.textContent =
    'Preparing secure payment…';

  checkoutMount.innerHTML =
    '';


  try {

    if (embeddedCheckout) {

      try {
        embeddedCheckout.destroy();
      } catch {}

      embeddedCheckout = null;
    }


    const configResponse =
      await fetch('/api/config');


    const config =
      await configResponse.json();


    if (!config.publishableKey) {

      throw new Error(
        'BarberWorld payment account has not been connected yet.'
      );
    }


    const stripe =
      Stripe(
        config.publishableKey
      );


    const checkoutCart =
      cart.map(item => ({
        productId:
          item.productId,

        quantity:
          item.quantity,

        personalisation:
          item.personalisation || ''
      }));


    const fetchClientSecret =
      async () => {

        const response =
          await fetch(
            '/api/create-checkout-session',
            {
              method: 'POST',

              headers: {
                'Content-Type':
                  'application/json'
              },

              body: JSON.stringify({
                items:
                  checkoutCart
              })
            }
          );


        const data =
          await response.json();


        if (!response.ok) {

          throw new Error(
            data.error ||
            'Unable to start checkout.'
          );
        }


        return data.clientSecret;
      };


    embeddedCheckout =
      await stripe.createEmbeddedCheckoutPage({
        fetchClientSecret
      });


    checkoutLoading.style.display =
      'none';


    embeddedCheckout.mount(
      '#checkout'
    );

  } catch (error) {

    console.error(error);

    checkoutLoading.style.display =
      'flex';

    checkoutLoading.textContent =
      error.message ||
      'Unable to load secure checkout.';
  }
}


function closeCheckout() {

  checkoutModal.classList.remove(
    'open'
  );

  checkoutModal.setAttribute(
    'aria-hidden',
    'true'
  );


  if (embeddedCheckout) {

    try {
      embeddedCheckout.destroy();
    } catch {}

    embeddedCheckout = null;
  }


  checkoutMount.innerHTML =
    '';

  unlockBody();
}


document
  .querySelectorAll(
    '[data-add-product]'
  )
  .forEach(button => {

    button.addEventListener(
      'click',
      () => addToCart(
        button.dataset.addProduct
      )
    );

  });


basketButton
  ?.addEventListener(
    'click',
    openCart
  );


cartClose
  ?.addEventListener(
    'click',
    closeCart
  );


cartBackdrop
  ?.addEventListener(
    'click',
    closeCart
  );


checkoutButton
  ?.addEventListener(
    'click',
    openCheckout
  );


checkoutClose
  ?.addEventListener(
    'click',
    closeCheckout
  );


checkoutModal
  ?.addEventListener(
    'click',
    event => {

      if (
        event.target ===
        checkoutModal
      ) {
        closeCheckout();
      }

    }
  );


document.addEventListener(
  'keydown',
  event => {

    if (event.key !== 'Escape') {
      return;
    }

    if (
      checkoutModal.classList.contains(
        'open'
      )
    ) {

      closeCheckout();

    } else {

      closeCart();
    }
  }
);


renderCart();
