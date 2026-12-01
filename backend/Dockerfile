FROM node:22-bookworm-slim

ENV PYTHON_BIN=/usr/bin/python3 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 python3-venv \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY requirements.txt ./
RUN python3 -m venv /opt/cognito-venv \
    && /opt/cognito-venv/bin/pip install --no-cache-dir -r requirements.txt \
    && ln -sf /opt/cognito-venv/bin/python /usr/local/bin/cognito-python
ENV PYTHON_BIN=/usr/local/bin/cognito-python
COPY . .

ENV NODE_ENV=production
EXPOSE 3030
USER node
CMD ["node", "index.js"]
