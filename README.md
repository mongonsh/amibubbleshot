# Bubble Shot: Dark Galaxy Edition

A Devvit-powered React game where you destroy bubbles in a dark galaxy setting!

## Setup

1.  **Install Dependencies:**
    ```bash
    npm install
    cd webroot
    npm install
    cd ..
    ```

2.  **Build the Game:**
    You must build the web assets before uploading to Devvit.
    ```bash
    cd webroot
    npm run build
    cd ..
    ```

3.  **Run Locally (Devvit):**
    Ensure you have the Devvit CLI installed and logged in.
    ```bash
    devvit upload
    devvit playtest <subreddit>
    ```

## Development

-   **Game Logic:** Located in `webroot/src/App.tsx`.
-   **Devvit Integration:** Located in `src/main.tsx`.

## Features

-   **Dark Galaxy Theme:** Immersive background with stars.
-   **Squishy Bubbles:** Animated bubbles that react to interaction.
-   **Sparkling Effects:** Particle effects on bubble destruction.
-   **Time Challenge:** Clear all bubbles within 30 seconds!
-   **Win Reward:** Unlock the special "Stocker Prize".

## Controls

-   **Move:** Mouse or Touch (drag left/right).
-   **Shoot:** Click or Tap.
