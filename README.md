# Roomcheck

[**Open the demo**](https://denyskoech.github.io/roomcheck/) · [Simulate a sensor outage](https://denyskoech.github.io/roomcheck/?outage=1) · [Try a 45-minute meeting](https://denyskoech.github.io/roomcheck/?minutes=45)

Can four people use Harbor for half an hour if another meeting starts at 10:30? What if the room sensor just went offline?

Roomcheck answers both questions on a floor plan of a fictional office in Tampere. It compares recent occupancy signals with the calendar, then picks the smallest room that fits the whole meeting.

## Try it in a minute

| Change one thing | What happens | Why |
| --- | --- | --- |
| Start with 4 people and 30 minutes | Harbor fits exactly | It has four seats and the next booking starts at 10:30. |
| Switch to 45 minutes | Cloud becomes the best fit | Harbor is empty now, but the meeting would overlap the next booking. |
| Reset, then simulate a sensor outage | Harbor changes to unknown | Its last reading still says empty. The sensor is offline. |
| Keep the outage on and require a camera | Forest is the only match | Cloud has a screen but no camera. |
| Confirm a demo booking, then cancel it | The room leaves the results and returns | The booking is held only in this tab. |

Select **Show all** to read the reason for every exclusion. **Copy scenario** shares the filters and outage setting. The booking stays in your tab.

## Occupancy timeline

[React and TypeScript example](insights/) · Change a reading and compare observed occupancy with sensor coverage. The chart uses a separate set of fictional samples.

## Read the code

- [Office data](docs/office.js) fixes the clock at 10:00 and defines eight rooms and pods. No live sensors, external accounts or keys are involved.
- [Room selection](docs/rules.js) separates current room status from suitability for a meeting. An empty two-seat pod is free even when the group has four people.
- [Scenario links](docs/state.js) accept a small set of validated query parameters.
- [Browser interface](docs/app.js) renders the map and cards from the same result. Confirmation checks the room again before making a demo booking.

### Two decisions worth testing

**Trust expires.** The demo accepts readings up to five minutes old, including the boundary. An offline device, a missing reading or a future timestamp makes availability uncertain. Five minutes is a configurable assumption. A production system would need to account for how often its sensors report.

**Meetings can touch.** A meeting ending at 10:30 can share a boundary with one starting at 10:30. Even a one-minute overlap is rejected. Cleaning or setup time would change this rule.

## Run locally

The interface uses HTML, CSS, SVG and native JavaScript modules. Serve the `docs` folder over HTTP. With Python 3 installed, run the following from the repository root.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the local demo](http://127.0.0.1:8080/). For the built-in checks, choose **How it works** and **Run the room finder tests**. To run the full suite with Node.js 20 or later, use `npm test`. No package installation is required.

The [shared examples](docs/checks.js) run in the browser and in Node. The [Node suite](test/rooms.test.js) also checks all 384 combinations of group size, duration, equipment and outage state, plus cancellation.

## Limits

This is a single-user simulation. Reloading clears bookings. Two tabs can reserve the same room. A shared version would need a server that checks for conflicts and writes the reservation in a single transaction. The office layout, readings and bookings are fictional.
