from flask import Flask, render_template, request, jsonify
import yfinance as yf
import random

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')


# ======== Kalkulator Logika ========
@app.route('/api/calc', methods=['POST'])
def calc():
    data = request.json or {}
    op = data.get('op')
    a = data.get('a')
    b = data.get('b')

    try:
        a = int(a)
        b = int(b)
    except Exception:
        return jsonify({'ok': False, 'error': 'A dan B harus berupa angka'}), 400

    if op == 'and':
        res = a & b
    elif op == 'or':
        res = a | b
    elif op == 'xor':
        res = a ^ b
    else:
        return jsonify({'ok': False, 'error': 'Operator tidak dikenali'}), 400

    return jsonify({'ok': True, 'result': res})


# ======== Prediksi Kata (Acak) ========
@app.route('/api/predict_word', methods=['POST'])
def predict_word():
    data = request.json or {}
    text = data.get('text', '').strip()
    last = text.split()[-1] if text else "halo"

    # daftar kata acak yang bisa dipilih
    next_words = [
        "keren", "hebat", "pintar", "cerdas", "luar biasa",
        "mantap", "unik", "bagus", "mengagumkan", "menarik", "top banget"
    ]
    predicted_word = random.choice(next_words)

    return jsonify({
        'ok': True,
        'input': text,
        'prediction': f"{last} {predicted_word}"
    })


# ======== Prediksi Harga Saham (REAL DATA) ========
@app.route('/api/predict_stock', methods=['POST'])
def predict_stock():
    data = request.json or {}
    symbol = data.get('symbol', '').strip().upper()

    if not symbol:
        return jsonify({'ok': False, 'error': 'Symbol saham tidak boleh kosong'}), 400

    try:
        # Tambahkan .JK jika belum ada (untuk saham Indonesia)
        if not symbol.endswith('.JK'):
            symbol = symbol + '.JK'

        stock = yf.Ticker(symbol)
        hist = stock.history(period="5d")  # ambil data 5 hari terakhir

        if hist.empty:
            return jsonify({'ok': False, 'error': f'Tidak ada data untuk {symbol}'}), 404

        last_price = round(hist['Close'].iloc[-1], 2)
        avg_price = round(hist['Close'].mean(), 2)

        message = f"Harga terakhir {symbol}: Rp{last_price} (rata-rata 5 hari: Rp{avg_price})"
        return jsonify({
            'ok': True,
            'symbol': symbol,
            'last_price': last_price,
            'avg_price': avg_price,
            'message': message
        })

    except Exception as e:
        return jsonify({'ok': False, 'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)