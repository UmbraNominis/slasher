import { Component, Type } from '@wonderlandengine/api';
import { GameManager } from './game-manager.js';

export class Health extends Component {
    static TypeName = 'health';
    static Properties = {
        maxHealth: { type: Type.Int, default: 1 }
    };

    init() {
        // Set the Current Health to the Max Health
        this.currentHealth = this.maxHealth;
    }

    takeDamage(amount) {
        // Reduce the Current Health by the Damage Taken
        this.currentHealth -= amount;
        // If the Current Health is Lower than or equal to 0...
        if (this.currentHealth <= 0) {
            //...Die
            this.die();
        }
    }

    die() {
        // Add to the Score
        GameManager.instance.addScore(10);
        // Destroy this object
        this.object.destroy();
    }
}