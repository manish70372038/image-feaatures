from flask import Flask, request, jsonify, render_template
from extractor import extract_features
import os

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/extract', methods=['POST'])
def extract():
    if 'image' not in request.files:
        return jsonify({'error': 'Image not Found'}), 400

    file = request.files['image']

    if file.filename == '':
        return jsonify({'error': 'File select nahi ki'}), 400

    result, error = extract_features(file)

    if error:
        return jsonify({'error': error}), 500

    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True)