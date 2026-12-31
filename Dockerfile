FROM python:3.12-slim

WORKDIR /app

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

COPY server.py ./
COPY index.html ./
COPY assets/ ./assets/
COPY chapters/ ./chapters/
COPY books/ ./books/

EXPOSE 8080

CMD ["python3", "server.py"]
