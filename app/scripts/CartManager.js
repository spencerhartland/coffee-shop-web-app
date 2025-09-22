const nameField = document.getElementById("name-field")
const cartTitle = document.getElementById("cart-title")
const cartElement = document.getElementById("cart")
const placeOrderButton = document.getElementById("place-order-button")
const orderForm = document.getElementById("order-form")
const orderStatusElement = document.getElementById("order-status")

let cart = []

cartTitle.innerText = "Order"
nameField.addEventListener("change", function() {
    let customerName = nameField.value
    if(customerName == "") {
        cartTitle.innerText = "Order"
    } else {
        cartTitle.innerText = "Order for " + customerName
    }
})

orderForm.addEventListener("submit", function(event) {
    event.preventDefault()
    submitOrder()
})

async function submitOrder() {
    // Get customer name
    let customerName = nameField.value
    let order = {
        customer: customerName,
        items: cart
    }

    let response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
    })

    orderForm.style.display = "none"
    if(response.ok) {
        orderStatusElement.innerHTML = `
            <h1>Submitted!</h1>
            <h2>Order for ${customerName}</h2>
            <p id="thank-you-text">Thank you! If you're reading this, we've got your order. We'll have your items ready as soon as we can.</p>
            <div id="tip-button-container">
                <a href="https://venmo.com/u/taybabyyy25" class="simple-button">Tip Your Barista</a>
            </div>
            <p id="refresh-note">Refreshing this page will begin a new order. Your current order will still be completed.</p>
        `
    } else {
        orderStatusElement.innerHTML = "<p>There was a problem submitting your order. Please refresh the page and try again.</p>"
    }
}

function addItem(name, itemType) {
    const id = Date.now() + Math.random()
    cart.push({ id, name: name, itemType: itemType, milk: "Oat milk", sweetness: "100%", coldFoam: (name === "The Tay" ? "Yes" : "No") })
    renderCart()
}

function updateDrink(id) {
    const milk = document.querySelector(`input[name="milk-${id}"]:checked`)?.value
    const sweetness = document.querySelector(`input[name="sweetness-${id}"]:checked`)?.value
    const coldFoam = document.querySelector(`input[name="coldfoam-${id}"]:checked`)?.value

    const drink = cart.find(d => d.id === id)
    if (drink) {
        if (milk !== undefined) drink.milk = milk
        if (sweetness !== undefined) drink.sweetness = sweetness
        if (coldFoam !== undefined) drink.coldFoam = coldFoam
    }
}

function removeItem(id) {
    cart = cart.filter(drink => drink.id != id)
    renderCart()
}

function renderCart() {
    cartElement.innerHTML = ""

    cart.forEach(item => {
        const cartItem = document.createElement('div')
        cartItem.className = 'cart-item'
        cartItem.innerHTML = `
        ${item.itemType === "food" ? `
        <div class="cart-item-row">
            <h1>${item.name}</h1>
            <button class="simple-button" type="button" onclick="removeItem(${item.id})">- Remove from Order</button>
        </div>
        ` : `
        <h1>${item.name}</h1>
        ${item.name === "The Milo" ? "" : `
            <h2>Milk Type</h2>
            <div class="cart-item-option-group">
                <input type="radio" name="milk-${item.id}" value="Oat milk" checked onclick="updateDrink(${item.id})">
                <label>Oat milk</label>
                <input type="radio" name="milk-${item.id}" value="Cow\'s milk" onclick="updateDrink(${item.id})">
                <label>Cow's milk</label>
            </div>
        `}
        <h2>Sweetness</h2>
        <div class="cart-item-option-group">
            <input type="radio" name="sweetness-${item.id}" value="100%" checked onclick="updateDrink(${item.id})">
            <label>100%</label>
            <input type="radio" name="sweetness-${item.id}" value="50%" onclick="updateDrink(${item.id})">
            <label>50%</label>
            <input type="radio" name="sweetness-${item.id}" value="25%" onclick="updateDrink(${item.id})">
            <label>25%</label>
        </div>
        <h2>Cold Foam</h2>
        <div class="cart-item-row">
            <div class="cart-item-option-group">
                <input type="radio" name="coldfoam-${item.id}" value="Yes" ${item.name == "The Tay" ? "checked" : ""} onclick="updateDrink(${item.id})">
                <label>Yes</label>
                <input type="radio" name="coldfoam-${item.id}" value="No" ${item.name == "The Tay" ? "" : "checked"} onclick="updateDrink(${item.id})">
                <label>No</label>
            </div>
            <button class="simple-button" type="button" onclick="removeItem(${item.id})">- Remove from Order</button>
        </div>
        `}
        `
        cartElement.appendChild(cartItem)
    })

    if(cart.length === 0) {
        placeOrderButton.style.display = "none"
        cartElement.innerHTML = `
        <label id="cart-placeholder">Add items from the menu above to complete your order.</label>
        `
    } else {
        placeOrderButton.style.display = "block"
    }
}

renderCart()