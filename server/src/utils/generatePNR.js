function generatePNR() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ123456789';
  let pnr = 'NX';
  for (let i = 0; i < 4; i++) {
    pnr += chars[Math.floor(Math.random() * chars.length)];
  }
  return pnr;
}

module.exports = generatePNR;
