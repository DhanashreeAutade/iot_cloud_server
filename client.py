import socket
import json
import random
import time

SERVER_IP = "YOUR_EC2_PUBLIC_IP"  # change this after deployment
PORT = 5000

sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.connect((SERVER_IP, PORT))

while True:
    data = {
        "device_id": "iot_sim_01",
        "temperature": round(random.uniform(20, 30), 2),
        "humidity": round(random.uniform(40, 60), 2)
    }

    message = json.dumps(data) + "\n"
    sock.send(message.encode())

    resp = sock.recv(1024).decode().strip()
    print("Server response:", resp)

    time.sleep(5)
