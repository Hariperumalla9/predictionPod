import websocket

WS_URL = "wss://predictpodapi.halcyontek.com/ws"

def on_open(ws):
    print("CONNECTED ✅")
    ws.send('{"type":"ping"}')

def on_message(ws, message):
    print("MESSAGE:", message)
    ws.close()

def on_error(ws, error):
    print("ERROR ❌:", error)

def on_close(ws):
    print("CLOSED")

ws = websocket.WebSocketApp(
    WS_URL,
    on_open=on_open,
    on_message=on_message,
    on_error=on_error,
    on_close=on_close
)

ws.run_forever()
