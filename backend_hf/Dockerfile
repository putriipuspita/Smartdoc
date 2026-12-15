FROM python:3.11-slim

# Instalasi Pustaka Sistem Dasar
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    git \
    && rm -rf /var/lib/apt/lists/*

# Konfigurasi Pengguna Non-Root Sesuai Standar Hugging Face Spaces
RUN useradd -m -u 1000 user
WORKDIR /app

# Instalasi PyTorch Versi CPU yang Ringan dan Cepat
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu

# Instalasi Dependensi Aplikasi SmartDoc
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Penyalinan Kode Server dan Persiapan Direktori Penyimpanan
COPY app.py .
RUN mkdir -p /app/data/unggahan /app/data/chroma_db /app/cache && \
    chown -R user:user /app

USER user

ENV HOME=/home/user
ENV HF_HOME=/app/cache
ENV SENTENCE_TRANSFORMERS_HOME=/app/cache
ENV PYTHONUNBUFFERED=1

EXPOSE 7860

CMD ["uvicorn", "app:aplikasi", "--host", "0.0.0.0", "--port", "7860"]
