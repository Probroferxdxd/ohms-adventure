export class Enemy {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 34;
    this.h = 30;
    this.base = x;
    this.phase = Math.random() * 6;
  }
  update(dt) {
    this.phase += dt;
    this.x = this.base + Math.sin(this.phase * 1.7) * 60;
  }
  draw(ctx) {
    ctx.save();
    ctx.shadowColor = "#ff667c";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#b93255";
    ctx.fillRect(this.x, this.y, this.w, this.h);
    ctx.fillStyle = "#ff9ba7";
    ctx.fillRect(this.x + 5, this.y + 8, 7, 6);
    ctx.fillRect(this.x + 22, this.y + 8, 7, 6);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#291021";
    ctx.fillRect(this.x + 6, this.y + 19, 22, 4);
    ctx.restore();
  }
}
