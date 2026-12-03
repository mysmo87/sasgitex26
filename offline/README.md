# Offline backup for the SAS booth kiosk

If the venue internet goes down, run this copy of the kiosk on a laptop or on the kiosk PC itself. It needs no
internet connection at all.

## One-time setup (do this before the event, while online)

1. **Install Node.js** (version 20 or newer, the "LTS" download) from nodejs.org.
2. **Get the app.** On GitHub, open the repository, choose **Code → Download ZIP**, and unzip it somewhere easy
   to find, such as the Desktop. (Or clone it with git.)
3. **Install it once.** Open a terminal in the unzipped folder and run:

   ```bash
   npm install
   ```

   On Windows: open the folder, type `cmd` in the address bar, press Enter, then run the command above.
   On a Mac: right-click the folder, choose **New Terminal at Folder**, then run the command above.
4. **Test it.** Unplug the network or turn Wi-Fi off, then start the kiosk as described below and try a journey.

## Starting the offline kiosk

Open the `offline` folder and double-click:

- **Windows:** `Start Offline Kiosk (Windows).bat`
- **Mac:** `Start Offline Kiosk (Mac).command`
  (the first time, macOS may block it: right-click it, choose **Open**, then **Open** again)

A window opens and, after a few seconds, the browser shows the kiosk at `http://localhost:3000`.
Press **F11** (Windows) or **Ctrl + Cmd + F** (Mac) for full screen.

To stop it, close the window that opened with it.

If the kiosk screen is a separate PC, run the offline kiosk on that PC and point its browser to
`http://localhost:3000`.

## What works offline

| Feature | Offline |
|---|---|
| Home page, animated 50, Experiences, About | Works as normal |
| AI Assistant tab | Works as normal (it never needed the internet) |
| Start Your AI Journey | Works: journeys come from the built-in rules engine, in English and Arabic |
| Agentic AI Passport | Works with preset avatars, photo upload and camera |
| News ticker | Shows the SAS booth headlines |
| Arabic and display fonts | Bundled with the app, so everything looks the same |
| Fekra | Hidden (it needs the internet to research ideas) |
| AI 3D Traveler avatar | Hidden (it needs the internet) |
| Saving passports | Off: the QR code carries the visitor's course list instead |

## Passport QR codes

The QR code on each passport opens the visitor's course list on the live site
(`sasgitex26-production.up.railway.app`), using the visitor's own mobile data. It doesn't depend on the booth's
connection. If a visitor has no signal, they can take a photo of the QR code and open it later.

## Going back online

When the internet is back, close the offline window and point the kiosk browser at the live site again.
Nothing from the offline session needs to be copied back.
