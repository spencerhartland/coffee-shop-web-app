FROM python:3.13-slim

WORKDIR /app

RUN pip install flask
RUN pip install flask-socketio
RUN pip install eventlet

COPY . .

EXPOSE 5000

CMD ["python", "-u", "main.py"]