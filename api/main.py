from flask import Flask, request, jsonify
from flask_socketio import SocketIO, emit
from datetime import datetime, timezone

app = Flask(__name__)
app.config['SECRET_KEY'] = "GG4vWRc10jtSwvf"
socketio = SocketIO(app, cors_allowed_origins="*")

orders = []

@app.route("/api/order", methods=["POST"])
def create_order():
    data = request.json
    if not data or "customer" not in data or "items" not in data:
        return jsonify({"error": "Invalid order"}), 400

    order = {
        "id": len(orders) + 1,
        "customer": data["customer"],
        "items": data["items"],
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
    orders.append(order)
    
    socketio.emit("order", order)

    return jsonify({"message": "Order received", "orderId": order["id"]}), 201

# Socket IO handlers
@socketio.on("connect")
def handle_connect():
    print("Connected!")
    emit("orders", orders)

@socketio.on("remove_order")
def handle_remove_order(id):
    global orders
    try:
        id = int(id)
    except (ValueError, TypeError):
        print("Invalid order ID, unable to remove order.")
        return
    orders = [order for order in orders if order["id"] != id]
    emit("order_removed", id)

@socketio.on("disconnect")
def handle_disconnect():
    print("Disconnected!")

if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5000)
