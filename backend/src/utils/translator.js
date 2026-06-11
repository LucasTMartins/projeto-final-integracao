// EIP: Message Translator — converte pedido entre JSON e XML
const { Builder, parseStringPromise } = require('xml2js');

function jsonParaXml(pedidoObj) {
  const builder = new Builder({
    rootName: 'pedido',
    xmldec: { version: '1.0', encoding: 'UTF-8' },
  });
  return builder.buildObject(pedidoObj);
}

async function xmlParaJson(xmlString) {
  const resultado = await parseStringPromise(xmlString, { explicitArray: false });
  return resultado.pedido;
}

module.exports = { jsonParaXml, xmlParaJson };
