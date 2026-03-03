import { FigthScene } from "./FightScene.js";

const config={
    type:Phaser.AUTO,
    width: 800,
    height: 600,
    backgroundColor: '#00202d',
    scene:[FigthScene ],
    physics:{
        default: 'arcade',
        arcade:{
            
            debug: false
        }
    }
}

var game = new Phaser.Game(config);