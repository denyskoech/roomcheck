# Occupancy timeline

If a sensor misses two intervals, should a report count those as empty? Try switching **No data** to **In use** and watch both percentages change.

Every interval is 15 minutes. Six of eight readings are valid, so coverage is 75%. Three of the six valid readings show people in the room, so observed occupancy is 50%. Without any readings, occupancy is unknown.

## Run

Use Node 22 or newer in this folder.

```sh
npm ci
npm test
npm start
```

Open http://127.0.0.1:8080. The build runs the TypeScript checker. The tests cover the calculations, invalid readings, the initial React view and all 6,561 combinations of the eight slots.

[Calculations](src/occupancy.ts) · [React view](src/Timeline.tsx) · [Tests](test/occupancy.test.ts)

This experiment uses fictional samples of equal duration. It does not estimate activity during gaps.
