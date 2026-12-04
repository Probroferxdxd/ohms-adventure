import { moveAndCollide } from "../core/Physics.js";
import { GAME } from "../config.js";
export class Player {
  constructor(x, y) {
    this.spawn = { x, y };
    this.hitbox = { x, y, w: 32, h: 38 };
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.direction = 1;
    this.invulnerable = 0;
    this.animTime = 0;
    this.dead = false;
  }
  get x() {
    return this.hitbox.x;
  }
  get y() {
    return this.hitbox.y;
  }
  set x(v) {
    this.hitbox.x = v;
  }
  set y(v) {
    this.hitbox.y = v;
  }
  update(dt, input, platforms, now) {
    if (this.dead) return;
    const axis =
      (input.down("a", "arrowleft") ? -1 : 0) +
      (input.down("d", "arrowright") ? 1 : 0);
    if (axis) this.direction = axis;
    const desired = axis * GAME.moveSpeed;
    this.vx += Math.max(
      -GAME.acceleration * dt,
      Math.min(GAME.acceleration * dt, desired - this.vx),
    );
    if (!axis) this.vx *= Math.max(0, 1 - 8 * dt);
    if (Math.abs(this.vx) < 3) this.vx = 0;
    if (this.grounded) this.coyote = GAME.coyoteTime;
    else this.coyote -= dt;
    if (input.consume("w", " ", "arrowup")) this.jumpBuffer = GAME.jumpBuffer;
    else this.jumpBuffer -= dt;
    if (this.jumpBuffer > 0 && this.coyote > 0) {
      this.vy = -GAME.jumpSpeed;
      this.grounded = false;
      this.coyote = 0;
      this.jumpBuffer = 0;
    }
    this.vy = Math.min(1000, this.vy + GAME.gravity * dt);
    // The collision solver moves the hitbox, so give it the player's velocity
    // and copy the resolved velocity back after platform collisions.
    this.hitbox.vx = this.vx;
    this.hitbox.vy = this.vy;
    moveAndCollide(this.hitbox, dt, platforms);
    this.vx = this.hitbox.vx;
    this.vy = this.hitbox.vy;
    this.grounded = this.hitbox.grounded;
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.animTime += dt;
  }
  draw(ctx, assets, now) {
    ctx.save();
    if (this.invulnerable > 0 && Math.floor(now * 14) % 2)
      ctx.globalAlpha = 0.3;
    const sprite = assets?.get("volt");
    if (sprite) {
      const fw = 32,
        fh = 32,
        row = this.grounded
          ? Math.abs(this.vx) > 15
            ? 1
            : 0
          : this.vy < 0
            ? 2
            : 3,
        frames = row === 1 ? 6 : row === 0 ? 4 : 2,
        frame = Math.floor(this.animTime * (row === 1 ? 12 : 7)) % frames;
      ctx.translate(this.x + 16, this.y + 19);
      if (this.direction < 0) ctx.scale(-1, 1);
      ctx.drawImage(sprite, frame * fw, row * fh, fw, fh, -24, -24, 48, 48);
    } else {
      const x = this.x - 4,
        y = this.y - 4,
        w = 40,
        h = 46;
      ctx.shadowColor = "#ffd764";
      ctx.shadowBlur = 22;
      ctx.fillStyle = "#ffd764";
      ctx.fillRect(x, y, w, h);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff4c6";
      ctx.fillRect(x + 5, y + 5, w - 10, h - 10);
      ctx.fillStyle = "#745412";
      ctx.font = "bold 22px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("+", x + w / 2, y + h / 2 + 1);
      ctx.fillStyle = "#111a29";
      ctx.fillRect(this.direction > 0 ? x + 28 : x + 8, y + 14, 5, 5);
      ctx.fillStyle = "#55e6ed";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText("VOLT", x + w / 2, y - 7);
    }
    ctx.restore();
  }
}
