export class Collectible {
  constructor(x, y, id = `bolt-${x}-${y}`, itemId = "energy_bolt") {
    this.x = x;
    this.y = y;
    this.id = id;
    this.itemId = itemId;
    this.r = 11;
    this.collected = false;
    this.phase = Math.random() * Math.PI * 2;
  }
  update(dt) {
    this.phase += dt * 3;
  }
  draw(ctx) {
    if (this.collected) return;
    const y = this.y + Math.sin(this.phase) * 4;
    ctx.save();
    ctx.translate(this.x, y);
    ctx.shadowColor = "#ffd764";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#ffd764";
    ctx.beginPath();
    ctx.moveTo(-4, -13);
    ctx.lineTo(5, -13);
    ctx.lineTo(0, -3);
    ctx.lineTo(7, -3);
    ctx.lineTo(-5, 13);
    ctx.lineTo(-1, 3);
    ctx.lineTo(-8, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
