const { PDFParse } = require('pdf-parse');

try {
  PDFParse.setWorker();
} catch (e) {
  // worker opcional
}

let input = '';
process.stdin.on('data', (chunk) => {
  input += chunk;
});

process.stdin.on('end', async () => {
  try {
    const buffer = Buffer.from(input, 'base64');
    const parser = new PDFParse({ data: buffer, verbosity: 0 });
    const textResult = await parser.getText();
    await parser.destroy();
    console.log(JSON.stringify({ ok: true, texto: textResult.text || '' }));
  } catch (err) {
    console.log(JSON.stringify({ ok: false, error: err.message || 'Error desconocido al procesar PDF' }));
  }
});

process.stdin.resume();
