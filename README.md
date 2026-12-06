# MatchDay Mobile

A React Native + Expo Router football journal project for the Mobile Computing Lab 9 final project.

## Student and project information

- Student: Rami Al-Bat’ha
- Student ID: 22410749
- Course: Mobile Computing
- App: MatchDay
- Short description: A personal football season journal with local SQLite sessions, a separate Firestore football playbook, two calculated season statistics, and an independent camera permission feature.

## Features mapped to the assignment

| Assignment requirement | MatchDay implementation |
| --- | --- |
| Four functional tab screens | Records, Manage, Playbook, Dashboard |
| SQLite read and display | Records tab reads football_sessions |
| SQLite create, update, delete | Manage tab |
| SQLite remains after restart | Expo SQLite database file matchday.db |
| Different Firestore data type | Cloud collection football_playbook stores advice tips |
| Firestore create, update, delete by ID | Playbook form and document actions |
| Two calculated statistics | Dashboard: session count and average rating from SQLite |
| Independent permission-based tool | Camera preview in Dashboard; it does not change either database |
| Validation and feedback | Date, text, rating, category and difficulty validation; success/error messages |
| Permission denial handling | Explains denial, offers retry or device Settings when blocked |

## Run in VS Code

1. Install a current Node.js LTS release and Expo Go on your phone.
2. Unzip this project, then in VS Code choose **File → Open Folder** and select MatchDay-Mobile-Project.
3. Open the VS Code terminal in the project folder and run:

   ~~~sh
   npm install
   ~~~

4. Connect your Firebase project by following the next section. Local SQLite and the other tabs can run before Firebase is configured.
5. Start Expo:

   ~~~sh
   npx expo start
   ~~~

6. Scan the QR code with Expo Go. The phone and computer should be on the same network. If local discovery is blocked, try npx expo start --tunnel.
7. For Android emulator, run npm run android after installing Android Studio and creating an emulator.

The app is intended to be demonstrated on a phone. Camera access is device-dependent and may not be available in a browser preview.

## Connect Cloud Firestore (required for the Playbook tab)

Firestore needs a Firebase project owned by the student. The app code is already wired for the Firebase JavaScript SDK; the project-specific web configuration is the one setup item you must add.

1. In Firebase Console, create a project and register a Web app.
2. Copy the web configuration values shown by Firebase.
3. Open src/firebase/config.js in VS Code and replace the six PASTE_... placeholders with the matching apiKey, authDomain, projectId, storageBucket, messagingSenderId, and appId values. Copy them exactly from the Firebase Console.
4. Create a Cloud Firestore database in Firebase Console. Test Mode is the quickest setup for a short class demonstration, but its temporary rules let anyone read and overwrite the data. Use only non-sensitive sample tips, and change the rules after the demo. Never use open test rules in a production app.
5. Stop and restart Expo after changing the configuration. On the Playbook tab, add a tip and check that it appears in the football_playbook collection in Firebase Console.

The web app configuration values are identifiers used by the client SDK. Firestore security is enforced by Firestore Rules. This lab project does not include user authentication, so use only non-sensitive demo data and do not publish broad read/write rules.

## Example demo data

SQLite session:
- Session: Evening training
- Date: Today's date in YYYY-MM-DD format
- Type: Training
- Rating: 4
- Note: Worked on first touch and short passing.

Firestore tip:
- Title: Scan before receiving
- Category: First touch
- Difficulty: Starter
- Advice: Check both shoulders before the pass arrives, then choose the next action early.

## GitHub submission

Create an empty repository on your GitHub account, then run these commands from the project folder. Replace the URL with your repository URL:

~~~sh
git init
git add .
git commit -m "Build MatchDay mobile computing project"
git branch -M main
git remote add origin YOUR_REPOSITORY_URL
git push -u origin main
~~~

Do not commit passwords, service-account keys, or private data. The Firebase client config is not a service-account key, but Firestore Rules still need to protect the collection.

## Project structure

~~~text
app/
  _layout.jsx                 SQLite provider and app stack
  (tabs)/
    _layout.jsx               Four-tab navigation
    index.jsx                 Read/list SQLite sessions
    manage.jsx                SQLite form and CRUD actions
    cloud.jsx                 Firestore playbook CRUD
    dashboard.jsx             Statistics and camera feature
src/
  components/
    session-card.jsx          Reusable local session card
    ui.jsx                    Shared interface components
  data/
    sessions.js               SQLite schema, CRUD, statistics
    validation.js             Input validation
  firebase/
    config.js                 Firebase web configuration
    playbook.js               Firestore service functions
  theme.js                    Shared color palette
docs/
  شرح_المشروع_للعرض.md        Arabic walkthrough and demo checklist
~~~

Read docs/شرح_المشروع_للعرض.md before presenting. It summarizes how to explain each requirement and the main code paths.

## Troubleshooting

- If Expo reports incompatible package versions, run npx expo install --fix, then restart Expo.
- If the phone cannot connect, try npx expo start --tunnel.
- If Firestore returns permission-denied, review the database rules in Firebase Console.
- If the camera was denied permanently, open the phone settings for MatchDay and enable Camera.
- npm run check asks Expo to check the installed versions against the SDK.
