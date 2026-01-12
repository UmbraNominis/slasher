import { Component, Type } from '@wonderlandengine/api';
import { GameManager } from "./game-manager";
import { vec3 } from 'gl-matrix';


export class Movement extends Component {
    static TypeName = 'movement';
    static Properties = {
        speed: { type: Type.Float, default: 2.0 },
        headObject: { type: Type.Object },
    };

    init() {
        // Create Vectors
        this.forward = vec3.create();
        this.right = vec3.create();
        this.movement = vec3.create();
    }

    update(dt) {
        // Don't Move if the Game has not Started or if it has Ended
        if (!GameManager.instance.gameHasStarted || GameManager.instance.gameHasEnded) {
            return;
        }

        // Get if this is a XR Session
        const session = this.engine.xr?.session;
        // If it's not...
        if (!session) 
            // ...Return
            return;

        // Get the Left Controller
        let leftInputSource = null;
        for (const source of session.inputSources) {
            if (source.handedness === 'left') {
                leftInputSource = source;
                break;
            }
        }

        // Get Input Data
        if (leftInputSource && leftInputSource.gamepad) {
            const gamepad = leftInputSource.gamepad;

            // Axes[2] = Left/Right
            // Axes[3] = Up/Down
            const x = gamepad.axes[2] || 0;
            const y = gamepad.axes[3] || 0;

            // Move
            this.move(x, y, dt);
        }
    }

    move(inputX, inputY, dt) {
        // Get Forward Vector from Camera
        this.headObject.getForwardWorld(this.forward);
        // Remove the Y from the vector so the Hero doesn't fly off
        this.forward[1] = 0;
        vec3.normalize(this.forward, this.forward);

        // Get Right Vector from Camera
        this.headObject.getRightWorld(this.right);
        // Remove the Y from the vector so the Hero doesn't fly off
        this.right[1] = 0;
        vec3.normalize(this.right, this.right);

        // Combine the Vectors with the User Input
        vec3.scale(this.forward, this.forward, -inputY); 
        vec3.scale(this.right, this.right, inputX);

        // Add the both Vectors to the Movement Vector
        vec3.add(this.movement, this.forward, this.right);
        
        // If there is Movement...
        if(vec3.length(this.movement) > 0) {
            // ...Normalize it so that Diagonal Movement is not Faster
            vec3.normalize(this.movement, this.movement);
        }

        // Add Speed and Delta Time
        vec3.scale(this.movement, this.movement, this.speed * dt);

        // Move the Hero
        this.object.translateLocal(this.movement);
    }
}