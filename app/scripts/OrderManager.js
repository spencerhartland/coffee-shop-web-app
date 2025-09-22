const orderList = document.getElementById('order-list')
const statOrdersCompleted = document.getElementById('barista-stat-orders-completed')
const statAvgWait = document.getElementById('barista-stat-avg-wait')
const socket = io()

let orders = []
let completedOrders = 0
let totalTime = 0

function addOrder(order) {
    orders.push(order)
    renderOrderList()
}

function removeOrder(id) {
    // Get order
    const order = orders.find(order => order.id == id)
    // Perform calculations and update statistics
    const now = new Date()
    const orderDate = new Date(order.timestamp)
    const elapsedMs = now.getTime() - orderDate.getTime()
    const elapsedSecs = Math.floor(elapsedMs / 1000)
    completedOrders += 1
    totalTime += elapsedSecs
    const avgWait = Math.floor(totalTime / completedOrders)
    // Update statistics in UI
    statOrdersCompleted.innerText = `${completedOrders}`
    const avgWaitMinutes = Math.floor(avgWait / 60)
    const avgWaitSecs = avgWait % 60
    statAvgWait.innerText = `${avgWaitMinutes}:${avgWaitSecs.toString().padStart(2, "0")}`
    // Ask server to remove order
    socket.emit("remove_order", id)
}

function renderOrderList() {
    orderList.innerHTML = ""
    orders.forEach(order => {
        const orderDate = new Date(order.timestamp)
        const orderTimeString = orderDate.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
            timeZone: "America/Los_Angeles"
        });

        const orderListItem = document.createElement('div')
        orderListItem.className = 'order-list-item'
        orderListItem.innerHTML = `
            <h1>Order for ${order.customer}</h1>
            <div class="timestamp">${orderTimeString} PST</div>
        `
        order.items.forEach(item => {
            const menuItemListItem = document.createElement('div')
            menuItemListItem.className = "order-item"
            menuItemListItem.innerHTML = `
                <h2>${item.name}</h2>
                ${item.itemType === "food" ? "" : `
                    ${item.name === "The Milo" ? "" : `
                        <p>${item.milk}</p>
                    `}
                    <p>sweetness: ${item.sweetness}</p>
                    <p>cold foam: ${item.coldFoam}</p>
                `}
            `
            orderListItem.appendChild(menuItemListItem)
        })

        const buttonContainer = document.createElement('div')
        buttonContainer.className = "complete-order-button-container"
        buttonContainer.innerHTML = `
            <button type="button" class="simple-button" onclick="removeOrder(${order.id})">Complete Order</button>
        `
        orderListItem.appendChild(buttonContainer)
        orderList.appendChild(orderListItem)
    })
    if(orders.length > 0) {
        const listEndIndicator = document.createElement('div')
        listEndIndicator.className = "list-end-indicator"
        listEndIndicator.innerHTML = ""
        orderList.appendChild(listEndIndicator)
    }
}

socket.on("orders", (allOrders) => {
    orderList.innerHTML = ""
    allOrders.forEach(addOrder)
})

socket.on("order", (newOrder) => {
    addOrder(newOrder)
})

socket.on("order_removed", (id) => {
    orders = orders.filter(order => order.id != id)
    renderOrderList()
})