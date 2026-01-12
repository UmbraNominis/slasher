import { Component, Type } from '@wonderlandengine/api';
import { vec3 } from 'gl-matrix';

export class Turning extends Component {
    static TypeName = 'turning';
    static Properties = {
        smoothSpeed: { type: Type.Float, default: 90.0 },
        headObject: { type: Type.Object },
    };

    init() {
        this.currentHeadPos = vec3.create();
        this.newHeadPos = vec3.create();
        this.diff = vec3.create();
    }

    update(dt) {
        // Get if this is a XR Session
        const session = this.engine.xr?.session;
        // If it's not...
        if (!session) 
            // ...Return
            return;

        // Get the Right Controller
        let rightInputSource = null;
        for (const source of session.inputSources) {
            if (source.handedness === 'right') {
                rightInputSource = source;
                break;
            }
        }

        // Get Input Data
        if (rightInputSource && rightInputSource.gamepad) {
            // Get the X Axis or 0 if it is Null
            const axisX = rightInputSource.gamepad.axes[2] || 0;
            // Turn
            this.turn(axisX, dt);
        }
    }

    rotate(angle) {
        // Get Current Head Position
        this.headObject.getTranslationWorld(this.currentHeadPos);

        // Rotate 
        this.object.rotateAxisAngleDegLocal([0, 1, 0], angle);

        // Get the New Head Position
        this.headObject.getTranslationWorld(this.newHeadPos);

        // Get the Difference
        vec3.sub(this.diff, this.currentHeadPos, this.newHeadPos);
        
        // Remove the Y
        this.diff[1] = 0;

        // Move the Hero's rig back by the Diff amount so it is as if they were spinning in place
        this.object.translateWorld(this.diff);
    }

    turn(axisX, dt) {
        // Calculate angle
        const angle = -axisX * this.smoothSpeed * dt;
        // Rotate
        this.rotate(angle);
    }
}