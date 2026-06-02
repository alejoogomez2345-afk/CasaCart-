"""
Servidor de la Calculadora de Casita
Corre con: python servidor.py
Abre en:   http://localhost:8080
"""

import math, json
from http.server import HTTPServer, SimpleHTTPRequestHandler

# Logica de calculo
def calcular(L1, L2, h, ht, piso=True, cielo=False):
    ap = round(math.sqrt((L2 / 2) ** 2 + ht ** 2), 2)

    piezas = {
        "Pared larga (x2)":     {"dim": f"{L1} x {h} cm",       "area": round(2 * L1 * h, 2)},
        "Pared angosta (x2)":   {"dim": f"{L2} x {h} cm",       "area": round(2 * L2 * h, 2)},
        "Triangulo techo (x2)": {"dim": f"base {L2}, h {ht} cm","area": round(L2 * ht, 2)},
        "Cara inclinada (x2)":  {"dim": f"{L1} x {ap} cm",      "area": round(2 * L1 * ap, 2)},
        "Piso":                 {"dim": f"{L1} x {L2} cm",       "area": round(L1 * L2, 2) if piso  else 0},
        "Cielo raso":           {"dim": f"{L1} x {L2} cm",       "area": round(L1 * L2, 2) if cielo else 0},
    }

    return {
        "apotema": ap,
        "piezas":  piezas,
        "total":   round(sum(v["area"] for v in piezas.values()), 2),
    }

# Servidor HTTP simple
class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

    def do_POST(self):
        if self.path == "/calcular":
            data   = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            result = calcular(**data)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(result).encode())

if __name__ == "__main__":
    print("Abre http://localhost:8080 en tu navegador")
    HTTPServer(("", 8080), Handler).serve_forever()
