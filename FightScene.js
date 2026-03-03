export class FigthScene extends Phaser.Scene {
    constructor() {
        super({ key: 'sceneFigth' });
    }

    preload() {}

    create() {

        // =========================
        // CREAR JUGADORES
        // =========================
        this.player1 = this.add.rectangle(200, 450, 50, 100, 0x0000ff);
        this.player2 = this.add.rectangle(600, 450, 50, 100, 0xff0000);

        // Activar físicas
        this.physics.add.existing(this.player1);
        this.physics.add.existing(this.player2);

        this.player2.body.setImmovable(true);

        // =========================
        // VIDA
        // =========================
        this.player1.hp = 100;
        this.player2.hp = 100;

        // =========================
        // ESTADOS
        // =========================
        this.player1.state = "idle";
        this.player2.state = "idle";

        // =========================
        // HURTBOX
        // =========================
        this.player1Hurtbox = this.add.rectangle(
            this.player1.x,
            this.player1.y,
            40,
            90,
            0x00ff00,
            0.3
        );

        this.player2Hurtbox = this.add.rectangle(
            this.player2.x,
            this.player2.y,
            40,
            90,
            0x00ff00,
            0.3
        );

        this.physics.add.existing(this.player1Hurtbox);
        this.physics.add.existing(this.player2Hurtbox);

        this.player1Hurtbox.body.setImmovable(true);
        this.player2Hurtbox.body.setImmovable(true);

        // Las ocultamos
        this.player1Hurtbox.setVisible(false);
        this.player2Hurtbox.setVisible(false);

        // =========================
        // BARRA DE VIDA
        // =========================
        this.lifeBar = this.add.graphics();
        this.drawLifeBar();

        // =========================
        // TECLAS
        // =========================
        this.keys = this.input.keyboard.addKeys({
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            attack: Phaser.Input.Keyboard.KeyCodes.SPACE,
        });
    }

    update() {

        // Detener movimiento cada frame
        this.player1.body.setVelocityX(0);

        // =========================
        // MOVIMIENTO SOLO EN IDLE
        // =========================
        if (this.player1.state === "idle") {
            if (this.keys.left.isDown) {
                this.player1.body.setVelocityX(-200);
            }

            if (this.keys.right.isDown) {
                this.player1.body.setVelocityX(200);
            }
        }

        // =========================
        // ATAQUE
        // =========================
        if (Phaser.Input.Keyboard.JustDown(this.keys.attack)) {
            this.attack();
        }

        // =========================
        // SINCRONIZAR HURTBOX
        // =========================
        this.player1Hurtbox.x = this.player1.x;
        this.player1Hurtbox.y = this.player1.y;

        this.player2Hurtbox.x = this.player2.x;
        this.player2Hurtbox.y = this.player2.y;
    }

    // =====================================================
    // FUNCIÓN PARA CAMBIAR ESTADO (IMPRIME EN CONSOLA)
    // =====================================================
    changeState(player, newState) {

        if (player.state === newState) return;

        player.state = newState;

        console.log(
            player === this.player1 ? "Player1" : "Player2",
            "→ Estado:",
            newState
        );
    }

    // =====================================================
    // ATAQUE
    // =====================================================
    attack() {

        if (this.player1.state !== "idle") return;

        this.changeState(this.player1, "attacking");

        // Crear hitbox delante del jugador
        this.hitbox = this.add.rectangle(
            this.player1.x + 50,
            this.player1.y,
            40,
            90,
            0xffff00,
            0.5
        );

        this.physics.add.existing(this.hitbox);

        this.hitbox.body.setAllowGravity(false);
        this.hitbox.body.setImmovable(true);

        // Detectar impacto
        this.physics.add.overlap(
            this.hitbox,
            this.player2Hurtbox,
            this.handleHit,
            null,
            this
        );

        // Destruir después de 200ms
        this.time.delayedCall(200, () => {

            if (this.hitbox && this.hitbox.active) {
                this.hitbox.destroy();
            }

            this.changeState(this.player1, "idle");
        });
    }

    // =====================================================
    // MANEJO DE IMPACTO
    // =====================================================
    handleHit(hitbox, enemyHurtbox) {

        if (!hitbox.active) return;

        // Evita múltiples impactos
        hitbox.destroy();

        // Reducir vida
        this.player2.hp -= 10;

        console.log("Impacto");
        console.log("Vida Player2:", this.player2.hp);

        this.drawLifeBar();

        // Cambiar estado a hit
        this.changeState(this.player2, "hit");

        // Regresar a idle después de 300ms
        this.time.delayedCall(300, () => {
            this.changeState(this.player2, "idle");
        });

        // Verificar KO
        if (this.player2.hp <= 0) {
            console.log("K.O");
        }
    }

    // =====================================================
    // DIBUJAR BARRA DE VIDA
    // =====================================================
    drawLifeBar() {

        this.lifeBar.clear();

        // Fondo rojo
        this.lifeBar.fillStyle(0xff0000);
        this.lifeBar.fillRect(50, 50, 200, 20);

        // Vida actual (verde)
        this.lifeBar.fillStyle(0x00ff00);
        this.lifeBar.fillRect(
            50,
            50,
            200 * (this.player2.hp / 100),
            20
        );
    }
}