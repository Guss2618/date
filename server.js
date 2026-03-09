const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'respostas.json');

app.use(express.json());
app.use(express.static(__dirname));

function readRespostas() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

function saveResposta(obj) {
  const list = readRespostas();
  list.push({ ...obj, id: list.length + 1 });
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}

app.post('/api/resposta', function (req, res) {
  try {
    saveResposta(req.body);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e.message) });
  }
});

app.get('/api/respostas', function (req, res) {
  try {
    const list = readRespostas();
    res.json(list);
  } catch (e) {
    res.status(500).json({ error: String(e.message) });
  }
});

app.get('/info', function (req, res) {
  res.sendFile(path.join(__dirname, 'info.html'));
});

function iniciar(porta) {
  const server = app.listen(porta, function () {
    console.log('Servidor em http://localhost:' + server.address().port);
    console.log('Página de respostas: http://localhost:' + server.address().port + '/info');
  });
  server.on('error', function (e) {
    if (e.code === 'EADDRINUSE' && porta < 3010) {
      console.log('Porta ' + porta + ' em uso, tentando ' + (porta + 1) + '...');
      iniciar(porta + 1);
    } else {
      throw e;
    }
  });
}
iniciar(Number(process.env.PORT) || 3000);
