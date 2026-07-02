const { Seat, SeatClass } = require('../models');

// Splits an aircraft's seats across classes (by % of total) and lays
// them out in 6-across rows (A-F, aisle between C and D). This keeps
// every aircraft's seat map internally consistent and bookable.
const CLASS_DISTRIBUTION = [
  { code: 'BUS', percent: 0.10 },
  { code: 'PEC', percent: 0.20 },
  { code: 'ECO', percent: 0.70 },
];

const COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F'];
const WINDOW_COLS = new Set(['A', 'F']);
const AISLE_COLS = new Set(['C', 'D']);

async function generateSeatsForAircraft(aircraftId, totalSeats) {
  const classes = await SeatClass.findAll();
  const classByCode = Object.fromEntries(classes.map((c) => [c.class_code, c]));

  let remaining = totalSeats;
  const counts = CLASS_DISTRIBUTION.map((d, idx) => {
    const isLast = idx === CLASS_DISTRIBUTION.length - 1;
    const count = isLast ? remaining : Math.max(6, Math.round(totalSeats * d.percent / 6) * 6);
    remaining -= count;
    return { code: d.code, count: Math.max(count, 0) };
  });

  let rowNumber = 1;
  const seatsToCreate = [];

  for (const { code, count } of counts) {
    const seatClass = classByCode[code];
    if (!seatClass || count <= 0) continue;
    const rowsNeeded = Math.ceil(count / COLUMNS.length);
    let seatsLeftInClass = count;

    for (let r = 0; r < rowsNeeded; r++) {
      for (const col of COLUMNS) {
        if (seatsLeftInClass <= 0) break;
        seatsToCreate.push({
          aircraft_id: aircraftId,
          class_id: seatClass.class_id,
          seat_number: `${rowNumber}${col}`,
          seat_row: String(rowNumber),
          seat_column: col,
          is_window: WINDOW_COLS.has(col),
          is_aisle: AISLE_COLS.has(col),
          is_emergency_exit: rowNumber === 1,
        });
        seatsLeftInClass -= 1;
      }
      rowNumber += 1;
    }
  }

  if (seatsToCreate.length > 0) {
    await Seat.bulkCreate(seatsToCreate);
  }
  return seatsToCreate.length;
}

module.exports = { generateSeatsForAircraft };
