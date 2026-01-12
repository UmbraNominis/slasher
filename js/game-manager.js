import { Component, Type } from '@wonderlandengine/api';

export class GameManager extends Component {
    static TypeName = 'game-manager';
    static Properties = {
        scoreText: { type: Type.Object },
        timerText: { type: Type.Object },
        introText: { type: Type.Object },
        gameDuration: { type: Type.Float, default: 60.0 }
    };

    // Make the Instance Static so other classes can easilly access it
    static instance = null;

    init() {
        GameManager.instance = this;
        this.score = 0;
        this.timeRemaining = this.gameDuration;
        this.gameHasStarted = false;
        this.gameHasEnded = false;
    }

    start() {
        this.updateUI();
    }

    update(dt) {
        // Get if this is a XR Session
        const session = this.engine.xr?.session;
        // If it's not...
        if (!session) 
            // ...Return
            return;

        // If the Game has Ended...
        if (this.gameHasEnded) {
            // ...AND the Trigger has been Pressed
            if (session && 
                session.inputSources[0] && 
                session.inputSources[0].gamepad.buttons[0].pressed) 
            {
                // Reload the Window
                window.location.reload();
            }
        }

        // If the Game has Not Started
        if (!this.gameHasStarted) {
            // ...AND the Trigger has been Pressed
            if (session && 
                session.inputSources[0] && 
                session.inputSources[0].gamepad.buttons[0].pressed) 
            {
                // Start the Game
                this.startGame();
            }
            return;
        }

        // If the Timer has Time Remaining...
        if (this.timeRemaining > 0) {

            // Count Down
            this.timeRemaining -= dt;

            // If the Timer has Ended
            if (this.timeRemaining <= 0) {
                // Finish Game
                this.gameOver();
            }
        }
        
        this.updateUI();
    }

    startGame() {
        this.score = 0;
        this.gameHasStarted = true;
        this.timeRemaining = this.gameDuration;
        
        // Hide Intro Text
        this.introText.active = false;
    }

    // This Method is Called by Other Scripts
    addScore(amount) {
        this.score += amount;
        this.updateUI();
    }

    gameOver() {
        this.gameHasEnded = true;
        this.gameHasStarted = false;
        this.timeRemaining = 0;
        
        // Show the Intro Text but Change it
        this.introText.active = true;
        const textComp = this.introText.getComponent('text');
        textComp.text = "Game Over! Score: " + this.score;
    }
    
    updateUI() {
        // Update Score Text
        const textScore = this.scoreText.getComponent('text');
        textScore.text = "Score: " + this.score;

        // Update Timer Text
        const textTimer = this.timerText.getComponent('text');
        textTimer.text = "Time: " + Math.ceil(this.timeRemaining);
    }
}