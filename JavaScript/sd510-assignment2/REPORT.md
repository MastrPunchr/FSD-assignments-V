# Assignment 2 Report

Name:

Put your screenshots in the `screenshots` folder with the file names below.
A screenshot must show the browser's developer tools clearly enough to read the parts the question asks about.

## Part 5: CORS

Do this **before** you change `vite.config.ts` and `src/config.ts`.
Run `npm run server` and `npm run dev`, open http://localhost:5173 and open the developer tools.

- `screenshots/part5-console.png`: the Console, showing the CORS error.
- `screenshots/part5-network.png`: the Network tab, showing the failed request(s) to http://localhost:4000.

1. Copy the CORS error message from the Console (one of them, if there are several).

   Answer:

2. What is the origin of the page, and what origin did the request go to? Which part of the two origins is different?

   Answer:

3. The Network tab shows a request with the method OPTIONS before the GET. What is that request called, and why did the browser send it for this GET?

   Answer:

4. Which response header did the browser look for and not find?

   Answer:

5. The server terminal shows the request arriving, and the tests (which run in Node) pass. Why does the browser still stop the page from reading the response?

   Answer:

6. After your fix, which origin does the page send its requests to, and what does the Vite server do with them? Why does the browser no longer need CORS headers?

   Answer:

## Part 6: Network tab findings

For each bug: use the Organizer page with the Network tab open, click the failed request, and look at its
Headers (General, Request Headers, Response Headers) and its Response.

### Bug 1: getEvent

- Screenshot: `screenshots/part6-bug1.png`
- Status code:
- Where in the Network tab I saw the cause (tab and section):
- What the response body said:
- Cause:
- Fix:

### Bug 2: renameEvent

- Screenshot: `screenshots/part6-bug2.png`
- Status code:
- Where in the Network tab I saw the cause (tab and section):
- What the response body said:
- Cause:
- Fix:

### Bug 3: setCapacity

- Screenshot: `screenshots/part6-bug3.png`
- Status code:
- Where in the Network tab I saw the cause (tab and section):
- What the response body said:
- Cause:
- Fix:

### Bug 4: countMyBookings

- Screenshot: `screenshots/part6-bug4.png`
- Status code:
- Where in the Network tab I saw the cause (tab and section):
- What the response body said:
- Cause:
- Fix:
