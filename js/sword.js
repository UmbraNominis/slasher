import { Component, Type } from '@wonderlandengine/api';
import { Health } from './health.js';

export class Sword extends Component {
    static TypeName = 'sword';
    static Properties = {
        damage: { type: Type.Int, default: 1 }
    };

    init() {
    }

    start() {
        // Get the Collision and Audio components of this sword
        this.collision = this.object.getComponent('collision');
        this.audio = this.object.getComponent("audio-source");
    }

    update(dt) {
        // If the Sword is Not Colliding with an Enemy...
        if (!this.collision) 
            // ...Dont Hit
            return;

        // Get all Objects Colliding with the Sword
        const overlaps = this.collision.queryOverlaps();

        // For Each Colliding Object...
        for (const collider of overlaps) {
            // Get the Object
            const enemy = collider.object;
            // Get the Health
            const healthComp = enemy.getComponent(Health);
            // Hit the Enemy
            this.hit(healthComp);
        }
    }

    hit(healthComp) {
        // Apply Damage
        healthComp.takeDamage(this.damage);
        // Play a Sound
        this.audio.play();
    }
}