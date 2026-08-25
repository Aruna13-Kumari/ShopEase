const shopNowBtn = document.getElementById("shopNowBtn");
const productContainer = document.getElementById("products");
const searchInput = document.querySelector("header input");
let allProducts = [];
let currentCategory = "all";
let currentSearch = "";
const categoryButtons = document.querySelectorAll("nav button");
const sortSelect = document.getElementById("sort");
let currentSort = "default";
let cart = JSON.parse(localStorage.getItem("cart")) || [];
const cartBtn = document.getElementById("cartBtn");
const cartSection = document.getElementById("cartSection");
const closeCart = document.getElementById("closeCart");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const cartNotification =
    document.getElementById("cartNotification");


function displayProducts(products) {

    productContainer.innerHTML = "";
    if (products.length === 0) {

        productContainer.innerHTML = `
            <p class="no-products">
                No products found.
            </p>
        `;

        return;
    }

    products.forEach(product => {

        productContainer.innerHTML += `
            <div class="product-card">

                <img src="${product.image}" alt="${product.title}">

                <h3>${product.title}</h3>

                <p>$${product.price}</p>

                <button class="add-to-cart" data-id="${product.id}">
                    Add to Cart
                </button>

            </div>
        `;

    });

    const addToCartButtons = document.querySelectorAll(".add-to-cart");

    addToCartButtons.forEach(button => {

        button.addEventListener("click", () => {

            const productId = Number(button.dataset.id);

            const product = allProducts.find(
                product => product.id === productId
            );

            addToCart(product);

        });

    });
}


function filterProducts() {

    let filteredProducts = [...allProducts];

    if (currentCategory !== "all") {

        if (currentCategory === "clothing") {

            filteredProducts = filteredProducts.filter(product =>
                product.category === "men's clothing" ||
                product.category === "women's clothing"
            );

        } else if (currentCategory === "jewellery") {

            filteredProducts = filteredProducts.filter(product =>
                product.category === "jewelery"
            );

        } else {

            filteredProducts = filteredProducts.filter(product =>
                product.category === currentCategory
            );

        }
    }

    if (currentSearch !== "") {

        filteredProducts = filteredProducts.filter(product =>
            product.title.toLowerCase().includes(currentSearch)
        );

    }

    if (currentSort === "price-low") {

        filteredProducts.sort((a, b) => a.price - b.price);

    } else if (currentSort === "price-high") {

        filteredProducts.sort((a, b) => b.price - a.price);

    } else if (currentSort === "name-az") {

        filteredProducts.sort((a, b) =>
            a.title.localeCompare(b.title)
        );

    } else if (currentSort === "name-za") {

        filteredProducts.sort((a, b) =>
            b.title.localeCompare(a.title)
        );

    }

    displayProducts(filteredProducts);
}

sortSelect.addEventListener("change", () => {

    currentSort = sortSelect.value;

    filterProducts();

});

productContainer.innerHTML = `
    <p class="loading-message">
        Loading products...
    </p>
`;

fetch("https://fakestoreapi.com/products")
    .then(response => {
        if(!response.ok){
        throw new Error("Failed to fetch products");
    }
    return response.json();
    })
    .then(products => {
        allProducts = products;
        displayProducts(products);
    })
    .catch(error => {
    console.error("Error fetching products:", error);

    productContainer.innerHTML = `
        <p>Unable to load products. Please try again later.</p>
    `;
});


searchInput.addEventListener("input", () => {
       currentSearch = searchInput.value.toLowerCase();
       filterProducts();
});


categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentCategory = button.textContent.toLowerCase();
        filterProducts();
     });
});


function updateCartCount() {
    const cartCount = document.getElementById("cartCount");

    const totalItems = cart.reduce((total, product) => {
        return total + product.quantity;
    }, 0);

    cartCount.textContent = totalItems;
}

function addToCart(product) {

    const existingProduct = cart.find(
        item => item.id === product.id
    );

    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({
            ...product,
            quantity: 1
        });

    }

    saveCart();

    updateCartCount();

    showCartNotification();

}
function saveCart() {

    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );

}

function showCartNotification() {

    cartNotification.classList.add("show");

    setTimeout(() => {

        cartNotification.classList.remove("show");

    }, 2000);

}

function displayCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p>Your cart is empty.</p>
        `;

        cartTotal.textContent = "0.00";

        return;
    }

    cart.forEach(product => {

        cartItems.innerHTML += `
            <div class="cart-item">

                <img
                    src="${product.image}"
                    alt="${product.title}"
                >

                <div class="cart-item-info">

                    <h3>${product.title}</h3>

                    <p>$${product.price}</p>

                </div>

                <div class="quantity-controls">

                    <button
                        class="decrease-btn"
                        data-id="${product.id}"
                    >
                        -
                    </button>

                    <span>
                        ${product.quantity}
                    </span>

                    <button
                        class="increase-btn"
                        data-id="${product.id}"
                    >
                        +
                    </button>

                </div>

                <button
                    class="remove-btn"
                    data-id="${product.id}"
                >
                    Remove
                </button>

            </div>
        `;

    });

    calculateCartTotal();

    addCartButtonEvents();

}

function calculateCartTotal() {

    const total = cart.reduce(
        (sum, product) => {

            return sum + (
                product.price * product.quantity
            );

        },
        0
    );

    cartTotal.textContent = total.toFixed(2);

}

function addCartButtonEvents() {

    const increaseButtons =
        document.querySelectorAll(".increase-btn");

    const decreaseButtons =
        document.querySelectorAll(".decrease-btn");

    const removeButtons =
        document.querySelectorAll(".remove-btn");


    increaseButtons.forEach(button => {

        button.addEventListener("click", () => {

            const productId =
                Number(button.dataset.id);

            const product = cart.find(
                item => item.id === productId
            );

            product.quantity++;

            saveCart();

            displayCart();

            updateCartCount();

        });

    });


    decreaseButtons.forEach(button => {

        button.addEventListener("click", () => {

            const productId =
                Number(button.dataset.id);

            const product = cart.find(
                item => item.id === productId
            );

            if (product.quantity > 1) {

                product.quantity--;

            } else {

                cart = cart.filter(
                    item => item.id !== productId
                );

            }

            saveCart();

            displayCart();

            updateCartCount();

        });

    });


    removeButtons.forEach(button => {

        button.addEventListener("click", () => {

            const productId =
                Number(button.dataset.id);

            cart = cart.filter(
                item => item.id !== productId
            );

            saveCart();

            displayCart();

            updateCartCount();

        });

    });

}

cartBtn.addEventListener("click", () => {

    cartSection.style.display = "block";

    displayCart();

    cartSection.scrollIntoView({
        behavior: "smooth"
    });

});

closeCart.addEventListener("click", () => {

    cartSection.style.display = "none";

});

checkoutBtn.addEventListener("click", () => {

    if (cart.length === 0) {

        alert("Your cart is empty!");

        return;

    }

    alert("Checkout feature coming soon!");

});

updateCartCount();

shopNowBtn.addEventListener("click", () => {

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });

});
