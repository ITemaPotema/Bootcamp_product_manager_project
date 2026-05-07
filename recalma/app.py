from flask import Flask, render_template

app = Flask(__name__)

# Маршрут для главной страницы
@app.route('/')
def home():
    # Flask автоматически ищет файлы в папке 'templates'
    return render_template('index.html')

if __name__ == '__main__':
    # Запускаем сервер на всех интерфейсах (0.0.0.0) и на порту 4646
    app.run(host='0.0.0.0', port=4646, debug=True)