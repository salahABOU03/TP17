const fs = require('fs');
const convert = require('xml-js');
const protobuf = require('protobufjs');

// Employee data
const employees = {
  employee: [
    { id: 1, name: 'Alice', salary: 50000 },
    { id: 2, name: 'Bob', salary: 60000 },
    { id: 3, name: 'Charlie', salary: 55000 },
    { id: 4, name: 'Diana', salary: 65000 },
    { id: 5, name: 'Eve', salary: 70000 }
  ]
};

// Load Protobuf schema
const root = protobuf.loadSync('employee.proto');
const Employees = root.lookupType('Employees');

// ---------- JSON : encodage ----------
console.time('JSON encode');
let jsonData = JSON.stringify(employees, null, 2);
console.timeEnd('JSON encode');

// Save JSON to file
fs.writeFileSync('employees.json', jsonData);

// ---------- JSON : décodage ----------
console.time('JSON decode');
let jsonDecoded = JSON.parse(jsonData);
console.timeEnd('JSON decode');

// ---------- XML : encodage ----------
console.time('XML encode');
let xmlData = "<root>\n" + convert.json2xml(employees, { compact: true, spaces: 2 }) + "\n</root>";
console.timeEnd('XML encode');

// Save XML to file
fs.writeFileSync('employees.xml', xmlData);

// ---------- XML : décodage ----------
console.time('XML decode');
// Conversion XML -> JSON (texte) -> objet JS
let xmlJson = convert.xml2json(xmlData, { compact: true });
let xmlDecoded = JSON.parse(xmlJson);
console.timeEnd('XML decode');

// ---------- Protobuf : encodage ----------
console.time('Protobuf encode');
let message = Employees.create(employees);
let buffer = Employees.encode(message).finish();
console.timeEnd('Protobuf encode');

// Save Protobuf to file
fs.writeFileSync('employees.pb', buffer);

// ---------- Protobuf : décodage ----------
console.time('Protobuf decode');
let decodedMessage = Employees.decode(buffer);
// Optionnel : conversion vers objet JS "classique"
let protoDecoded = Employees.toObject(decodedMessage);
console.timeEnd('Protobuf decode');

// Compare file sizes
const jsonSize = fs.statSync('employees.json').size;
const xmlSize = fs.statSync('employees.xml').size;
const pbSize = fs.statSync('employees.pb').size;

console.log(`\nFile sizes:`);
console.log(`JSON: ${jsonSize} bytes`);
console.log(`XML: ${xmlSize} bytes`);
console.log(`Protobuf: ${pbSize} bytes`);

console.log(`\nCompression ratios (compared to JSON):`);
console.log(`XML: ${(xmlSize / jsonSize * 100).toFixed(2)}%`);
console.log(`Protobuf: ${(pbSize / jsonSize * 100).toFixed(2)}%`);
