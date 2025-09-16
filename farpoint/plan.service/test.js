// inStr='{"user":"ids","password":"KOSPOids123","host":"10.130.7.27","port":1512,"database":"ORAEPNID"}';
// deStr='eyJ1c2VyIjoiaWRzIiwicGFzc3dvcmQiOiJLT1NQT2lkczEyMyIsImhvc3QiOiIxMC4xMzAuNy4yNyIsInBvcnQiOjE1MTIsImRhdGFiYXNlIjoiT1JBRVBOSUQifQ==';
// // const str='hello'
// const inCode = Buffer.from(str,'binary').toString('base64');
// console.log(inCode);
// const deCode =Buffer.from(inCode,'base64').toString('binary');
// console.log(deCode);

console.log(JSON.parse(Buffer.from('eyJ1c2VyIjoiaWRzIiwicGFzc3dvcmQiOiJLT1NQT2lkczEyMyIsImhvc3QiOiIxMC4xMzAuNy4yNyIsInBvcnQiOjE1MTIsImRhdGFiYXNlIjoiT1JBRVBOSUQifQ==','base64').toString('binary')))

KOSPO_DB_CFG='{"user":"ids","password":"KOSPOids123","host":"10.130.7.27","port":1512,"database":"ORAEPNID"}'

console.log(KOSPO_DB_CFG)